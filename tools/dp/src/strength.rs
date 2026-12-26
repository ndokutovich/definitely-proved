use crate::rattle::{
    compiler_info, copy_dir_excluding, extract_diagnostics, parse_build_name, sanitize_diagnostics,
};
use crate::util::{project_root, read_text, sha256_bytes, write_text};
use serde_json::{json, Value};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

const PROOF_FAILURE_MARKERS: &[&str] = &[
    "has goals that its tactic doesn't prove",
    "has goals that proofs/ doesn't answer",
    "the goal does not follow",
    "goal fails",
];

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
    let proof_failure = output.contains("Checking the theorem")
        || PROOF_FAILURE_MARKERS
            .iter()
            .any(|needle| output.contains(needle));
    if proof_failure {
        let reason = output
            .lines()
            .find(|line| line.starts_with("error:"))
            .or_else(|| {
                output.lines().find(|line| {
                    PROOF_FAILURE_MARKERS
                        .iter()
                        .any(|needle| line.contains(needle))
                })
            })
            .unwrap_or("proof checking rejected the mutant");
        return (
            "killed".into(),
            "proof_failure".into(),
            reason.trim().chars().take(500).collect(),
        );
    }
    if output.contains("error:") || output.contains("ERROR:") {
        let reason = output
            .lines()
            .find(|line| line.starts_with("error:") || line.starts_with("ERROR:"))
            .unwrap_or("build failed before proof checking");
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
        let mut counts = std::collections::BTreeMap::<String, usize>::new();
        for mutant in mutants {
            let id = mutant
                .get("id")
                .and_then(|v| v.as_str())
                .ok_or_else(|| "each mutant needs an id".to_string())?;
            if id.is_empty() || id.contains('/') || id.contains('\\') || id.contains("..") {
                return Err(format!("unsafe mutant id: {id}"));
            }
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
            *counts.entry(status.clone()).or_insert(0) += 1;
            let evidence = sanitize_diagnostics(&extract_diagnostics(&output), &work);
            rows.push(json!({
                "id": id,
                "description": description,
                "file": file,
                "status": status,
                "category": category,
                "reason": reason,
                "seconds": (ms as f64) / 1000.0,
                "evidence": evidence,
                "log_sha256": sha256_bytes(output.as_bytes()),
                "label": target,
            }));
        }
        let summary = json!({
            "total": rows.len(),
            "killed": counts.get("killed").copied().unwrap_or(0),
            "survived": counts.get("survived").copied().unwrap_or(0),
            "compile_error": counts.get("compile_error").copied().unwrap_or(0),
            "timeout": counts.get("timeout").copied().unwrap_or(0),
            "tool_error": counts.get("tool_error").copied().unwrap_or(0),
        });
        Ok(json!({
            "schema": "definitely-proved.strength.v1",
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
                "This is a fixed, declared set of semantic mutants, not an exhaustive mutation score.",
                "killed means Rattle proof checking rejected the mutated implementation; compile_error and timeout are reported separately and are not counted as killed.",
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
            "strength {}: baseline={} total={} killed={} survived={} compile_error={} timeout={} tool_error={}",
            report["package"].as_str().unwrap_or("?"),
            report["baseline"]["status"].as_str().unwrap_or("?"),
            summary["total"],
            summary["killed"],
            summary["survived"],
            summary["compile_error"],
            summary["timeout"],
            summary["tool_error"]
        );
        for row in report["mutants"].as_array().unwrap() {
            eprintln!(
                "  {}: {} ({}) - {}",
                row["id"].as_str().unwrap_or("?"),
                row["status"].as_str().unwrap_or("?"),
                row["category"].as_str().unwrap_or("?"),
                row["reason"].as_str().unwrap_or("")
            );
        }
        eprintln!("wrote {}", out_path.display());
    }
    let survived = report["summary"]["survived"].as_u64().unwrap_or(0);
    let errors = report["summary"]["compile_error"].as_u64().unwrap_or(0)
        + report["summary"]["timeout"].as_u64().unwrap_or(0)
        + report["summary"]["tool_error"].as_u64().unwrap_or(0);
    if survived > 0 {
        return Err(format!("strength check: {survived} mutant(s) survived"));
    }
    if errors > 0 {
        return Err(format!(
            "strength check: {errors} mutant run error(s) (compile_error/timeout/tool_error)"
        ));
    }
    Ok(())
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
    let plan_path = package_dir.join("strength.json");
    let plan: Value = serde_json::from_str(&read_text(&plan_path).map_err(|e| {
        format!("{rel}/strength.json is required for dp strength: {e}")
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
    let mut counts = std::collections::BTreeMap::<String, usize>::new();
    for mutant in mutants {
        let id = mutant
            .get("id")
            .and_then(|v| v.as_str())
            .ok_or_else(|| "each mutant needs an id".to_string())?;
        if id.is_empty() || id.contains('/') || id.contains('\\') || id.contains("..") {
            return Err(format!("unsafe mutant id: {id}"));
        }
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
        *counts.entry(status.clone()).or_insert(0) += 1;
        let evidence = sanitize_diagnostics(&extract_diagnostics(&output), &rattle_dir);
        rows.push(json!({
            "id": id,
            "description": description,
            "file": file,
            "status": status,
            "category": category,
            "reason": reason,
            "seconds": (ms as f64) / 1000.0,
            "evidence": evidence,
            "log_sha256": sha256_bytes(output.as_bytes()),
            "label": label,
        }));
    }

    let summary = json!({
        "total": rows.len(),
        "killed": counts.get("killed").copied().unwrap_or(0),
        "survived": counts.get("survived").copied().unwrap_or(0),
        "compile_error": counts.get("compile_error").copied().unwrap_or(0),
        "timeout": counts.get("timeout").copied().unwrap_or(0),
        "tool_error": counts.get("tool_error").copied().unwrap_or(0),
    });
    let report = json!({
        "schema": "definitely-proved.strength.v1",
        "package": rel,
        "crate": contract.get("crate").cloned().unwrap_or(Value::Null),
        "version": contract.get("version").cloned().unwrap_or(Value::Null),
        "target": target,
        "plan": "strength.json",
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
            "This is a fixed, declared set of semantic mutants, not an exhaustive mutation score.",
            "killed means Rattle proof checking rejected the mutated implementation; compile_error and timeout are reported separately and are not counted as killed.",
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
            "strength {rel}: baseline={} total={} killed={} survived={} compile_error={} timeout={} tool_error={}",
            report["baseline"]["status"].as_str().unwrap_or("?"),
            summary["total"],
            summary["killed"],
            summary["survived"],
            summary["compile_error"],
            summary["timeout"],
            summary["tool_error"]
        );
        for row in report["mutants"].as_array().unwrap() {
            eprintln!(
                "  {}: {} ({}) - {}",
                row["id"].as_str().unwrap_or("?"),
                row["status"].as_str().unwrap_or("?"),
                row["category"].as_str().unwrap_or("?"),
                row["reason"].as_str().unwrap_or("")
            );
        }
        eprintln!("wrote {}", out_path.display());
    }
    let survived = summary["survived"].as_u64().unwrap_or(0);
    let errors = summary["compile_error"].as_u64().unwrap_or(0)
        + summary["timeout"].as_u64().unwrap_or(0)
        + summary["tool_error"].as_u64().unwrap_or(0);
    if survived > 0 {
        return Err(format!("strength check: {survived} mutant(s) survived"));
    }
    if errors > 0 {
        return Err(format!(
            "strength check: {errors} mutant run error(s) (compile_error/timeout/tool_error)"
        ));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn classifies_killed_compile_error_timeout_and_survival() {
        let (status, category, _) = classify_strength_output(
            Some(1),
            false,
            "error: `post` has goals that its tactic doesn't prove\n",
            60,
        );
        assert_eq!((status.as_str(), category.as_str()), ("killed", "proof_failure"));
        let (status, category, _) = classify_strength_output(
            Some(1),
            false,
            "Checking the theorem of //x:y failed\nerror: as printed, the two types differ\n",
            60,
        );
        assert_eq!((status.as_str(), category.as_str()), ("killed", "proof_failure"));
        let (status, category, _) =
            classify_strength_output(Some(1), false, "Checking the typing of //x:y failed\nerror: expected `}`\n", 60);
        assert_eq!((status.as_str(), category.as_str()), ("compile_error", "compile_error"));
        let (status, category, _) = classify_strength_output(None, true, "", 60);
        assert_eq!((status.as_str(), category.as_str()), ("timeout", "timeout"));
        let (status, category, _) = classify_strength_output(Some(0), false, "ok", 60);
        assert_eq!((status.as_str(), category.as_str()), ("survived", "accepted"));
    }

    #[test]
    fn replacement_requires_exactly_one_occurrence() {
        assert_eq!(apply_replacement("a b a", "a", "x").unwrap_err().contains("found 2"), true);
        assert_eq!(apply_replacement("a b", "c", "x").unwrap_err().contains("found 0"), true);
        assert_eq!(apply_replacement("a b", "a", "x").unwrap(), "x b");
    }
}
