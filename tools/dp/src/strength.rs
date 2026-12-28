use crate::rattle::{
    compiler_info, copy_dir_excluding, extract_diagnostics, parse_build_name, sanitize_diagnostics,
};
use crate::util::{project_root, read_text, sha256_bytes, write_text};
use serde_json::{json, Value};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

const COUNTEREXAMPLE_MARKERS: &[&str] = &[
    "The hypotheses hold, and the goal fails",
];
const PROOF_REJECTED_MARKERS: &[&str] = &[
    "as printed, the two types",
    "computed as far as they go, the two types",
    "that can be named from here",
];
const WEAK_PROOF_REJECTED_MARKERS: &[&str] = &["has no field"];
const PROOF_INCONCLUSIVE_MARKERS: &[&str] = &[
    "has goals that its tactic doesn't prove",
    "has goals that proofs/ doesn't answer",
    "the goal does not follow",
    "the goal fails",
    "goal fails",
    "found no proof",
    "list a lemma about the terms",
];

fn in_theorem_context(output: &str) -> bool {
    output
        .lines()
        .any(|line| line.contains("Checking the theorem") && line.contains("failed"))
}

fn has_proof_context(output: &str) -> bool {
    output.contains("proofs/")
        || output.contains(".antt")
        || output.contains("Rattle.")
        || output.contains("known.")
        || output.contains("this-call")
}

fn quoted_assignments_ordered(text: &str) -> Vec<(String, String)> {
    let mut assignments = Vec::new();
    let mut rest = text;
    while let Some(start) = rest.find('`') {
        let after = &rest[start + 1..];
        let Some(end) = after.find('`') else { break };
        let term = &after[..end];
        let after_term = &after[end + 1..];
        let trimmed = after_term.trim_start();
        if let Some(after_eq) = trimmed.strip_prefix('=') {
            let after_eq = after_eq.trim_start();
            if let Some(after_backtick) = after_eq.strip_prefix('`') {
                if let Some(value_end) = after_backtick.find('`') {
                    assignments.push((
                        term.trim().to_string(),
                        after_backtick[..value_end].to_string(),
                    ));
                    rest = &after_backtick[value_end + 1..];
                    continue;
                }
            }
        }
        rest = &after[end + 1..];
    }
    assignments
}

fn is_goal_header(line: &str) -> bool {
    let trimmed = line.trim_start();
    trimmed.starts_with("goal ") && trimmed.contains(", line ")
}

fn is_witness_stop(line: &str) -> bool {
    let trimmed = line.trim();
    trimmed.starts_with("if a goal is false")
        || trimmed.starts_with("found ")
        || trimmed.starts_with("Target ")
        || line.starts_with("ERROR:")
        || is_goal_header(line)
        || trimmed.is_empty()
}

fn witness_blocks(output: &str) -> Vec<(Option<String>, String)> {
    let lines: Vec<&str> = output.lines().collect();
    let mut blocks = Vec::new();
    let mut current_goal: Option<String> = None;
    let mut i = 0;
    while i < lines.len() {
        let line = lines[i];
        if is_goal_header(line) {
            let trimmed = line.trim_start();
            let name = trimmed
                .strip_prefix("goal ")
                .unwrap_or(trimmed)
                .split(',')
                .next()
                .unwrap_or("")
                .trim()
                .to_string();
            current_goal = if name.is_empty() { None } else { Some(name) };
            i += 1;
            continue;
        }
        if line.contains("the goal fails") {
            let mut j = i + 1;
            while j < lines.len() && !is_witness_stop(lines[j]) {
                j += 1;
            }
            let raw = lines[i..j].join("\n").trim().to_string();
            blocks.push((current_goal.clone(), raw));
            i = j;
            continue;
        }
        i += 1;
    }
    blocks
}

fn explicitly_confirmed_goal_failure(raw: &str) -> bool {
    raw.contains("The hypotheses hold, and the goal fails")
        || raw.contains("All of that holds, and the goal fails")
}

fn witness_value(goal: Option<&str>, goal_id: usize, raw: &str) -> Value {
    let entries = quoted_assignments_ordered(raw);
    let mut by_term: std::collections::BTreeMap<String, Vec<String>> =
        std::collections::BTreeMap::new();
    for (term, value) in &entries {
        let values = by_term.entry(term.clone()).or_default();
        if !values.contains(value) {
            values.push(value.clone());
        }
    }
    let mut assignments = serde_json::Map::new();
    let mut conflicts = serde_json::Map::new();
    for (term, values) in &by_term {
        if values.len() == 1 {
            assignments.insert(term.clone(), Value::String(values[0].clone()));
        } else {
            conflicts.insert(term.clone(), json!(values));
        }
    }
    let ambiguous = !conflicts.is_empty();
    let mut inputs = serde_json::Map::new();
    for (term, value) in &assignments {
        let pure_arg = term
            .strip_prefix("known.args.")
            .or_else(|| term.strip_prefix("args."));
        if let Some(name) = pure_arg {
            if !name.is_empty()
                && name
                    .chars()
                    .all(|ch| ch.is_ascii_alphanumeric() || ch == '_' || ch == '.')
            {
                inputs.insert(name.to_string(), value.clone());
            }
        }
    }
    let kind = if !inputs.is_empty() {
        "concrete_input"
    } else if !assignments.is_empty() || ambiguous {
        "symbolic_assignment"
    } else {
        "constant_contradiction"
    };
    let verifier_caveat = raw.contains("may not break the goal");
    let explicitly_confirmed = explicitly_confirmed_goal_failure(raw);
    let witness_confidence = if verifier_caveat || ambiguous || !explicitly_confirmed {
        "candidate"
    } else {
        "verifier_confirmed"
    };
    let raw: String = raw.chars().take(2000).collect();
    json!({
        "goal_id": goal_id,
        "goal": goal,
        "kind": kind,
        "inputs": inputs,
        "assignments": assignments,
        "assignment_entries": entries.iter().map(|(term, value)| json!({"term": term, "value": value})).collect::<Vec<_>>(),
        "conflicts": conflicts,
        "ambiguous": ambiguous,
        "witness_confidence": witness_confidence,
        "verifier_caveat": verifier_caveat,
        "raw": raw,
        "preconditions_validated": false,
        "independently_replayed": false,
    })
}

