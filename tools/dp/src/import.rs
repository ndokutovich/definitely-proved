use crate::util::{read_text, write_text};
use serde_json::{json, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

#[derive(Debug, Clone)]
struct PackagePlan {
    name: String,
    version: String,
    dir_name: String,
    target_name: String,
    root_file: Option<String>,
    edition: String,
    features: Vec<String>,
    deps: Vec<String>,
    warnings: Vec<String>,
    blockers: Vec<String>,
    manifest_dir: PathBuf,
}

fn is_normal_dep(dep: &Value) -> bool {
    let Some(items) = dep.get("dep_kinds").and_then(|v| v.as_array()) else {
        return true;
    };
    items.is_empty()
        || items.iter().any(|kind| {
            matches!(
                kind.get("kind").and_then(|v| v.as_str()),
                None | Some("normal")
            )
        })
}

fn validate_root_file(rel: &str) -> Result<String, String> {
    if rel.is_empty() || rel.starts_with('/') {
        return Err(format!("invalid library root path {rel:?}"));
    }
    if rel.chars().any(|ch| ch.is_control() || ch == '"') {
        return Err(format!("invalid library root path {rel:?}"));
    }
    if rel
        .split('/')
        .any(|part| part.is_empty() || part == "." || part == "..")
    {
        return Err(format!("invalid library root path {rel:?}"));
    }
    Ok(rel.to_string())
}

fn starlark_string(value: &str) -> String {
    let mut out = String::from("\"");
    for ch in value.chars() {
        match ch {
            '\\' => out.push_str("\\\\"),
            '"' => out.push_str("\\\""),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if c.is_control() => {
                let code = c as u32;
                if code <= 0x7f {
                    out.push_str(&format!("\\x{code:02x}"));
                } else {
                    out.push_str(&format!("\\u{code:04x}"));
                }
            }
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

fn normalize_crate(name: &str) -> String {
    let mut out = String::new();
    for ch in name.chars() {
        if ch.is_ascii_alphanumeric() || ch == '_' {
            out.push(ch);
        } else if ch == '-' || ch == '.' {
            out.push('_');
        }
    }
    if out.is_empty()
        || out
            .chars()
            .next()
            .map(|c| c.is_ascii_digit())
            .unwrap_or(false)
    {
        out.insert(0, 'p');
    }
    out.to_ascii_lowercase()
}

fn safe_dir(name: &str, version: &str) -> String {
    let mut out = String::new();
    for ch in format!("{name}-{version}").chars() {
        if ch.is_ascii_alphanumeric() || ch == '-' || ch == '_' || ch == '.' {
            out.push(ch);
        } else {
            out.push('_');
        }
    }
    out
}

fn copy_tree(src: &Path, dst: &Path) -> Result<(), String> {
    fs::create_dir_all(dst).map_err(|e| e.to_string())?;
    for entry in fs::read_dir(src).map_err(|e| e.to_string())?.flatten() {
        let name = entry.file_name().to_string_lossy().to_string();
        if [
            ".git",
            "target",
            ".cargo-ok",
            "tests",
            "benches",
            "examples",
        ]
        .contains(&name.as_str())
        {
            continue;
        }
        let from = entry.path();
        let to = dst.join(entry.file_name());
        if from.is_dir() {
            copy_tree(&from, &to)?;
        } else if from.is_file() {
            if let Some(parent) = to.parent() {
                fs::create_dir_all(parent).map_err(|e| e.to_string())?;
            }
            fs::copy(&from, &to).map_err(|e| format!("copy {}: {e}", from.display()))?;
        }
    }
    Ok(())
}

fn metadata_packages(metadata: &Value) -> BTreeMap<String, Value> {
    let mut map = BTreeMap::new();
    for package in metadata
        .get("packages")
        .and_then(|v| v.as_array())
        .into_iter()
        .flatten()
    {
        if let Some(id) = package.get("id").and_then(|v| v.as_str()) {
            map.insert(id.to_string(), package.clone());
        }
    }
    map
}

fn lib_target(package: &Value) -> Option<(String, String)> {
    let targets = package.get("targets")?.as_array()?;
    for target in targets {
        let kinds = target
            .get("kind")
            .and_then(|v| v.as_array())
            .map(|items| {
                items
                    .iter()
                    .filter_map(|v| v.as_str().map(str::to_string))
                    .collect::<Vec<_>>()
            })
            .unwrap_or_default();
        if kinds.iter().any(|k| k == "lib" || k == "rlib") {
            let name = target
                .get("name")
                .and_then(|v| v.as_str())
                .unwrap_or("lib")
                .to_string();
            let src = target
                .get("src_path")
                .and_then(|v| v.as_str())
                .unwrap_or("src/lib.rs")
                .to_string();
            return Some((name, src));
        }
    }
    None
}

fn has_target_kind(package: &Value, kind: &str) -> bool {
    package
        .get("targets")
        .and_then(|v| v.as_array())
        .map(|targets| {
            targets.iter().any(|t| {
                t.get("kind")
                    .and_then(|v| v.as_array())
                    .map(|k| k.iter().any(|x| x.as_str() == Some(kind)))
                    .unwrap_or(false)
            })
        })
        .unwrap_or(false)
}

fn resolve_plan(metadata: &Value, root_id: &str, _proved: bool) -> (Vec<PackagePlan>, Value) {
    let packages = metadata_packages(metadata);
    let resolve = metadata.get("resolve").cloned().unwrap_or(Value::Null);
    let nodes: BTreeMap<String, Value> = resolve
        .get("nodes")
        .and_then(|v| v.as_array())
        .map(|items| {
            items
                .iter()
                .filter_map(|node| {
                    node.get("id")
                        .and_then(|v| v.as_str())
                        .map(|id| (id.to_string(), node.clone()))
                })
                .collect()
        })
        .unwrap_or_default();
    let mut reachable = BTreeSet::new();
    let mut stack = vec![root_id.to_string()];
    let mut blockers = Vec::new();
    while let Some(id) = stack.pop() {
        if !reachable.insert(id.clone()) {
            continue;
        }
        let Some(node) = nodes.get(&id) else { continue };
        for dep in node
            .get("deps")
            .and_then(|v| v.as_array())
            .into_iter()
            .flatten()
        {
            if is_normal_dep(dep) {
                if let Some(pkg_id) = dep.get("pkg").and_then(|v| v.as_str()) {
                    stack.push(pkg_id.to_string());
                }
            }
        }
    }
    let mut plans = Vec::new();
    let mut target_names: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for id in &reachable {
        let Some(package) = packages.get(id) else {
            continue;
        };
        let name = package
            .get("name")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();
        let version = package
            .get("version")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();
        let manifest_path = package
            .get("manifest_path")
            .and_then(|v| v.as_str())
            .map(PathBuf::from)
            .unwrap_or_default();
        let manifest_dir = manifest_path
            .parent()
            .map(Path::to_path_buf)
            .unwrap_or_default();
        let mut pkg_blockers = Vec::new();
        let mut pkg_warnings = Vec::new();
        let (target_name, root_file) = if has_target_kind(package, "proc-macro") {
            pkg_blockers.push("proc-macro crate is not supported by Rattle".to_string());
            (normalize_crate(&name), None)
        } else if let Some((target_name, src)) = lib_target(package) {
            let rel = match Path::new(&src).strip_prefix(&manifest_dir) {
                Ok(path) => validate_root_file(&path.to_string_lossy().replace('\\', "/")),
                Err(_) => Err("library root is outside the package directory".to_string()),
            };
            match rel {
                Ok(rel) => (normalize_crate(&target_name), Some(rel)),
                Err(reason) => {
                    pkg_blockers.push(reason);
                    (normalize_crate(&target_name), None)
                }
            }
        } else {
            pkg_blockers.push("no library target".to_string());
            (normalize_crate(&name), None)
        };
        if has_target_kind(package, "custom-build") {
            pkg_warnings.push("build.rs is not executed by Rattle".to_string());
        }
        let features = nodes
            .get(id)
            .and_then(|n| n.get("features"))
            .and_then(|v| v.as_array())
            .map(|items| {
                items
                    .iter()
                    .filter_map(|v| v.as_str().map(str::to_string))
                    .collect::<Vec<_>>()
            })
            .unwrap_or_default();
        let edition = package
            .get("edition")
            .and_then(|v| v.as_str())
            .unwrap_or("2021")
            .to_string();
        let dir_name = safe_dir(&name, &version);
        target_names
            .entry(target_name.clone())
            .or_default()
            .push(dir_name.clone());
        let mut deps = Vec::new();
        if let Some(node) = nodes.get(id) {
            for dep in node
                .get("deps")
                .and_then(|v| v.as_array())
                .into_iter()
                .flatten()
            {
                if !is_normal_dep(dep) {
                    continue;
                }
                if let Some(dep_id) = dep.get("pkg").and_then(|v| v.as_str()) {
                    if let Some(dep_pkg) = packages.get(dep_id) {
                        let dep_name = dep_pkg.get("name").and_then(|v| v.as_str()).unwrap_or("");
                        let dep_ver = dep_pkg
                            .get("version")
                            .and_then(|v| v.as_str())
                            .unwrap_or("");
                        let dep_target = lib_target(dep_pkg)
                            .map(|(t, _)| normalize_crate(&t))
                            .unwrap_or_else(|| normalize_crate(dep_name));
                        let dep_dir = safe_dir(dep_name, dep_ver);
                        let alias = dep
                            .get("name")
                            .and_then(|v| v.as_str())
                            .unwrap_or(dep_target.as_str());
                        if alias != dep_target {
                            pkg_warnings.push(format!(
                                "dependency alias {alias} differs from crate target {dep_target}"
                            ));
                        }
                        deps.push(format!("//crates/{dep_dir}:{dep_target}"));
                    }
                }
            }
        }
        deps.sort();
        deps.dedup();
        plans.push(PackagePlan {
            name,
            version,
            dir_name,
            target_name,
            root_file,
            edition,
            features,
            deps,
            warnings: pkg_warnings,
            blockers: pkg_blockers,
            manifest_dir,
        });
    }
    for (target, dirs) in target_names {
        if dirs.len() > 1 {
            blockers.push(json!({
                "kind": "duplicate-crate-name",
                "target": target,
                "packages": dirs
            }));
            for plan in &mut plans {
                if plan.target_name == target {
                    plan.blockers
                        .push(format!("duplicate Rattle crate name {target}"));
                }
            }
        }
    }
    (plans, json!(blockers))
}

fn render_package_build(plan: &PackagePlan, proved: bool) -> String {
    let mut out = String::from("load(\"@rattle//bazel:rules.bzl\", \"rattle_library\")\n\n");
    out.push_str("rattle_library(\n");
    out.push_str(&format!(
        "    name = {},\n",
        starlark_string(&plan.target_name)
    ));
    if let Some(root) = &plan.root_file {
        out.push_str(&format!("    root = {},\n", starlark_string(root)));
    }
    out.push_str(&format!(
        "    crate_edition = {},\n",
        starlark_string(&plan.edition)
    ));
    if !plan.features.is_empty() {
        out.push_str("    crate_features = [\n");
        for feature in &plan.features {
            out.push_str(&format!("        {},\n", starlark_string(feature)));
        }
        out.push_str("    ],\n");
    }
    out.push_str("    const_eval = True,\n");
    out.push_str(&format!(
        "    proved = {},\n",
        if proved { "True" } else { "False" }
    ));
    out.push_str("    deps = [\n");
    for dep in &plan.deps {
        out.push_str(&format!("        {},\n", starlark_string(dep)));
    }
    out.push_str("        \"@rattle//library/std\",\n");
    out.push_str("    ],\n)\n");
    out
}

fn find_rattle_dir(flag: Option<&String>) -> Option<PathBuf> {
    if let Some(dir) = flag {
        return Some(PathBuf::from(dir));
    }
    if let Ok(dir) = std::env::var("RATTLE_DIR") {
        if !dir.is_empty() {
            return Some(PathBuf::from(dir));
        }
    }
    let home = std::env::var("HOME")
        .ok()
        .or_else(|| std::env::var("USERPROFILE").ok());
    home.map(|h| PathBuf::from(h).join("rattle-repo").join("rattle"))
        .filter(|p| p.is_dir())
}

fn bazel_program() -> String {
    if let Ok(path) = std::env::var("BAZEL") {
        if !path.is_empty() {
            return path;
        }
    }
    if let Some(home) = std::env::var("HOME")
        .ok()
        .or_else(|| std::env::var("USERPROFILE").ok())
    {
        let candidate = PathBuf::from(home).join(".local").join("bin").join("bazel");
        if candidate.is_file() {
            return candidate.display().to_string();
        }
    }
    "bazel".into()
}

const DEFAULT_PLATFORM: &str = "x86_64-unknown-linux-gnu";
const ERROR_CONTEXT_LINES: usize = 3;

fn run_cargo_metadata(
    source: &str,
    version: &str,
    platform: &str,
) -> Result<(Value, PathBuf), String> {
    let tmp = std::env::temp_dir().join(format!(
        "dp-import-{}-{}",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0)
    ));
    fs::create_dir_all(&tmp).map_err(|e| e.to_string())?;
    let manifest = tmp.join("Cargo.toml");
    fs::create_dir_all(tmp.join("src")).map_err(|e| e.to_string())?;
    write_text(&tmp.join("src").join("lib.rs"), "")?;
    write_text(
        &manifest,
        &format!(
            "[package]\nname = \"dp_import_probe\"\nversion = \"0.0.0\"\nedition = \"2021\"\n\n[dependencies]\n{source} = \"={version}\"\n\n[workspace]\n"
        ),
    )?;
    let fetch = Command::new("cargo")
        .args(["fetch", "--manifest-path", &manifest.display().to_string()])
        .output()
        .map_err(|e| format!("run cargo fetch: {e}"))?;
    if !fetch.status.success() {
        return Err(format!(
            "cargo fetch failed: {}",
            String::from_utf8_lossy(&fetch.stderr).trim()
        ));
    }
    let output = Command::new("cargo")
        .args([
            "metadata",
            "--format-version",
            "1",
            "--manifest-path",
            &manifest.display().to_string(),
            "--filter-platform",
            platform,
        ])
        .output()
        .map_err(|e| format!("run cargo metadata: {e}"))?;
    if !output.status.success() {
        return Err(format!(
            "cargo metadata failed: {}",
            String::from_utf8_lossy(&output.stderr).trim()
        ));
    }
    let metadata: Value =
        serde_json::from_slice(&output.stdout).map_err(|e| format!("cargo metadata JSON: {e}"))?;
    Ok((metadata, tmp))
}

fn find_root_package_id(metadata: &Value, source: &str, version: &str) -> Result<String, String> {
    for package in metadata
        .get("packages")
        .and_then(|v| v.as_array())
        .into_iter()
        .flatten()
    {
        if package.get("name").and_then(|v| v.as_str()) == Some(source)
            && package.get("version").and_then(|v| v.as_str()) == Some(version)
        {
            if let Some(id) = package.get("id").and_then(|v| v.as_str()) {
                return Ok(id.to_string());
            }
        }
    }
    Err(format!("cargo metadata has no package {source} {version}"))
}

fn bazel_disk_cache() -> Option<PathBuf> {
    if let Ok(value) = std::env::var("DP_BAZEL_DISK_CACHE") {
        if value == "off" || value.is_empty() {
            return None;
        }
        return Some(PathBuf::from(value));
    }
    std::env::var("HOME")
        .ok()
        .or_else(|| std::env::var("USERPROFILE").ok())
        .map(|home| {
            PathBuf::from(home)
                .join(".cache")
                .join("definitely-proved")
                .join("bazel-disk")
        })
}

fn classify_rattle_error(message: &str) -> &'static str {
    if message.contains("has goals that its tactic")
        || message.contains("has goals that proofs/")
        || message.contains("the goal does not follow")
    {
        "proof-failure"
    } else if message.contains("no file was read for this module")
        || message.contains("if a macro leads to it")
    {
        "macro-module"
    } else if message.contains("no such package 'crates/")
        && message.contains("BUILD file not found")
    {
        "importer-blocked-dependency"
    } else if message.contains("this depends on itself, or on an item that has an error") {
        "dependent-error"
    } else if message.contains("Server terminated abruptly") || message.contains("Socket closed") {
        "toolchain-crash"
    } else if message.contains("lacks `const_eval = True`") {
        "const-eval-required"
    } else if message.contains("the codegen interfaces don't describe") {
        "codegen-interface"
    } else if message.contains("every type is `Drop`") {
        "drop-bound-unsupported"
    } else if message.contains("has no method `") {
        "missing-method"
    } else if message.contains("no rule proves this statement")
        || message.contains("no proof can be generated yet")
    {
        "proof-failure"
    } else if message.contains("this impl would let another thread") {
        "auto-trait-unsupported"
    } else if message.contains("expected `*const _`, found `&[")
        || message.contains("expected `*mut _`, found `&[")
    {
        "pointer-type-mismatch"
    } else if message.contains("this has no size")
        || message.contains("unsized")
        || message.contains("a type parameter can't be `str`, a slice")
    {
        "unsized-type"
    } else if message.contains("the trait's method is `final`")
        || message.contains("delete this override")
    {
        "final-trait-method-override"
    } else if message.contains("unions aren't supported") {
        "union-unsupported"
    } else if message.contains("a constant can't depend on a generic parameter") {
        "generic-const"
    } else if message.contains("expected `&") && message.contains("found `&_`") {
        "unsized-pointer-cast"
    } else if message.contains("nothing named `") && message.contains("is in scope") {
        "unresolved-name"
    } else if message.contains("can't read ") && message.contains("No such file") {
        "module-file-missing"
    } else if message.contains("unknown attribute") {
        "unsupported-attribute"
    } else if message.contains("must be `unsafe`") {
        "unsafe-required"
    } else if message.contains("found `{closure}`") {
        "closure-type"
    } else if message.starts_with("no macro named `") {
        "unsupported-macro"
    } else if message.contains("isn't supported yet")
        || message.contains("not supported yet")
    {
        "syntax-unsupported"
    } else if message.contains("no bound in scope") || message.contains("doesn't implement") {
        "trait-resolution"
    } else if message.contains("expected an item")
        || (message.starts_with("expected `") && !message.contains("found `"))
    {
        "syntax-unsupported"
    } else {
        "other"
    }
}

fn parse_location(loc: &str) -> Option<(String, u64)> {
    let mut parts = loc.rsplitn(3, ':');
    let _column = parts.next()?;
    let line = parts.next()?.parse().ok()?;
    let file = parts.next()?.to_string();
    Some((file, line))
}

fn package_from_file(file: &str) -> Option<String> {
    let rest = file.strip_prefix("crates/")?;
    let package = rest.split('/').next()?;
    (!package.is_empty()).then(|| package.to_string())
}

fn diagnose_rattle_log(text: &str) -> Vec<Value> {
    let lines = text.lines().collect::<Vec<_>>();
    let mut seen = BTreeSet::new();
    let mut diagnostics = Vec::new();
    for (index, line) in lines.iter().enumerate() {
        let Some(message) = line.strip_prefix("error: ") else {
            continue;
        };
        let message = message.trim();
        if message.is_empty() {
            continue;
        }
        let mut file = String::new();
        let mut line_number = 0u64;
        for next in lines.iter().skip(index + 1).take(ERROR_CONTEXT_LINES) {
            if next.starts_with("error: ") {
                break;
            }
            if let Some(location) = next.trim().strip_prefix("--> ") {
                if let Some((parsed_file, parsed_line)) = parse_location(location) {
                    file = parsed_file;
                    line_number = parsed_line;
                }
                break;
            }
        }
        let category = classify_rattle_error(message);
        let key = format!("{category}|{file}|{line_number}|{message}");
        if !seen.insert(key) {
            continue;
        }
        diagnostics.push(json!({
            "category": category,
            "package": package_from_file(&file),
            "file": file,
            "line": line_number,
            "message": message
        }));
    }
    if let Some(index) = text.find("no such package 'crates/") {
        let prefix = "no such package 'crates/";
        let rest = &text[index + prefix.len()..];
        if let Some(end) = rest.find('\'') {
            let package = rest[..end].trim_end_matches('/').to_string();
            let key = format!("importer-blocked-dependency||0|missing imported package crates/{package}");
            if !package.is_empty() && seen.insert(key) {
                diagnostics.push(json!({
                    "category": "importer-blocked-dependency",
                    "package": package,
                    "file": format!("crates/{package}/BUILD.bazel"),
                    "line": 0,
                    "message": format!("missing imported package crates/{package} (blocked dependency)")
                }));
            }
        }
    }
    if text.contains("Server terminated abruptly") || text.contains("Socket closed") {
        let message = "Bazel server terminated abruptly (Socket closed)";
        let key = format!("toolchain-crash||0|{message}");
        if seen.insert(key) {
            diagnostics.push(json!({
                "category": "toolchain-crash",
                "package": Value::Null,
                "file": "",
                "line": 0,
                "message": message
            }));
        }
    }
    diagnostics
}

fn verification_status(proved: bool, build_status: &str) -> &'static str {
    match build_status {
        "accepted" if proved => "theorem_verified",
        "accepted" => "rattle_build_accepted",
        "failed" => "rejected",
        _ => "not_run",
    }
}

fn diagnostic_summary(diagnostics: &[Value]) -> String {
    let mut counts: BTreeMap<String, usize> = BTreeMap::new();
    for diagnostic in diagnostics {
        if let Some(category) = diagnostic.get("category").and_then(|v| v.as_str()) {
            *counts.entry(category.to_string()).or_insert(0) += 1;
        }
    }
    counts
        .into_iter()
        .map(|(category, count)| format!("{category}={count}"))
        .collect::<Vec<_>>()
        .join(", ")
}

fn build_probe(
    out_dir: &Path,
    plan: &PackagePlan,
    _proved: bool,
    rattle_dir: &Path,
) -> Result<(String, String, i64), String> {
    let canonical = rattle_dir.canonicalize().map_err(|e| e.to_string())?;
    let override_flag = format!(
        "--override_module=rattle={}",
        canonical.to_string_lossy().replace('\\', "/")
    );
    let mut command = Command::new(bazel_program());
    command.arg("build").arg(&override_flag);
    if let Some(cache) = bazel_disk_cache() {
        command.arg(format!("--disk_cache={}", cache.display()));
    }
    let label = format!("//crates/{}:{}", plan.dir_name, plan.target_name);
    command.arg(&label).current_dir(out_dir);
    if std::env::var_os("RUSTUP_TOOLCHAIN").is_none() {
        command.env("RUSTUP_TOOLCHAIN", "nightly-2026-08-15");
    }
    let started = std::time::Instant::now();
    let output = command.output().map_err(|e| format!("run bazel: {e}"))?;
    let seconds = started.elapsed().as_secs() as i64;
    let text = format!(
        "{}{}",
        String::from_utf8_lossy(&output.stdout),
        String::from_utf8_lossy(&output.stderr)
    );
    let log = out_dir.join("build.log");
    write_text(&log, &text)?;
    let status = if output.status.success() {
        "accepted"
    } else {
        "failed"
    };
    Ok((status.to_string(), text, seconds))
}

fn is_import_workspace(dir: &Path) -> bool {
    let module = read_text(&dir.join("MODULE.bazel")).unwrap_or_default();
    if !module.contains("module(name = \"dp_import_probe\")") {
        return false;
    }
    let Ok(raw) = read_text(&dir.join("import-report.json")) else {
        return false;
    };
    serde_json::from_str::<Value>(&raw)
        .ok()
        .and_then(|value| value.get("schema").and_then(|schema| schema.as_str()).map(str::to_string))
        .as_deref()
        == Some("definitely-proved.import.v1")
}

fn validate_out_dir(out_dir: &Path) -> Result<(), String> {
    if !out_dir.exists() {
        return Ok(());
    }
    let metadata = fs::symlink_metadata(out_dir).map_err(|e| e.to_string())?;
    if !metadata.is_dir() {
        return Err(format!(
            "refusing to overwrite {}: path exists and is not a directory",
            out_dir.display()
        ));
    }
    let mut entries = fs::read_dir(out_dir).map_err(|e| e.to_string())?;
    if entries.next().is_none() || is_import_workspace(out_dir) {
        return Ok(());
    }
    Err(format!(
        "refusing to overwrite {}: directory is not a Definitely Proved import workspace",
        out_dir.display()
    ))
}

const ITOA_SLICE_CAST: &str =
    "unsafe { str::from_utf8_unchecked(&*(written as *const [MaybeUninit<u8>] as *const [u8])) }";
const ITOA_SLICE_FIX: &str = "unsafe { str::from_utf8_unchecked(core::slice::from_raw_parts(written.as_ptr() as *const u8, written.len())) }";
const PERCENT_DEBUG_ASSERT: &str = "                    let raw_utf8: *const [u8] = utf8.as_bytes();\n                    debug_assert!(core::ptr::eq(raw_utf8, &*bytes));";
const PERCENT_DEBUG_ASSERT_FIX: &str =
    "                    debug_assert!(core::ptr::eq(utf8.as_bytes().as_ptr(), bytes.as_ptr()));";

fn apply_known_adaptations(plan: &PackagePlan, pkg_out: &Path) -> Result<Vec<Value>, String> {
    let mut applied = Vec::new();
    if plan.name == "itoa" && plan.version == "1.0.19" {
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        if source.contains(ITOA_SLICE_CAST) {
            write_text(&path, &source.replace(ITOA_SLICE_CAST, ITOA_SLICE_FIX))?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "itoa-slice-buffer-cast",
                "description": "replace an unsized MaybeUninit<u8> slice pointer cast with core::slice::from_raw_parts over the same buffer pointer and length"
            }));
        }
    }
    let percent_encoding = plan.name == "percent-encoding" && plan.version == "2.3.2";
    let form_urlencoded = plan.name == "form_urlencoded" && plan.version == "1.2.3";
    if percent_encoding || form_urlencoded {
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        if source.contains(PERCENT_DEBUG_ASSERT) {
            write_text(&path, &source.replace(PERCENT_DEBUG_ASSERT, PERCENT_DEBUG_ASSERT_FIX))?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "percent-encoding-wide-pointer-debug-assert",
                "description": "compare thin buffer data pointers in the debug_assert instead of an unsized *const [u8] wide pointer"
            }));
        }
    }
    Ok(applied)
}