fn extract_witnesses(output: &str) -> Vec<Value> {
    witness_blocks(output)
        .into_iter()
        .filter(|(_, raw)| {
            explicitly_confirmed_goal_failure(raw)
                || !quoted_assignments_ordered(raw).is_empty()
        })
        .enumerate()
        .map(|(index, (goal, raw))| witness_value(goal.as_deref(), index + 1, &raw))
        .collect()
}

fn first_error_line(output: &str) -> Option<&str> {
    output
        .lines()
        .find(|line| line.starts_with("error:"))
        .or_else(|| output.lines().find(|line| line.starts_with("ERROR:")))
}

pub fn classify_strength_output(
    exit_code: Option<i32>,
    timed_out: bool,
    output: &str,
    timeout_secs: u64,
) -> (String, String, String) {
    if timed_out {
        return (
            "timeout".into(),
            "timeout".into(),
            format!("bazel exceeded timeout of {timeout_secs}s"),
        );
    }
    if exit_code == Some(0) {
        return (
            "survived".into(),
            "accepted".into(),
            "mutated package still passed proof checking".into(),
        );
    }
    let theorem_failed = in_theorem_context(output);
    let witnesses = extract_witnesses(output);
    let has_witness = theorem_failed
        && (COUNTEREXAMPLE_MARKERS
            .iter()
            .any(|needle| output.contains(needle))
            || !witnesses.is_empty());
    let proof_rejected = theorem_failed
        && (PROOF_REJECTED_MARKERS
            .iter()
            .any(|needle| output.contains(needle))
            || (has_proof_context(output)
                && WEAK_PROOF_REJECTED_MARKERS
                    .iter()
                    .any(|needle| output.contains(needle))));
    let proof_inconclusive = theorem_failed
        && PROOF_INCONCLUSIVE_MARKERS
            .iter()
            .any(|needle| output.contains(needle));
    if has_witness || proof_rejected || proof_inconclusive {
        let status = if has_witness {
            "counterexample"
        } else if proof_rejected {
            "proof_rejected"
        } else {
            "proof_inconclusive"
        };
        let reason = first_error_line(output)
            .or_else(|| {
                output.lines().find(|line| {
                    COUNTEREXAMPLE_MARKERS
                        .iter()
                        .chain(PROOF_REJECTED_MARKERS.iter())
                        .chain(WEAK_PROOF_REJECTED_MARKERS.iter())
                        .chain(PROOF_INCONCLUSIVE_MARKERS.iter())
                        .any(|needle| line.contains(needle))
                })
            })
            .unwrap_or("proof checking did not accept the mutated implementation");
        return (
            status.into(),
            status.into(),
            reason.trim().chars().take(500).collect(),
        );
    }
    if output.contains("error:") || output.contains("ERROR:") {
        let reason = first_error_line(output).unwrap_or("build failed before proof checking");
        return (
            "compile_error".into(),
            "compile_error".into(),
            reason.trim().chars().take(500).collect(),
        );
    }
    (
        "tool_error".into(),
        "tool_error".into(),
        format!("bazel exited with {:?} without a recognized diagnostic", exit_code),
    )
}

fn count_status(rows: &[Value], status: &str) -> usize {
    rows.iter()
        .filter(|row| row.get("status").and_then(|v| v.as_str()) == Some(status))
        .count()
}

fn witness_has_confirmed(row: &Value) -> bool {
    row.get("witnesses")
        .and_then(|v| v.as_array())
        .map(|witnesses| {
            witnesses.iter().any(|witness| {
                matches!(
                    witness.get("witness_confidence").and_then(|v| v.as_str()),
                    Some("verifier_confirmed" | "replayed")
                )
            })
        })
        .unwrap_or(false)
}

fn summarize_rows(rows: &[Value]) -> Value {
    let counterexample = count_status(rows, "counterexample");
    let counterexample_confirmed = rows
        .iter()
        .filter(|row| {
            row.get("status").and_then(|v| v.as_str()) == Some("counterexample")
                && witness_has_confirmed(row)
        })
        .count();
    let proof_rejected = count_status(rows, "proof_rejected");
    let proof_inconclusive = count_status(rows, "proof_inconclusive");
    json!({
        "total": rows.len(),
        "counterexample": counterexample,
        "counterexample_confirmed": counterexample_confirmed,
        "counterexample_candidate": counterexample - counterexample_confirmed,
        "proof_rejected": proof_rejected,
        "proof_inconclusive": proof_inconclusive,
        "proof_failures": counterexample + proof_rejected + proof_inconclusive,
        "survived": count_status(rows, "survived"),
        "compile_error": count_status(rows, "compile_error"),
        "timeout": count_status(rows, "timeout"),
        "tool_error": count_status(rows, "tool_error"),
    })
}

fn summarize_plan(rows: &[Value]) -> Value {
    let semantic: Vec<Value> = rows
        .iter()
        .filter(|row| row.get("kind").and_then(|v| v.as_str()) != Some("equivalent"))
        .cloned()
        .collect();
    let controls: Vec<Value> = rows
        .iter()
        .filter(|row| row.get("kind").and_then(|v| v.as_str()) == Some("equivalent"))
        .cloned()
        .collect();
    let mut summary = summarize_rows(rows);
    if let Some(object) = summary.as_object_mut() {
        object.insert("semantic".into(), summarize_rows(&semantic));
        object.insert("controls".into(), summarize_rows(&controls));
    }
    summary
}

fn enforce_strength_exit(summary: &Value, switches: &[String]) -> Result<(), String> {
    let semantic = &summary["semantic"];
    let controls = &summary["controls"];
    let survived = semantic["survived"].as_u64().unwrap_or(0);
    if survived > 0 {
        return Err(format!("strength check: {survived} semantic mutant(s) survived"));
    }
    let errors = semantic["compile_error"].as_u64().unwrap_or(0)
        + semantic["timeout"].as_u64().unwrap_or(0)
        + semantic["tool_error"].as_u64().unwrap_or(0)
        + controls["compile_error"].as_u64().unwrap_or(0)
        + controls["timeout"].as_u64().unwrap_or(0)
        + controls["tool_error"].as_u64().unwrap_or(0);
    if errors > 0 {
        return Err(format!(
            "strength check: {errors} mutant run error(s) (compile_error/timeout/tool_error)"
        ));
    }
    let control_proof_failures = controls["proof_failures"].as_u64().unwrap_or(0);
    if control_proof_failures > 0 {
        return Err(format!(
            "strength check: {control_proof_failures} equivalent control(s) caused proof checking to fail (counterexample={}, proof_rejected={}, proof_inconclusive={}) - proof checking is sensitive to implementation form",
            controls["counterexample"],
            controls["proof_rejected"],
            controls["proof_inconclusive"]
        ));
    }
    let require_counterexample = switches
        .iter()
        .any(|switch| switch == "--require-counterexample");
    let strict = switches.iter().any(|switch| switch == "--strict");
    if require_counterexample {
        let without_counterexample = semantic["proof_rejected"].as_u64().unwrap_or(0)
            + semantic["proof_inconclusive"].as_u64().unwrap_or(0)
            + semantic["counterexample_candidate"].as_u64().unwrap_or(0);
        if without_counterexample > 0 {
            return Err(format!(
                "strength check: --require-counterexample: {without_counterexample} semantic mutant(s) lack a verifier-confirmed counterexample (candidate={}, proof_rejected={}, proof_inconclusive={})",
                semantic["counterexample_candidate"],
                semantic["proof_rejected"],
                semantic["proof_inconclusive"]
            ));
        }
    } else if strict {
        let inconclusive = semantic["proof_inconclusive"].as_u64().unwrap_or(0);
        if inconclusive > 0 {
            return Err(format!(
                "strength check: --strict: {inconclusive} semantic mutant(s) are proof_inconclusive"
            ));
        }
    }
    Ok(())
}

fn mutant_kind(mutant: &Value) -> Result<&'static str, String> {
    match mutant.get("kind").and_then(|v| v.as_str()).unwrap_or("semantic") {
        "semantic" => Ok("semantic"),
        "equivalent" => Ok("equivalent"),
        other => Err(format!(
            "mutant kind must be semantic or equivalent, found {other}"
        )),
    }
}

pub(crate) fn mutant_definition_sha256(mutant: &Value) -> String {
    let mut definition = serde_json::Map::new();
    definition.insert(
        "kind".into(),
        json!(mutant
            .get("kind")
            .and_then(|v| v.as_str())
            .unwrap_or("semantic")),
    );
    for key in ["function", "file", "find", "replace"] {
        definition.insert(key.into(), mutant.get(key).cloned().unwrap_or(Value::Null));
    }
    sha256_bytes(serde_json::to_string(&Value::Object(definition)).unwrap().as_bytes())
}

fn apply_replacement(source: &str, find: &str, replace: &str) -> Result<String, String> {
    let count = source.matches(find).count();
    if count != 1 {
        return Err(format!(
            "mutant find pattern must occur exactly once (found {count}): {}",
            find.lines().next().unwrap_or(find)
        ));
    }
    Ok(source.replacen(find, replace, 1))
}

fn resolve_package(arg: &str) -> Result<(PathBuf, PathBuf, String), String> {
    let root = project_root();
    let root_canon = root.canonicalize().map_err(|e| e.to_string())?;
    let candidate = if Path::new(arg).exists() {
        Path::new(arg).to_path_buf()
    } else if root.join("rattle-libs").join(arg).exists() {
        root.join("rattle-libs").join(arg)
    } else if root.join("contracts").join(arg).exists() {
        root.join("contracts").join(arg)
    } else {
        return Err(format!(
            "package not found: {arg} (try rattle-libs/<name> or contracts/<name>)"
        ));
    };
    let package_dir = candidate.canonicalize().map_err(|e| e.to_string())?;
    let rel = package_dir
        .strip_prefix(&root_canon)
        .map_err(|_| "package must live inside the repository".to_string())?
        .to_string_lossy()
        .replace('\\', "/");
    Ok((root, package_dir, rel))
}

fn run_bazel_with_timeout(
    rattle_dir: &Path,
    label: &str,
    timeout_secs: u64,
) -> (Option<i32>, bool, String, u128, Option<String>) {
    let started = Instant::now();
    let label_part: String = label
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() { c } else { '_' })
        .collect();
    let temp = std::env::temp_dir().join(format!(
        "dp-strength-{}-{}-{}",
        std::process::id(),
        label_part,
        started.elapsed().as_nanos()
    ));
    if let Err(e) = fs::create_dir_all(&temp) {
        return (None, false, String::new(), started.elapsed().as_millis(), Some(e.to_string()));
    }
    let stdout_path = temp.join("stdout.log");
    let stderr_path = temp.join("stderr.log");
    let stdout = fs::File::create(&stdout_path);
    let stderr = fs::File::create(&stderr_path);
    let (Ok(stdout), Ok(stderr)) = (stdout, stderr) else {
        let _ = fs::remove_dir_all(&temp);
        return (None, false, String::new(), started.elapsed().as_millis(), Some("cannot create log files".into()));
    };
    let mut command = Command::new("bazel");
    command.args(["build", label, "--noshow_progress"]);
    if let Ok(value) = std::env::var("DP_BAZEL_DISK_CACHE") {
        if value != "off" && !value.is_empty() {
            command.arg(format!("--disk_cache={value}"));
        }
    } else if let Ok(home) = std::env::var("HOME").or_else(|_| std::env::var("USERPROFILE")) {
        command.arg(format!(
            "--disk_cache={}",
            PathBuf::from(home)
                .join(".cache")
                .join("definitely-proved")
                .join("bazel-disk")
                .display()
        ));
    }
    command
        .current_dir(rattle_dir)
        .stdin(Stdio::null())
        .stdout(Stdio::from(stdout))
        .stderr(Stdio::from(stderr));
    let mut child = match command.spawn() {
        Ok(child) => child,
        Err(error) => {
            let _ = fs::remove_dir_all(&temp);
            return (None, false, String::new(), started.elapsed().as_millis(), Some(error.to_string()));
        }
    };
    let deadline = Instant::now() + Duration::from_secs(timeout_secs);
    let mut timed_out = false;
    let mut spawn_error = None;
    let status = loop {
        match child.try_wait() {
            Ok(Some(status)) => break Some(status),
            Ok(None) => {
                if Instant::now() >= deadline {
                    timed_out = true;
                    let _ = child.kill();
                    let _ = child.wait();
                    break None;
                }
                std::thread::sleep(Duration::from_millis(200));
            }
            Err(error) => {
                spawn_error = Some(error.to_string());
                break None;
            }
        }
    };
    let mut output = fs::read_to_string(&stdout_path).unwrap_or_default();
    output.push_str(&fs::read_to_string(&stderr_path).unwrap_or_default());
    let _ = fs::remove_dir_all(&temp);
    let code = status.and_then(|s| s.code());
    (
        code,
        timed_out,
        output,
        started.elapsed().as_millis(),
        spawn_error,
    )
}