fn should_build(switches: &[String], rattle_dir_flag: bool, rattle_dir_env: bool) -> bool {
    switches
        .iter()
        .any(|item| item == "--build" || item == "--proved")
        || rattle_dir_flag
        || rattle_dir_env
}

pub fn cmd_import(args: &[String]) -> Result<(), String> {
    let (positional, flags, switches) = crate::parse_flags(args);
    if let Some(log_path) = flags.get("diagnose-log") {
        let text = read_text(Path::new(log_path))?;
        let diagnostics = diagnose_rattle_log(&text);
        if switches.iter().any(|s| s == "--json") {
            println!(
                "{}",
                serde_json::to_string_pretty(&diagnostics).map_err(|e| e.to_string())?
            );
        } else {
            println!(
                "{} diagnostics: {}",
                diagnostics.len(),
                diagnostic_summary(&diagnostics)
            );
        }
        return Ok(());
    }
    let spec = positional.first().ok_or_else(|| {
        "usage: dp import <crate>@<version> [--out DIR] [--platform TARGET] [--rattle-dir DIR] [--proved] [--build] [--strict] [--adapt] [--json] | dp import --diagnose-log FILE [--json]".to_string()
    })?;
    let (name, version) = spec
        .split_once('@')
        .ok_or_else(|| format!("expected crate@version, got {spec}"))?;
    let out_dir = flags.get("out").map(PathBuf::from).unwrap_or_else(|| {
        PathBuf::from("out")
            .join("import")
            .join(safe_dir(name, version))
    });
    let proved = switches.iter().any(|s| s == "--proved");
    let strict = switches.iter().any(|s| s == "--strict");
    let adapt = switches.iter().any(|s| s == "--adapt");
    let platform = flags
        .get("platform")
        .cloned()
        .or_else(|| std::env::var("DP_TARGET").ok().filter(|v| !v.is_empty()))
        .unwrap_or_else(|| DEFAULT_PLATFORM.to_string());
    let rattle_dir_env = std::env::var("RATTLE_DIR")
        .ok()
        .filter(|v| !v.is_empty())
        .is_some();
    let do_build = should_build(&switches, flags.get("rattle-dir").is_some(), rattle_dir_env);
    validate_out_dir(&out_dir)?;
    let (metadata, tmp) = run_cargo_metadata(name, version, &platform)?;
    let root_id = find_root_package_id(&metadata, name, version)?;
    let (plans, duplicate_blockers) = resolve_plan(&metadata, &root_id, proved);
    if out_dir.exists() {
        fs::remove_dir_all(&out_dir).map_err(|e| e.to_string())?;
    }
    fs::create_dir_all(out_dir.join("crates")).map_err(|e| e.to_string())?;
    write_text(
        &out_dir.join("MODULE.bazel"),
        "module(name = \"dp_import_probe\")\n\nbazel_dep(name = \"rattle\", version = \"0.0.0\")\n",
    )?;
    write_text(&out_dir.join(".bazelversion"), "9.3.1\n")?;
    let mut packages_report = Vec::new();
    let mut adaptations = Vec::new();
    let mut root_plan = None;
    for plan in &plans {
        let pkg_out = out_dir.join("crates").join(&plan.dir_name);
        let selected = plan.name == name && plan.version == version;
        if selected {
            root_plan = Some(plan.clone());
        }
        if plan.root_file.is_none() || !plan.blockers.is_empty() {
            packages_report.push(json!({
                "name": plan.name,
                "version": plan.version,
                "dir": format!("crates/{}", plan.dir_name),
                "target": plan.target_name,
                "selected": selected,
                "warnings": plan.warnings,
                "blockers": plan.blockers
            }));
            continue;
        }
        copy_tree(&plan.manifest_dir, &pkg_out)?;
        if adapt {
            adaptations.extend(apply_known_adaptations(plan, &pkg_out)?);
        }
        write_text(
            &pkg_out.join("BUILD.bazel"),
            &render_package_build(plan, proved),
        )?;
        packages_report.push(json!({
            "name": plan.name,
            "version": plan.version,
            "dir": format!("crates/{}", plan.dir_name),
            "target": plan.target_name,
            "edition": plan.edition,
            "features": plan.features,
            "dependencies": plan.deps,
            "selected": selected,
            "warnings": plan.warnings,
            "blockers": plan.blockers
        }));
    }
    let root_plan =
        root_plan.ok_or_else(|| format!("root crate {name} {version} was not planned"))?;
    let mut build_status = "skipped".to_string();
    let mut build_seconds = 0i64;
    let mut build_detail = String::new();
    let mut build_diagnostics = Vec::new();
    if do_build && root_plan.blockers.is_empty() {
        if let Some(rattle_dir) = find_rattle_dir(flags.get("rattle-dir")) {
            let (status, text, seconds) = build_probe(&out_dir, &root_plan, proved, &rattle_dir)?;
            build_status = status;
            build_seconds = seconds;
            if build_status == "failed" {
                build_diagnostics = diagnose_rattle_log(&text);
            }
            build_detail = text
                .lines()
                .rev()
                .take(4)
                .collect::<Vec<_>>()
                .into_iter()
                .rev()
                .collect::<Vec<_>>()
                .join(" | ");
        } else {
            build_status = "no_rattle".into();
        }
    }
    let verification = verification_status(proved, &build_status);
    let report = json!({
        "schema": "definitely-proved.import.v1",
        "crate": name,
        "version": version,
        "out_dir": out_dir.display().to_string(),
        "platform": platform,
        "proved": proved,
        "proof_requested": proved,
        "adapted": !adaptations.is_empty(),
        "adaptations": adaptations,
        "build_status": build_status,
        "verification_status": verification,
        "functional_correctness": "unspecified",
        "root": {
            "dir": format!("crates/{}", root_plan.dir_name),
            "target": root_plan.target_name,
            "edition": root_plan.edition,
            "features": root_plan.features,
            "dependencies": root_plan.deps,
            "warnings": root_plan.warnings,
            "blockers": root_plan.blockers
        },
        "packages": packages_report,
        "duplicate_blockers": duplicate_blockers,
        "build": {
            "status": build_status,
            "seconds": build_seconds,
            "detail": build_detail,
            "diagnostics": build_diagnostics
        }
    });
    write_text(
        &out_dir.join("import-report.json"),
        &(serde_json::to_string_pretty(&report).map_err(|e| e.to_string())? + "\n"),
    )?;
    if switches.iter().any(|s| s == "--json") {
        println!(
            "{}",
            serde_json::to_string_pretty(&report).map_err(|e| e.to_string())?
        );
    } else {
        println!(
            "imported {name} {version}: {} packages, root {}:{} build={} ({})",
            packages_report.len(),
            root_plan.dir_name,
            root_plan.target_name,
            build_status,
            out_dir.display()
        );
        if !root_plan.warnings.is_empty() {
            println!("warnings: {}", root_plan.warnings.join("; "));
        }
        if !root_plan.blockers.is_empty() {
            println!("blockers: {}", root_plan.blockers.join("; "));
        }
        if !build_diagnostics.is_empty() {
            println!("diagnostics: {}", diagnostic_summary(&build_diagnostics));
        }
    }
    let _ = fs::remove_dir_all(&tmp);
    if strict && do_build && build_status != "accepted" {
        return Err(format!(
            "strict import failed: build status {build_status} for {name} {version}"
        ));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn package_build_uses_rs_root_features_and_deps() {
        let plan = PackagePlan {
            name: "demo".into(),
            version: "1.0.0".into(),
            dir_name: "demo-1.0.0".into(),
            target_name: "demo".into(),
            root_file: Some("src/lib.rs".into()),
            edition: "2021".into(),
            features: vec!["std".into()],
            deps: vec!["//crates/dep-1.0.0:dep".into()],
            warnings: vec![],
            blockers: vec![],
            manifest_dir: PathBuf::from("/tmp/demo"),
        };
        let text = render_package_build(&plan, false);
        assert!(text.contains("root = \"src/lib.rs\""));
        assert!(text.contains("crate_edition = \"2021\""));
        assert!(text.contains("\"std\""));
        assert!(text.contains("const_eval = True"));
        assert!(text.contains("proved = False"));
        assert!(text.contains("//crates/dep-1.0.0:dep"));
        assert!(text.contains("@rattle//library/std"));
    }

    #[test]
    fn normalizes_crate_and_directory_names() {
        assert_eq!(normalize_crate("rounded-div"), "rounded_div");
        assert_eq!(safe_dir("serde_json", "1.0.145"), "serde_json-1.0.145");
    }

    #[test]
    fn escapes_untrusted_starlark_values() {
        let plan = PackagePlan {
            name: "demo".into(),
            version: "1.0.0".into(),
            dir_name: "demo-1.0.0".into(),
            target_name: "demo".into(),
            root_file: Some("src/lib.rs".into()),
            edition: "2021\"; load(\"//evil:evil\")".into(),
            features: vec!["evil\"\nload(\"//evil:evil\")".into()],
            deps: vec!["//crates/dep-1.0.0:dep\nload(\"//evil:evil\")".into()],
            warnings: vec![],
            blockers: vec![],
            manifest_dir: PathBuf::from("/tmp/demo"),
        };
        let text = render_package_build(&plan, false);
        assert!(text.contains(
            "    crate_edition = \"2021\\\"; load(\\\"//evil:evil\\\")\",\n"
        ));
        assert!(text.contains("        \"evil\\\"\\nload(\\\"//evil:evil\\\")\",\n"));
        assert!(text.contains(
            "        \"//crates/dep-1.0.0:dep\\nload(\\\"//evil:evil\\\")\",\n"
        ));
        assert!(!text.contains("2021\"; load("));
        assert!(!text.contains("evil\"\nload("));
    }

    #[test]
    fn validates_library_root_paths() {
        assert_eq!(validate_root_file("src/lib.rs").unwrap(), "src/lib.rs");
        assert!(validate_root_file("../lib.rs").is_err());
        assert!(validate_root_file("src/./lib.rs").is_err());
        assert!(validate_root_file("/etc/passwd").is_err());
        assert!(validate_root_file("src/evil\"lib.rs").is_err());
    }

    #[test]
    fn separates_build_status_from_verification_status() {
        assert_eq!(verification_status(true, "accepted"), "theorem_verified");
        assert_eq!(
            verification_status(false, "accepted"),
            "rattle_build_accepted"
        );
        assert_eq!(verification_status(true, "failed"), "rejected");
        assert_eq!(verification_status(true, "skipped"), "not_run");
        assert_eq!(verification_status(false, "no_rattle"), "not_run");
    }

    #[test]
    fn starlark_string_escapes_quotes_backslashes_and_controls() {
        assert_eq!(
            starlark_string("a\"b\\c\n\r\t"),
            "\"a\\\"b\\\\c\\n\\r\\t\""
        );
        assert_eq!(starlark_string("\u{0001}"), "\"\\x01\"");
    }

    fn package_fixture(
        id: &str,
        name: &str,
        version: &str,
        edition: &str,
        extra_target: Value,
    ) -> Value {
        let dir = format!("/tmp/{id}");
        let mut targets = vec![json!({
            "kind": ["lib"],
            "name": name,
            "src_path": format!("{dir}/src/lib.rs")
        })];
        if !extra_target.is_null() {
            targets.push(extra_target);
        }
        json!({
            "id": id,
            "name": name,
            "version": version,
            "edition": edition,
            "manifest_path": format!("{dir}/Cargo.toml"),
            "targets": targets
        })
    }

    #[test]
    fn plan_walks_normal_dependencies_and_warns_about_build_scripts() {
        let metadata = json!({
            "packages": [
                package_fixture("root", "root", "1.0.0", "2021", Value::Null),
                package_fixture(
                    "dep",
                    "dep",
                    "2.0.0",
                    "2018",
                    json!({"kind": ["custom-build"], "name": "build-script-build", "src_path": "/tmp/dep/build.rs"})
                ),
                package_fixture("dev", "dev", "3.0.0", "2021", Value::Null),
                package_fixture("build", "build", "4.0.0", "2021", Value::Null)
            ],
            "resolve": {
                "nodes": [
                    {
                        "id": "root",
                        "features": ["std"],
                        "deps": [
                            {"name": "dep", "pkg": "dep", "dep_kinds": [{"kind": null, "target": null}]},
                            {"name": "dev", "pkg": "dev", "dep_kinds": [{"kind": "dev", "target": null}]},
                            {"name": "build", "pkg": "build", "dep_kinds": [{"kind": "build", "target": null}]}
                        ]
                    },
                    {"id": "dep", "features": [], "deps": []},
                    {"id": "dev", "features": [], "deps": []},
                    {"id": "build", "features": [], "deps": []}
                ]
            }
        });
        let (plans, blockers) = resolve_plan(&metadata, "root", false);
        assert_eq!(plans.len(), 2);
        assert_eq!(blockers, json!([]));
        let root = plans.iter().find(|p| p.name == "root").unwrap();
        assert!(root.blockers.is_empty());
        assert!(root.warnings.is_empty());
        assert_eq!(root.features, vec!["std"]);
        assert_eq!(root.edition, "2021");
        assert_eq!(root.deps, vec!["//crates/dep-2.0.0:dep"]);
        let dep = plans.iter().find(|p| p.name == "dep").unwrap();
        assert!(dep.blockers.is_empty());
        assert_eq!(dep.warnings, vec!["build.rs is not executed by Rattle"]);
        assert_eq!(dep.edition, "2018");
    }

    #[test]
    fn diagnoses_and_deduplicates_rattle_errors() {
        let log = "\
ERROR: build failed
error: no file was read for this module; if a macro leads to it, see docs/MACROS.md
    --> crates/serde_core-1.0.230/src/crate_root.rs:124:17
note: in the macro call at crates/serde_core-1.0.230/src/lib.rs:106:1
error: nothing named `pretty_assertions` is in scope
   --> crates/hex-0.4.3/src/lib.rs:390:9
error: nothing named `pretty_assertions` is in scope
   --> crates/hex-0.4.3/src/lib.rs:390:9
error: unexpected failure
";
        let diagnostics = diagnose_rattle_log(log);
        assert_eq!(diagnostics.len(), 3);
        assert_eq!(diagnostics[0]["category"], "macro-module");
        assert_eq!(diagnostics[0]["package"], "serde_core-1.0.230");
        assert_eq!(
            diagnostics[0]["file"],
            "crates/serde_core-1.0.230/src/crate_root.rs"
        );
        assert_eq!(diagnostics[0]["line"], 124);
        assert_eq!(diagnostics[1]["category"], "unresolved-name");
        assert_eq!(diagnostics[1]["package"], "hex-0.4.3");
        assert_eq!(diagnostics[2]["category"], "other");
        assert_eq!(
            diagnostic_summary(&diagnostics),
            "macro-module=1, other=1, unresolved-name=1"
        );
    }

    #[test]
    fn classifies_known_rattle_dialect_diagnostics() {
        assert_eq!(
            classify_rattle_error("this has no size, so it has to be behind a reference"),
            "unsized-type"
        );
        assert_eq!(
            classify_rattle_error(
                "delete this override: the trait's method is `final`, as is any provided one"
            ),
            "final-trait-method-override"
        );
        assert_eq!(
            classify_rattle_error("unions aren't supported yet"),
            "union-unsupported"
        );
        assert_eq!(
            classify_rattle_error(
                "a constant can't depend on a generic parameter, except to forward a bound's constant"
            ),
            "generic-const"
        );
        assert_eq!(
            classify_rattle_error("expected `&[u8]`, found `&_`"),
            "unsized-pointer-cast"
        );
        assert_eq!(classify_rattle_error("expected an item"), "syntax-unsupported");
        assert_eq!(
            classify_rattle_error(
                "can't read crates/bitflags/src/tests/all.rt: No such file or directory"
            ),
            "module-file-missing"
        );
        assert_eq!(
            classify_rattle_error("unknown attribute"),
            "unsupported-attribute"
        );
        assert_eq!(
            classify_rattle_error(
                "what an `extern \"C\"` block declares is assumed, so it must be `unsafe`"
            ),
            "unsafe-required"
        );
        assert_eq!(
            classify_rattle_error("expected `usize`, found `{closure}`"),
            "closure-type"
        );
        assert_eq!(
            classify_rattle_error("no macro named `include` is in scope"),
            "unsupported-macro"
        );
        assert_eq!(
            classify_rattle_error("this keyword isn't supported yet"),
            "syntax-unsupported"
        );
        assert_eq!(
            classify_rattle_error("no bound in scope and no impl shows what this type needs"),
            "trait-resolution"
        );
        assert_eq!(classify_rattle_error("expected `>`"), "syntax-unsupported");
        assert_eq!(
            classify_rattle_error("`foo` has goals that proofs/ doesn't answer"),
            "proof-failure"
        );
        assert_eq!(
            classify_rattle_error("this depends on itself, or on an item that has an error"),
            "dependent-error"
        );
        assert_eq!(
            classify_rattle_error("... and the crate's rule lacks `const_eval = True`"),
            "const-eval-required"
        );
        assert_eq!(
            classify_rattle_error("`Vec` has no method `join` in scope"),
            "missing-method"
        );
        assert_eq!(
            classify_rattle_error(
                "no such package 'crates/futures-macro-0.3.34': BUILD file not found"
            ),
            "importer-blocked-dependency"
        );
        assert_eq!(
            classify_rattle_error("no rule proves this statement: this makes or follows a raw pointer"),
            "proof-failure"
        );
        assert_eq!(
            classify_rattle_error("expected `*const _`, found `&[u8]`"),
            "pointer-type-mismatch"
        );
        assert_eq!(
            classify_rattle_error("this impl would let another thread have a field"),
            "auto-trait-unsupported"
        );
        assert_eq!(
            classify_rattle_error("Server terminated abruptly (error code: 14, error message: 'Socket closed')"),
            "toolchain-crash"
        );
    }

    #[test]
    fn validates_existing_output_directories() {
        let base = std::env::temp_dir().join(format!(
            "dp-import-out-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        fs::create_dir_all(base.join("user-files")).unwrap();
        fs::write(base.join("user-files").join("keep.txt"), "keep\n").unwrap();
        assert!(validate_out_dir(&base.join("user-files")).is_err());
        assert!(base.join("user-files").join("keep.txt").is_file());

        let workspace = base.join("workspace");
        fs::create_dir_all(&workspace).unwrap();
        fs::write(
            workspace.join("MODULE.bazel"),
            "module(name = \"dp_import_probe\")\n\nbazel_dep(name = \"rattle\", version = \"0.0.0\")\n",
        )
        .unwrap();
        fs::write(
            workspace.join("import-report.json"),
            "{\"schema\":\"definitely-proved.import.v1\"}\n",
        )
        .unwrap();
        assert!(validate_out_dir(&workspace).is_ok());

        let empty = base.join("empty");
        fs::create_dir_all(&empty).unwrap();
        assert!(validate_out_dir(&empty).is_ok());
        fs::write(base.join("file"), "x").unwrap();
        assert!(validate_out_dir(&base.join("file")).is_err());
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn applies_known_itoa_slice_adaptation() {
        let base = std::env::temp_dir().join(format!(
            "dp-import-adapt-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        let pkg = base.join("itoa");
        fs::create_dir_all(pkg.join("src")).unwrap();
        fs::write(
            pkg.join("src").join("lib.rs"),
            format!("fn f() {{ {ITOA_SLICE_CAST} }}\n"),
        )
        .unwrap();
        let plan = PackagePlan {
            name: "itoa".into(),
            version: "1.0.19".into(),
            dir_name: "itoa-1.0.19".into(),
            target_name: "itoa".into(),
            root_file: Some("src/lib.rs".into()),
            edition: "2021".into(),
            features: vec![],
            deps: vec![],
            warnings: vec![],
            blockers: vec![],
            manifest_dir: pkg.clone(),
        };
        let applied = apply_known_adaptations(&plan, &pkg).unwrap();
        assert_eq!(applied.len(), 1);
        assert_eq!(applied[0]["rule"], "itoa-slice-buffer-cast");
        let updated = fs::read_to_string(pkg.join("src").join("lib.rs")).unwrap();
        assert!(updated.contains(ITOA_SLICE_FIX));
        assert!(!updated.contains(ITOA_SLICE_CAST));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn applies_known_percent_encoding_pointer_adaptation() {
        let base = std::env::temp_dir().join(format!(
            "dp-import-percent-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        let pkg = base.join("percent-encoding");
        fs::create_dir_all(pkg.join("src")).unwrap();
        fs::write(
            pkg.join("src").join("lib.rs"),
            format!("fn f() {{\n{PERCENT_DEBUG_ASSERT}\n}}\n"),
        )
        .unwrap();
        let plan = PackagePlan {
            name: "percent-encoding".into(),
            version: "2.3.2".into(),
            dir_name: "percent-encoding-2.3.2".into(),
            target_name: "percent_encoding".into(),
            root_file: Some("src/lib.rs".into()),
            edition: "2021".into(),
            features: vec!["alloc".into()],
            deps: vec![],
            warnings: vec![],
            blockers: vec![],
            manifest_dir: pkg.clone(),
        };
        let applied = apply_known_adaptations(&plan, &pkg).unwrap();
        assert_eq!(applied.len(), 1);
        assert_eq!(applied[0]["rule"], "percent-encoding-wide-pointer-debug-assert");
        let updated = fs::read_to_string(pkg.join("src").join("lib.rs")).unwrap();
        assert!(updated.contains(PERCENT_DEBUG_ASSERT_FIX));
        assert!(!updated.contains(PERCENT_DEBUG_ASSERT));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn proved_implies_build() {
        assert!(should_build(&["--proved".into()], false, false));
        assert!(should_build(&["--build".into()], false, false));
        assert!(should_build(&[], true, false));
        assert!(should_build(&[], false, true));
        assert!(!should_build(&[], false, false));
    }
}