fn copy_workspace_tree(src: &Path, dst: &Path) -> Result<(), String> {
    fs::create_dir_all(dst).map_err(|e| format!("mkdir {}: {e}", dst.display()))?;
    for entry in fs::read_dir(src).map_err(|e| format!("read {}: {e}", src.display()))? {
        let entry = entry.map_err(|e| e.to_string())?;
        let file_type = entry.file_type().map_err(|e| e.to_string())?;
        if file_type.is_symlink() {
            continue;
        }
        let name = entry.file_name().to_string_lossy().to_string();
        if name == ".git" || name == "target" || name == "node_modules" || name.starts_with("bazel-") {
            continue;
        }
        let from = entry.path();
        let to = dst.join(&name);
        if file_type.is_dir() {
            copy_workspace_tree(&from, &to)?;
        } else {
            fs::copy(&from, &to)
                .map_err(|e| format!("copy {}: {e}", from.display()))?;
        }
    }
    Ok(())
}

fn cmd_strength_workspace(
    workspace: &Path,
    plan_arg: &str,
    rattle_dir: Option<&Path>,
    flags: &std::collections::HashMap<String, String>,
    switches: &[String],
) -> Result<(), String> {
    let workspace = workspace
        .canonicalize()
        .map_err(|e| format!("workspace not found: {}: {e}", workspace.display()))?;
    if !workspace.join("MODULE.bazel").is_file() {
        return Err(format!(
            "workspace {} has no MODULE.bazel",
            workspace.display()
        ));
    }
    let plan_path = PathBuf::from(plan_arg);
    let plan: Value = serde_json::from_str(&read_text(&plan_path)?)
        .map_err(|e| format!("invalid strength plan: {e}"))?;
    if plan.get("schema").and_then(|v| v.as_str()) != Some("definitely-proved.strength-plan.v1") {
        return Err("strength plan schema must be definitely-proved.strength-plan.v1".into());
    }
    let target = plan
        .get("target")
        .and_then(|v| v.as_str())
        .ok_or_else(|| "workspace strength plan needs target (for example //adler2:adler2)".to_string())?
        .to_string();
    let timeout_secs = plan
        .get("timeout_seconds")
        .and_then(|v| v.as_u64())
        .unwrap_or(180);
    let mutants = plan
        .get("mutants")
        .and_then(|v| v.as_array())
        .ok_or_else(|| "strength plan mutants must be an array".to_string())?;
    if mutants.is_empty() {
        return Err("strength plan has no mutants".into());
    }
    let basename = workspace
        .file_name()
        .and_then(|n| n.to_str())
        .ok_or_else(|| "workspace has no directory name".to_string())?
        .to_string();
    let parent = workspace
        .parent()
        .ok_or_else(|| "workspace has no parent directory".to_string())?;
    let work = parent.join(format!(".dp-strength-{}-{}", basename, std::process::id()));

    let run = (|| -> Result<Value, String> {
        if work.exists() {
            fs::remove_dir_all(&work).map_err(|e| format!("clean {}: {e}", work.display()))?;
        }
        copy_workspace_tree(&workspace, &work)?;
        let (code, timed_out, output, baseline_ms, spawn_err) =
            run_bazel_with_timeout(&work, &target, timeout_secs);
        if let Some(error) = spawn_err {
            return Err(format!("cannot run bazel for baseline: {error}"));
        }
        let (baseline_class, baseline_category, baseline_reason) =
            classify_strength_output(code, timed_out, &output, timeout_secs);
        if baseline_class != "survived" {
            return Err(format!(
                "baseline did not prove ({baseline_class}/{baseline_category}): {baseline_reason}"
            ));
        }
        let mut rows = Vec::new();
        for mutant in mutants {
            let id = mutant
                .get("id")
                .and_then(|v| v.as_str())
                .ok_or_else(|| "each mutant needs an id".to_string())?;
            if id.is_empty() || id.contains('/') || id.contains('\\') || id.contains("..") {
                return Err(format!("unsafe mutant id: {id}"));
            }
            let kind = mutant_kind(mutant)?;
            let function = mutant.get("function").and_then(|v| v.as_str()).unwrap_or("");
            let description = mutant
                .get("description")
                .and_then(|v| v.as_str())
                .unwrap_or("");
            let file = mutant
                .get("file")
                .and_then(|v| v.as_str())
                .ok_or_else(|| format!("mutant {id} is missing file"))?;
            if file.starts_with('/') || file.contains("..") {
                return Err(format!("mutant {id} file must be workspace-relative: {file}"));
            }
            let find = mutant
                .get("find")
                .and_then(|v| v.as_str())
                .ok_or_else(|| format!("mutant {id} is missing find"))?;
            let replace = mutant
                .get("replace")
                .and_then(|v| v.as_str())
                .ok_or_else(|| format!("mutant {id} is missing replace"))?;
            let path = work.join(file);
            let original = read_text(&path)?;
            let mutated = apply_replacement(&original, find, replace)?;
            write_text(&path, &mutated)?;
            let (code, timed_out, output, ms, spawn_err) =
                run_bazel_with_timeout(&work, &target, timeout_secs);
            write_text(&path, &original)?;
            let (status, category, reason) = if let Some(error) = spawn_err {
                ("tool_error".into(), "spawn_error".into(), error)
            } else {
                classify_strength_output(code, timed_out, &output, timeout_secs)
            };
            let evidence = sanitize_diagnostics(&extract_diagnostics(&output), &work);
            let witnesses = if status == "counterexample" {
                extract_witnesses(&output)
            } else {
                Vec::new()
            };
            rows.push(json!({
                "id": id,
                "kind": kind,
                "function": function,
                "description": description,
                "file": file,
                "definition_sha256": mutant_definition_sha256(mutant),
                "status": status,
                "category": category,
                "reason": reason,
                "witnesses": witnesses,
                "witness_source": if status == "counterexample" { json!("verifier") } else { Value::Null },
                "independently_replayed": false,
                "seconds": (ms as f64) / 1000.0,
                "evidence": evidence,
                "log_sha256": sha256_bytes(output.as_bytes()),
                "label": target,
            }));
        }
        let summary = summarize_plan(&rows);
        Ok(json!({
            "schema": "definitely-proved.strength.v3",
            "package": format!("external/{basename}"),
            "workspace": basename,
            "target": target,
            "plan": plan_arg,
            "compiler": rattle_dir.map(compiler_info).unwrap_or(Value::Null),
            "baseline": {
                "status": "accepted",
                "category": baseline_category,
                "seconds": (baseline_ms as f64) / 1000.0,
                "label": target,
            },
            "summary": summary,
            "mutants": rows,
            "boundaries": [
                "This is a fixed, declared suite, not an exhaustive mutation score.",
                "counterexample means Rattle displayed a concrete witness; proof_rejected means proof-term or proof-script rejection; proof_inconclusive means checking failed without a concrete witness; survived means the mutated package still passed proof checking.",
                "compile_error, timeout and tool_error are infrastructure/build outcomes and never count as proof refutation.",
                "Equivalent controls (kind=equivalent) are expected to survive; a proof failure on a control measures proof sensitivity to implementation form, not a semantic counterexample.",
                "The workspace is copied to a sibling directory so relative Rattle module overrides keep working; the original workspace is not modified."
            ]
        }))
    })();
    let _ = fs::remove_dir_all(&work);
    let report = run?;
    let out_path = match flags.get("out") {
        Some(path) => PathBuf::from(path),
        None => PathBuf::from(format!("strength-{basename}.json")),
    };
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).map_err(|e| format!("mkdir {}: {e}", parent.display()))?;
        }
    }
    let text = serde_json::to_string_pretty(&report).unwrap() + "\n";
    write_text(&out_path, &text)?;
    if switches.iter().any(|s| s == "--json") {
        print!("{text}");
    } else {
        let summary = &report["summary"];
        eprintln!(
            "strength {}: baseline={} total={} counterexample={} proof_rejected={} proof_inconclusive={} survived={} compile_error={} timeout={} tool_error={} controls_total={} controls_survived={}",
            report["package"].as_str().unwrap_or("?"),
            report["baseline"]["status"].as_str().unwrap_or("?"),
            summary["total"],
            summary["counterexample"],
            summary["proof_rejected"],
            summary["proof_inconclusive"],
            summary["survived"],
            summary["compile_error"],
            summary["timeout"],
            summary["tool_error"],
            summary["controls"]["total"],
            summary["controls"]["survived"]
        );
        for row in report["mutants"].as_array().unwrap() {
            eprintln!(
                "  {} [{}]: {} ({}) - {}",
                row["id"].as_str().unwrap_or("?"),
                row["kind"].as_str().unwrap_or("?"),
                row["status"].as_str().unwrap_or("?"),
                row["category"].as_str().unwrap_or("?"),
                row["reason"].as_str().unwrap_or("")
            );
        }
        eprintln!("wrote {}", out_path.display());
    }
    enforce_strength_exit(&report["summary"], switches)
}

pub fn cmd_strength(args: &[String]) -> Result<(), String> {
    let (positional, flags, switches) = crate::parse_flags(args);
    if let Some(workspace) = flags.get("workspace") {
        let plan = flags
            .get("plan")
            .ok_or_else(|| "--workspace needs --plan <FILE>".to_string())?;
        return cmd_strength_workspace(
            Path::new(workspace),
            plan,
            flags.get("rattle-dir").map(Path::new),
            &flags,
            &switches,
        );
    }
    let package_arg = positional
        .first()
        .ok_or_else(|| "usage: dp strength <package> --rattle-dir <dir> [--out FILE] [--json]".to_string())?;
    let rattle_dir = PathBuf::from(
        flags
            .get("rattle-dir")
            .ok_or_else(|| "--rattle-dir is required".to_string())?,
    );
    let (_root, package_dir, rel) = resolve_package(package_arg)?;
    let plan_path = match flags.get("plan") {
        Some(path) => PathBuf::from(path),
        None => package_dir.join("strength.json"),
    };
    let plan_name = plan_path
        .file_name()
        .and_then(|name| name.to_str())
        .unwrap_or("strength.json")
        .to_string();
    let plan: Value = serde_json::from_str(&read_text(&plan_path).map_err(|e| {
        format!("{} is required for dp strength: {e}", plan_path.display())
    })?)
    .map_err(|e| format!("invalid strength.json: {e}"))?;
    if plan.get("schema").and_then(|v| v.as_str()) != Some("definitely-proved.strength-plan.v1") {
        return Err("strength.json schema must be definitely-proved.strength-plan.v1".into());
    }
    let contract: Value = serde_json::from_str(&read_text(&package_dir.join("contract.json"))?)
        .map_err(|e| format!("invalid contract.json: {e}"))?;
    let target = plan
        .get("target")
        .and_then(|v| v.as_str())
        .map(str::to_string)
        .or_else(|| {
            contract
                .pointer("/rattle/target")
                .and_then(|v| v.as_str())
                .map(str::to_string)
        })
        .map(Ok)
        .unwrap_or_else(|| parse_build_name(&package_dir.join("BUILD.bazel"), "rattle_library"))?;
    let timeout_secs = plan
        .get("timeout_seconds")
        .and_then(|v| v.as_u64())
        .unwrap_or(120);
    let mutants = plan
        .get("mutants")
        .and_then(|v| v.as_array())
        .ok_or_else(|| "strength.json mutants must be an array".to_string())?;
    if mutants.is_empty() {
        return Err("strength.json has no mutants".into());
    }
    if let Some(deps) = contract
        .pointer("/rattle/dependencies")
        .and_then(|v| v.as_array())
    {
        if !deps.is_empty() {
            return Err(
                "dp strength currently supports dependency-free Rattle packages only".into(),
            );
        }
    }

    let slug = rel.replace('/', "_");
    let work_root = rattle_dir.join("_tmp").join("dp-strength").join(&slug);

    let copy_variant = |id: &str, source_override: Option<(&str, &str, &str)>| -> Result<PathBuf, String> {
        let dst = work_root.join(id);
        copy_dir_excluding(
            &package_dir,
            &dst,
            &["out", ".git", "target", "tools", "node_modules"],
        )?;
        if let Some((file, find, replace)) = source_override {
            let path = dst.join(file);
            let current = read_text(&path)?;
            let next = apply_replacement(&current, find, replace)?;
            write_text(&path, &next)?;
        }
        Ok(dst)
    };

    // Baseline must prove before mutants mean anything.
    copy_variant("baseline", None)?;
    let baseline_label = format!("//_tmp/dp-strength/{slug}/baseline:{target}");
    let (code, timed_out, output, baseline_ms, spawn_err) =
        run_bazel_with_timeout(&rattle_dir, &baseline_label, timeout_secs);
    if let Some(error) = spawn_err {
        return Err(format!("cannot run bazel for baseline: {error}"));
    }
    let (baseline_class, baseline_category, baseline_reason) =
        classify_strength_output(code, timed_out, &output, timeout_secs);
    if baseline_class != "survived" {
        return Err(format!(
            "baseline did not prove ({baseline_class}/{baseline_category}): {baseline_reason}"
        ));
    }
    let baseline_status = "accepted";

    let mut rows = Vec::new();
    for mutant in mutants {
        let id = mutant
            .get("id")
            .and_then(|v| v.as_str())
            .ok_or_else(|| "each mutant needs an id".to_string())?;
        if id.is_empty() || id.contains('/') || id.contains('\\') || id.contains("..") {
            return Err(format!("unsafe mutant id: {id}"));
        }
        let kind = mutant_kind(mutant)?;
        let function = mutant.get("function").and_then(|v| v.as_str()).unwrap_or("");
        let description = mutant
            .get("description")
            .and_then(|v| v.as_str())
            .unwrap_or("");
        let file = mutant
            .get("file")
            .and_then(|v| v.as_str())
            .ok_or_else(|| format!("mutant {id} is missing file"))?;
        if file.starts_with('/') || file.contains("..") {
            return Err(format!("mutant {id} file must be package-relative: {file}"));
        }
        let find = mutant
            .get("find")
            .and_then(|v| v.as_str())
            .ok_or_else(|| format!("mutant {id} is missing find"))?;
        let replace = mutant
            .get("replace")
            .and_then(|v| v.as_str())
            .ok_or_else(|| format!("mutant {id} is missing replace"))?;
        copy_variant(id, Some((file, find, replace)))?;
        let label = format!("//_tmp/dp-strength/{slug}/{id}:{target}");
        let (code, timed_out, output, ms, spawn_err) =
            run_bazel_with_timeout(&rattle_dir, &label, timeout_secs);
        let (status, category, reason) = if let Some(error) = spawn_err {
            ("tool_error".into(), "spawn_error".into(), error)
        } else {
            classify_strength_output(code, timed_out, &output, timeout_secs)
        };
        let evidence = sanitize_diagnostics(&extract_diagnostics(&output), &rattle_dir);
        let witnesses = if status == "counterexample" {
            extract_witnesses(&output)
        } else {
            Vec::new()
        };
        rows.push(json!({
            "id": id,
            "kind": kind,
            "function": function,
            "description": description,
            "file": file,
            "definition_sha256": mutant_definition_sha256(mutant),
            "status": status,
            "category": category,
            "reason": reason,
            "witnesses": witnesses,
            "witness_source": if status == "counterexample" { json!("verifier") } else { Value::Null },
            "independently_replayed": false,
            "seconds": (ms as f64) / 1000.0,
            "evidence": evidence,
            "log_sha256": sha256_bytes(output.as_bytes()),
            "label": label,
        }));
    }

    let summary = summarize_plan(&rows);
    let report = json!({
        "schema": "definitely-proved.strength.v3",
        "package": rel,
        "crate": contract.get("crate").cloned().unwrap_or(Value::Null),
        "version": contract.get("version").cloned().unwrap_or(Value::Null),
        "target": target,
        "plan": plan_name,
        "compiler": compiler_info(&rattle_dir),
        "baseline": {
            "status": baseline_status,
            "category": baseline_category,
            "seconds": (baseline_ms as f64) / 1000.0,
            "label": baseline_label,
        },
        "summary": summary,
        "mutants": rows,
        "boundaries": [
            "This is a fixed, declared suite, not an exhaustive mutation score.",
            "counterexample means Rattle displayed a concrete witness; proof_rejected means proof-term or proof-script rejection; proof_inconclusive means checking failed without a concrete witness; survived means the mutated package still passed proof checking.",
            "compile_error, timeout and tool_error are infrastructure/build outcomes and never count as proof refutation.",
            "Equivalent controls (kind=equivalent) are expected to survive; a proof failure on a control measures proof sensitivity to implementation form, not a semantic counterexample.",
            "Proof trust boundaries remain those recorded in out/verify.json."
        ]
    });
    let out_path = match flags.get("out") {
        Some(path) => PathBuf::from(path),
        None => package_dir.join("out").join("strength.json"),
    };
    if let Some(parent) = out_path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("mkdir {}: {e}", parent.display()))?;
    }
    let text = serde_json::to_string_pretty(&report).unwrap() + "\n";
    write_text(&out_path, &text)?;
    if switches.iter().any(|s| s == "--json") {
        print!("{text}");
    } else {
        eprintln!(
            "strength {rel}: baseline={} total={} counterexample={} proof_rejected={} proof_inconclusive={} survived={} compile_error={} timeout={} tool_error={} controls_total={} controls_survived={}",
            report["baseline"]["status"].as_str().unwrap_or("?"),
            summary["total"],
            summary["counterexample"],
            summary["proof_rejected"],
            summary["proof_inconclusive"],
            summary["survived"],
            summary["compile_error"],
            summary["timeout"],
            summary["tool_error"],
            summary["controls"]["total"],
            summary["controls"]["survived"]
        );
        for row in report["mutants"].as_array().unwrap() {
            eprintln!(
                "  {} [{}]: {} ({}) - {}",
                row["id"].as_str().unwrap_or("?"),
                row["kind"].as_str().unwrap_or("?"),
                row["status"].as_str().unwrap_or("?"),
                row["category"].as_str().unwrap_or("?"),
                row["reason"].as_str().unwrap_or("")
            );
        }
        eprintln!("wrote {}", out_path.display());
    }
    enforce_strength_exit(&summary, &switches)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn classifies_proof_failures_infrastructure_errors_and_survival() {
        let (status, category, _) = classify_strength_output(
            Some(1),
            false,
            "Checking the theorem of //x:y failed\nerror: `post` has goals that its tactic doesn't prove\n",
            60,
        );
        assert_eq!(
            (status.as_str(), category.as_str()),
            ("proof_inconclusive", "proof_inconclusive")
        );
        let (status, category, _) = classify_strength_output(
            Some(1),
            false,
            "Checking the theorem of //x:y failed\nerror: `impl-Adler32-from_checksum` has goals that its tactic doesn't prove\n      -- The hypotheses hold, and the goal fails, where it asks for `x`\n",
            60,
        );
        assert_eq!(
            (status.as_str(), category.as_str()),
            ("counterexample", "counterexample")
        );
        let (status, category, _) = classify_strength_output(
            Some(1),
            false,
            "Checking the theorem of //x:y failed\nerror: as printed, the two types differ\n",
            60,
        );
        assert_eq!(
            (status.as_str(), category.as_str()),
            ("proof_rejected", "proof_rejected")
        );
        let (status, category, _) = classify_strength_output(
            Some(1),
            false,
            "Checking the theorem of //x:y failed\nerror: record `Rattle.x.needs-k` has no field `y`\n  --> x/proofs/Lib.antt:10:1\n",
            60,
        );
        assert_eq!(
            (status.as_str(), category.as_str()),
            ("proof_rejected", "proof_rejected")
        );
        let (status, category, _) = classify_strength_output(
            Some(1),
            false,
            "Checking the theorem of //x:y failed\nerror: expected `}`\n",
            60,
        );
        assert_eq!(
            (status.as_str(), category.as_str()),
            ("compile_error", "compile_error")
        );
        let (status, category, _) = classify_strength_output(
            Some(1),
            false,
            "error: record `Src` has no field `y`\n  --> src/lib.rt:4:1\n",
            60,
        );
        assert_eq!(
            (status.as_str(), category.as_str()),
            ("compile_error", "compile_error")
        );
        let output = "Checking the theorem of //x:y failed\nerror: `x` has goals that its tactic doesn't prove\n      -- The hypotheses hold, and the goal fails, where it asks for `g`\n      -- at `known.args.sum` = `65536`, `Prim.Native.Nat.◌%◌ known.args.sum 65535` = `1`\n";
        let (status, category, _) = classify_strength_output(Some(1), false, output, 60);
        assert_eq!(
            (status.as_str(), category.as_str()),
            ("counterexample", "counterexample")
        );
        let witnesses = extract_witnesses(output);
        assert_eq!(witnesses.len(), 1);
        assert_eq!(witnesses[0]["inputs"]["sum"], "65536");
        assert_eq!(witnesses[0]["assignments"]["known.args.sum"], "65536");
        assert_eq!(witnesses[0]["kind"], "concrete_input");
        assert_eq!(witnesses[0]["witness_confidence"], "verifier_confirmed");
        assert_eq!(witnesses[0]["verifier_caveat"], false);
        assert_eq!(witnesses[0]["ambiguous"], false);
        assert_eq!(witnesses[0]["preconditions_validated"], false);
        assert_eq!(witnesses[0]["independently_replayed"], false);
        let (status, category, _) = classify_strength_output(None, true, "", 60);
        assert_eq!((status.as_str(), category.as_str()), ("timeout", "timeout"));
        let (status, category, _) = classify_strength_output(Some(0), false, "ok", 60);
        assert_eq!((status.as_str(), category.as_str()), ("survived", "accepted"));
    }

    #[test]
    fn keeps_multi_goal_counterexamples_and_multiline_assignments_separate() {
        let output = concat!(
            "Checking the theorem of //x:y failed\n",
            "error: `rev` has goals that its tactic doesn't prove\n",
            "    goal g-one, line 10 : ⟦first goal⟧\n",
            "      -- The hypotheses hold, and the goal fails, where it asks for `A`, at `known.args.x` = `1`,\n",
            "      -- `known.args.y` = `2`, `expr` = `3`, and 4 more terms\n",
            "    goal g-two, line 20 : ⟦second goal⟧\n",
            "      -- The hypotheses hold, and the goal fails, where it asks for `B`, at `known.args.x` = `9`,\n",
            "      -- `known.args.x` = `10`, `other` = `4`\n",
        );
        let witnesses = extract_witnesses(output);
        assert_eq!(witnesses.len(), 2, "{witnesses:?}");
        assert_eq!(witnesses[0]["goal"], "g-one");
        assert_eq!(witnesses[0]["goal_id"], 1);
        assert_eq!(witnesses[0]["inputs"]["x"], "1");
        assert_eq!(witnesses[0]["inputs"]["y"], "2");
        assert_eq!(witnesses[0]["assignments"]["expr"], "3");
        assert_eq!(witnesses[1]["goal"], "g-two");
        assert_eq!(witnesses[1]["goal_id"], 2);
        assert!(witnesses[1]["inputs"].get("x").is_none());
        assert_eq!(witnesses[1]["conflicts"]["known.args.x"], json!(["9", "10"]));
        assert_eq!(witnesses[1]["ambiguous"], true);
        assert_eq!(witnesses[1]["witness_confidence"], "candidate");
        assert_eq!(witnesses[1]["assignments"]["other"], "4");
        assert!(!witnesses[0]["raw"].as_str().unwrap().contains("g-two"));
        assert!(!witnesses[1]["raw"].as_str().unwrap().contains("g-one"));
    }

    #[test]
    fn parses_assignments_split_across_lines_and_marks_verifier_caveats() {
        let output = concat!(
            "Checking the theorem of //x:y failed\n",
            "error: list a lemma about the terms that it did not look into — `grind` found no proof.\n",
            "      the goal fails, where it asks for `goal`\n",
            "      at `differing generics.T-PartialEq.eq known.args.a.now known.args.b.now`\n",
            "      = `0`, `known.count.result` = `1`\n",
            "      nor every instance of a hypothesis that holds for all values of a variable, so these may not break the goal\n",
        );
        let witnesses = extract_witnesses(output);
        assert_eq!(witnesses.len(), 1, "{witnesses:?}");
        assert_eq!(
            witnesses[0]["assignments"]["differing generics.T-PartialEq.eq known.args.a.now known.args.b.now"],
            "0"
        );
        assert_eq!(witnesses[0]["assignments"]["known.count.result"], "1");
        assert_eq!(witnesses[0]["witness_confidence"], "candidate");
        assert_eq!(witnesses[0]["verifier_caveat"], true);
    }

    #[test]
    fn witness_categories_and_truncation_are_explicit() {
        let symbolic = extract_witnesses(concat!(
            "Checking the theorem of //x:y failed\n",
            "the goal fails, where it asks for `A`\n",
            "      at `differing eq known.args.a.now` = `0`, `known.count.result` = `1`\n",
        ));
        assert_eq!(symbolic[0]["kind"], "symbolic_assignment");
        assert!(symbolic[0]["inputs"].as_object().unwrap().is_empty());
        assert_eq!(symbolic[0]["assignments"]["known.count.result"], "1");

        let constant = extract_witnesses(concat!(
            "Checking the theorem of //x:y failed\n",
            "      -- The hypotheses hold, and the goal fails, where it asks for `14695981039346656039 ≡ offset_basis`\n",
        ));
        assert_eq!(constant[0]["kind"], "constant_contradiction");
        assert!(constant[0]["assignments"].as_object().unwrap().is_empty());

        let padding = "x".repeat(2500);
        let long = format!(
            "Checking the theorem of //x:y failed\n      -- The hypotheses hold, and the goal fails, where it asks for `{padding}`\n      -- at `known.args.deep` = `7`\n"
        );
        let truncated = extract_witnesses(&long);
        assert_eq!(truncated[0]["inputs"]["deep"], "7");
        assert!(truncated[0]["raw"].as_str().unwrap().chars().count() <= 2000);
    }

    #[test]
    fn keeps_constant_contradiction_with_second_confirmation_phrase() {
        let output = concat!(
            "Checking the theorem of //x:y failed\n",
            "error: `f` has goals that its tactic doesn't prove\n",
            "    goal returns, line 10 : \u{27e6}result \u{2261} specs.offset_basis\u{27e7}\n",
            "      -- All of that holds, and the goal fails, where it asks for `14695981039346656039 \u{2261} offset_basis`\n",
        );
        let witnesses = extract_witnesses(output);
        assert_eq!(witnesses.len(), 1, "{witnesses:?}");
        assert_eq!(witnesses[0]["kind"], "constant_contradiction");
        assert_eq!(witnesses[0]["witness_confidence"], "verifier_confirmed");
        assert!(witnesses[0]["inputs"].as_object().unwrap().is_empty());
        assert!(witnesses[0]["assignments"].as_object().unwrap().is_empty());
    }

    #[test]
    fn equivalent_control_failure_is_not_silently_counted_as_semantic_kill() {
        let rows = vec![
            json!({"id": "bad", "kind": "semantic", "status": "counterexample"}),
            json!({"id": "equiv", "kind": "equivalent", "status": "proof_inconclusive"}),
        ];
        let summary = summarize_plan(&rows);
        assert_eq!(summary["semantic"]["counterexample"], 1);
        assert_eq!(summary["controls"]["proof_inconclusive"], 1);
        let error =
            enforce_strength_exit(&summary, &[]).unwrap_err();
        assert!(error.contains("equivalent control"));
    }

    #[test]
    fn strict_and_counterexample_policies_narrow_accepted_proof_failures() {
        let inconclusive = summarize_plan(&[json!({"id": "m", "kind": "semantic", "status": "proof_inconclusive"})]);
        assert!(enforce_strength_exit(&inconclusive, &[]).is_ok());
        let strict = vec!["--strict".to_string()];
        assert!(enforce_strength_exit(&inconclusive, &strict).is_err());
        let require = vec!["--require-counterexample".to_string()];
        assert!(enforce_strength_exit(&inconclusive, &require).is_err());

        let rejected = summarize_plan(&[json!({"id": "m", "kind": "semantic", "status": "proof_rejected"})]);
        assert!(enforce_strength_exit(&rejected, &[]).is_ok());
        assert!(enforce_strength_exit(&rejected, &strict).is_ok());
        assert!(enforce_strength_exit(&rejected, &require).is_err());

        let confirmed = summarize_plan(&[json!({
            "id": "m",
            "kind": "semantic",
            "status": "counterexample",
            "witnesses": [{"witness_confidence": "verifier_confirmed"}]
        })]);
        assert!(enforce_strength_exit(&confirmed, &require).is_ok());
        let candidate = summarize_plan(&[json!({
            "id": "m",
            "kind": "semantic",
            "status": "counterexample",
            "witnesses": [{"witness_confidence": "candidate"}]
        })]);
        assert!(enforce_strength_exit(&candidate, &[]).is_ok());
        assert!(enforce_strength_exit(&candidate, &strict).is_ok());
        let error = enforce_strength_exit(&candidate, &require).unwrap_err();
        assert!(error.contains("candidate=1"), "{error}");
    }

    #[test]
    fn replacement_requires_exactly_one_occurrence() {
        assert_eq!(apply_replacement("a b a", "a", "x").unwrap_err().contains("found 2"), true);
        assert_eq!(apply_replacement("a b", "c", "x").unwrap_err().contains("found 0"), true);
        assert_eq!(apply_replacement("a b", "a", "x").unwrap(), "x b");
    }
}
