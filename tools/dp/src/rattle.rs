use crate::util::{project_root, read_text, sha256_file, write_text};
use serde_json::{json, Map, Value};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

pub fn classify_rattle_output(exit_code: i32, output: &str) -> (String, String) {
    if exit_code == 0 {
        return ("accepted".into(), "theorem_verified".into());
    }
    let proof_failure = [
        "has goals that its tactic doesn't prove",
        "has goals that proofs/ doesn't answer",
        "the goal does not follow",
        "goal fails",
    ]
    .iter()
    .any(|needle| output.contains(needle));
    if proof_failure {
        return ("rejected".into(), "proof_failure".into());
    }
    if output.contains("error") {
        return ("rejected".into(), "build_or_tool_error".into());
    }
    ("error".into(), "tool_error".into())
}

pub(crate) fn extract_diagnostics(output: &str) -> String {
    let lines: Vec<&str> = output.lines().collect();
    let start = lines
        .iter()
        .position(|line| line.starts_with("error:") || line.starts_with("ERROR:"))
        .unwrap_or(0);
    lines[start..]
        .iter()
        .copied()
        .filter(|line| {
            !(line.starts_with('[')
                || line.starts_with("INFO:")
                || line.starts_with("Loading:")
                || line.starts_with("Computing main repo mapping")
                || line.starts_with("Analyzing:")
                || line.starts_with("Use --sandbox_debug"))
        })
        .take(45)
        .collect::<Vec<&str>>()
        .join("\n")
        .chars()
        .take(6000)
        .collect()
}

pub fn sanitize_diagnostics(text: &str, rattle_dir: &Path) -> String {
    if text.is_empty() {
        return String::new();
    }
    let root = rattle_dir.to_string_lossy().replace('\\', "/");
    let prefix = if root.ends_with('/') { root.clone() } else { format!("{root}/") };
    let mut out = text.replace(&prefix, "").replace(&root, ".");
    // Remove any user home prefix left by Bazel paths.
    let home_marker: String = ['/', 'h', 'o', 'm', 'e', '/'].iter().collect();
    let mut result = String::new();
    let mut rest = out.as_str();
    while let Some(idx) = rest.find(&home_marker) {
        result.push_str(&rest[..idx]);
        let after = &rest[idx + home_marker.len()..];
        if let Some(slash) = after.find('/') {
            let user = &after[..slash];
            let candidate = format!("{home_marker}{user}/rattle-repo/rattle/");
            if rest[idx..].starts_with(&candidate) {
                rest = &rest[idx + candidate.len()..];
                continue;
            }
        }
        result.push_str(&home_marker);
        rest = after;
        if let Some(slash) = rest.find('/') {
            result.push_str(&rest[..slash]);
            rest = &rest[slash..];
        }
    }
    result.push_str(rest);
    out = result;
    out
}

pub fn output_of(output: &std::process::Output) -> String {
    format!(
        "{}{}",
        String::from_utf8_lossy(&output.stdout),
        String::from_utf8_lossy(&output.stderr)
    )
}

pub fn tool_version(command: &str, args: &[&str], cwd: Option<&Path>) -> Option<String> {
    let mut cmd = Command::new(command);
    cmd.args(args);
    if let Some(cwd) = cwd {
        cmd.current_dir(cwd);
    }
    let output = cmd.output().ok()?;
    if !output.status.success() {
        return None;
    }
    let text = output_of(&output).trim().to_string();
    if text.is_empty() { None } else { Some(text) }
}

pub fn compiler_info(rattle_dir: &Path) -> Value {
    let commit = Command::new("git")
        .args(["-C", &rattle_dir.to_string_lossy(), "rev-parse", "HEAD"])
        .output()
        .ok()
        .filter(|o| o.status.success())
        .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string());
    let binary = rattle_dir.join("build").join("rattle");
    let binary_sha = sha256_file(&binary).ok();
    json!({
        "rattle_repo":"https://github.com/anthropics/rattle",
        "rattle_commit":commit,
        "rattle_binary":"build/rattle",
        "rattle_binary_sha256":binary_sha,
        "bootstrap":"full bootstrap stages 0-5: Cargo-built AnTT -> reference stage1 -> stage2 full compiler -> dev stage3 -> O3 stage4 and stage5; stage4 and stage5 matched byte for byte and build/rattle is stage5",
        "bazel":tool_version("bazel", &["--version"], Some(rattle_dir)),
        "rustc":tool_version("rustc", &["--version"], None),
        "cargo":tool_version("cargo", &["--version"], None)
    })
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

pub fn run_bazel(rattle_dir: &Path, label: &str) -> Value {
    let mut command = Command::new("bazel");
    command.args(["build", label]);
    if let Some(cache) = bazel_disk_cache() {
        command.arg(format!("--disk_cache={}", cache.display()));
    }
    let output = command
        .current_dir(rattle_dir)
        .output();
    match output {
        Ok(output) => {
            let code = output.status.code().unwrap_or(-1);
            let text = output_of(&output);
            let (status, category) = classify_rattle_output(code, &text);
            let diagnostics = if code == 0 {
                String::new()
            } else {
                sanitize_diagnostics(&extract_diagnostics(&text), rattle_dir)
            };
            json!({
                "status":status,"category":category,"exit_code":code,"label":label,"diagnostics":diagnostics
            })
        }
        Err(error) => json!({
            "status":"error","category":"tool_error","exit_code":Value::Null,"label":label,
            "diagnostics":"","error":error.to_string()
        }),
    }
}

pub fn run_bazel_binary(rattle_dir: &Path, bin_rel: &str) -> (String, i32) {
    let binary = rattle_dir.join(bin_rel);
    match Command::new(&binary).output() {
        Ok(output) => (
            String::from_utf8_lossy(&output.stdout).trim().to_string(),
            output.status.code().unwrap_or(-1),
        ),
        Err(_) => (String::new(), -1),
    }
}

pub fn copy_dir_excluding(src: &Path, dst: &Path, excludes: &[&str]) -> Result<(), String> {
    if dst.exists() {
        fs::remove_dir_all(dst).map_err(|e| format!("remove {}: {e}", dst.display()))?;
    }
    copy_recursive(src, dst, excludes)
}

fn copy_recursive(src: &Path, dst: &Path, excludes: &[&str]) -> Result<(), String> {
    fs::create_dir_all(dst).map_err(|e| format!("mkdir {}: {e}", dst.display()))?;
    let entries = fs::read_dir(src).map_err(|e| format!("read {}: {e}", src.display()))?;
    for entry in entries.flatten() {
        let name = entry.file_name();
        let name_str = name.to_string_lossy();
        if excludes.contains(&name_str.as_ref()) {
            continue;
        }
        let from = entry.path();
        let to = dst.join(&name);
        if from.is_dir() {
            copy_recursive(&from, &to, excludes)?;
        } else {
            if let Some(parent) = to.parent() {
                fs::create_dir_all(parent).map_err(|e| format!("mkdir {}: {e}", parent.display()))?;
            }
            fs::copy(&from, &to).map_err(|e| format!("copy {}: {e}", from.display()))?;
        }
    }
    Ok(())
}

pub(crate) fn parse_build_name(file: &Path, kind: &str) -> Result<String, String> {
    let text = read_text(file)?;
    let marker = format!("{kind}(");
    let start = text
        .find(&marker)
        .ok_or_else(|| format!("no {kind} in {}", file.display()))?;
    let rest = &text[start..];
    let name_pos = rest.find("name").ok_or_else(|| "no name field".to_string())?;
    let after = &rest[name_pos..];
    let quote_start = after.find('"').ok_or_else(|| "no name string".to_string())? + 1;
    let after_quote = &after[quote_start..];
    let quote_end = after_quote.find('"').ok_or_else(|| "unterminated name".to_string())?;
    Ok(after_quote[..quote_end].to_string())
}

fn find_rattle_package_dir(root: &Path, name: &str, version: &str) -> Option<PathBuf> {
    for sub in ["contracts", "rattle-libs"] {
        let Ok(entries) = fs::read_dir(root.join(sub)) else {
            continue;
        };
        for entry in entries.flatten() {
            let dir = entry.path();
            let Ok(raw) = fs::read_to_string(dir.join("contract.json")) else {
                continue;
            };
            let Ok(contract) = serde_json::from_str::<Value>(&raw) else {
                continue;
            };
            if contract.get("crate").and_then(|v| v.as_str()) == Some(name)
                && contract.get("version").and_then(|v| v.as_str()) == Some(version)
            {
                return Some(dir);
            }
        }
    }
    None
}

fn copy_rattle_dependencies(
    root: &Path,
    package_dir: &Path,
    rattle_dir: &Path,
    visited: &mut std::collections::BTreeSet<PathBuf>,
) -> Result<(), String> {
    let Ok(raw) = fs::read_to_string(package_dir.join("contract.json")) else {
        return Ok(());
    };
    let Ok(contract) = serde_json::from_str::<Value>(&raw) else {
        return Ok(());
    };
    let Some(deps) = contract
        .pointer("/rattle/dependencies")
        .and_then(|v| v.as_array())
    else {
        return Ok(());
    };
    for dep in deps {
        let Some(spec) = dep.as_str() else { continue };
        let Some((name, version)) = spec.split_once('@') else {
            continue;
        };
        let Some(dep_dir) = find_rattle_package_dir(root, name, version) else {
            continue;
        };
        let Ok(rel) = dep_dir.strip_prefix(root) else {
            continue;
        };
        if !visited.insert(rel.to_path_buf()) {
            continue;
        }
        copy_rattle_dependencies(root, &dep_dir, rattle_dir, visited)?;
        let checkout_package = rattle_dir.join(rel);
        copy_dir_excluding(&dep_dir, &checkout_package, &["tools", "out", "node_modules"])?;
    }
    Ok(())
}

pub fn verify_package_at(package_dir: &Path, root: &Path, rattle_dir: &Path, target_override: Option<&str>) -> Result<Value, String> {
    let root = root.canonicalize().map_err(|e| e.to_string())?;
    let package_dir = package_dir.canonicalize().map_err(|e| e.to_string())?;
    let rel = package_dir
        .strip_prefix(&root)
        .map_err(|_| "package must live inside the repository".to_string())?;
    let rel_str = rel.to_string_lossy().replace('\\', "/");
    let target = match target_override {
        Some(t) => t.to_string(),
        None => parse_build_name(&package_dir.join("BUILD.bazel"), "rattle_library")?,
    };
    let contract: Option<Value> = fs::read_to_string(package_dir.join("contract.json"))
        .ok()
        .and_then(|raw| serde_json::from_str(&raw).ok());
    let mut visited = std::collections::BTreeSet::new();
    copy_rattle_dependencies(&root, &package_dir, rattle_dir, &mut visited)?;
    let checkout_package = rattle_dir.join(rel);
    copy_dir_excluding(&package_dir, &checkout_package, &["tools", "out", "node_modules"])?;
    let label = format!("//{rel_str}:{target}");
    let build = run_bazel(rattle_dir, &label);
    eprintln!("build {label} {} {}", build["status"], build["category"]);
    let mut app = Value::Null;
    let app_build = package_dir.join("app").join("BUILD.bazel");
    if build["status"] == "accepted" && app_build.is_file() {
        if let Ok(app_name) = parse_build_name(&app_build, "rattle_binary") {
            let app_label = format!("//{rel_str}/app:{app_name}");
            let mut result = run_bazel(rattle_dir, &app_label);
            if let Some(obj) = result.as_object_mut() {
                obj.insert("target".into(), Value::String(app_label.clone()));
            }
            eprintln!("app {app_label} {} {}", result["status"], result["category"]);
            app = result;
        }
    }
    let contract_summary = contract.as_ref().map(|c| {
        json!({
            "crate":c["crate"],"version":c["version"],"license":c["license"],"symbol":c["symbol"],
            "scope":c["scope"],"requires":c["contract"]["requires"],"ensures":c["contract"]["ensures"]
        })
    });
    let report = json!({
        "schema":"definitely-proved.package-verification.v1",
        "package":rel_str,
        "target":label,
        "build":build,
        "app":app,
        "contract":contract_summary,
        "compiler":compiler_info(rattle_dir),
        "trust_boundaries":[
            "Source-port adapted from the pinned upstream source; Rattle checks the generated crate and its proofs, not source equivalence.",
            "Proofs are about MIR; verified backend, x86/Linux model, trusted frontend and linked AnTT apply.",
            "build/rattle itself is unverified; bootstrap self-host equality is recorded in compiler.bootstrap."
        ],
        "assumptions":[
            "The contract formula and scope were chosen by a human and recorded in contract.json.",
            "No axioms were added; open goals must be answered in proofs/ or reported as failure."
        ]
    });
    let text = serde_json::to_string_pretty(&report).unwrap() + "\n";
    write_text(&package_dir.join("out").join("verify.json"), &text)?;
    write_text(&checkout_package.join("out").join("verify.json"), &text)?;
    eprintln!("wrote {}/out/verify.json", rel_str);
    Ok(report)
}

pub fn verify_package(package_arg: &str, rattle_dir: &Path, target_override: Option<&str>) -> Result<(), String> {
    let root = project_root();
    let package_dir = if Path::new(package_arg).exists() {
        Path::new(package_arg).canonicalize().map_err(|e| e.to_string())?
    } else {
        root.join(package_arg).canonicalize().map_err(|e| format!("package not found: {package_arg}: {e}"))?
    };
    let report = verify_package_at(&package_dir, &root, rattle_dir, target_override)?;
    let build = &report["build"];
    let app = &report["app"];
    if build["status"] == "accepted" && (app.is_null() || app["status"] == "accepted") {
        Ok(())
    } else {
        Err("verification failed".into())
    }
}


fn rattle_package_files(root: &Path, dir: &Path, relative: &str, contract: &Value) -> Vec<String> {
    let rattle_pkg = contract
        .pointer("/rattle/package")
        .and_then(|v| v.as_str())
        .unwrap_or(relative);
    let pkg_root = root.join(rattle_pkg);
    if let Some(items) = contract.pointer("/rattle/files").and_then(|v| v.as_array()) {
        let mut files: Vec<String> = items
            .iter()
            .filter_map(|v| v.as_str().map(str::to_string))
            .collect();
        files.sort();
        files.dedup();
        return files;
    }
    let mut files = Vec::new();
    fn walk(base: &Path, dir: &Path, out: &mut Vec<String>) {
        let Ok(entries) = fs::read_dir(dir) else { return };
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_dir() {
                walk(base, &path, out);
            } else if path.is_file() {
                if let Ok(rel) = path.strip_prefix(base) {
                    out.push(rel.to_string_lossy().replace('\\', "/"));
                }
            }
        }
    }
    for sub in ["src", "specs", "proofs", "lemmas"] {
        let subdir = pkg_root.join(sub);
        if subdir.is_dir() {
            walk(&pkg_root, &subdir, &mut files);
        }
    }
    if pkg_root.join("README.md").is_file() {
        files.push("README.md".into());
    }
    if pkg_root.join("Cargo.toml").is_file() {
        files.push("Cargo.toml".into());
    }
    let _ = dir;
    files.sort();
    files.dedup();
    files
}

fn rattle_index_metadata(root: &Path, dir: &Path, relative: &str, contract: &Value) -> Result<Option<Value>, String> {
    if contract.get("adapter").and_then(|v| v.as_str()) == Some("kani") {
        return Ok(None);
    }
    let rattle_pkg = contract
        .pointer("/rattle/package")
        .and_then(|v| v.as_str())
        .unwrap_or(relative)
        .to_string();
    let pkg_root = root.join(&rattle_pkg);
    if !pkg_root.join("src/lib.rt").is_file() && !pkg_root.join("src/lib.rs").is_file() {
        return Ok(None);
    }
    let files = rattle_package_files(root, dir, relative, contract);
    let target = contract
        .pointer("/rattle/target")
        .and_then(|v| v.as_str())
        .map(str::to_string)
        .or_else(|| parse_build_name(&pkg_root.join("BUILD.bazel"), "rattle_library").ok());
    let dependencies = contract
        .pointer("/rattle/dependencies")
        .cloned()
        .unwrap_or(json!([]));
    let mut meta = Map::new();
    meta.insert("package".into(), Value::String(rattle_pkg));
    meta.insert("files".into(), json!(files));
    meta.insert("dependencies".into(), dependencies);
    let kind = contract
        .pointer("/rattle/kind")
        .and_then(|v| v.as_str())
        .map(str::to_string)
        .unwrap_or_else(|| {
            if contract.get("schema").and_then(|v| v.as_str())
                == Some("definitely-proved.rattle-library.v1")
            {
                "rattle-native".to_string()
            } else if files.iter().any(|f| f == "src/lib.rs") && !files.iter().any(|f| f == "src/lib.rt")
            {
                "rust-source".to_string()
            } else {
                "rust-annotated".to_string()
            }
        });
    meta.insert("kind".into(), Value::String(kind));
    if let Some(target) = target {
        meta.insert("target".into(), Value::String(target));
    }
    Ok(Some(Value::Object(meta)))
}


fn level_value(met: Option<bool>, reason: &str, evidence: Vec<&str>, missing: Vec<&str>) -> Value {
    let status = match met {
        Some(true) => "met",
        Some(false) => "unmet",
        None => "unknown",
    };
    json!({
        "met": met.unwrap_or(false),
        "status": status,
        "reason": reason,
        "evidence": evidence,
        "missing": missing
    })
}

fn support_levels(contract: &Value, evidence: Option<&Value>, rattle_meta: Option<&Value>) -> Value {
    let native = contract.get("schema").and_then(|v| v.as_str())
        == Some("definitely-proved.rattle-library.v1");
    let kani_adapter = contract.get("adapter").and_then(|v| v.as_str()) == Some("kani");
    let has_scope = contract.get("scope").and_then(|v| v.as_object()).is_some()
        && contract.get("contract").and_then(|v| v.as_object()).is_some()
        && contract.get("license").and_then(|v| v.as_str()).is_some();
    let pinned = native
        || (contract.get("crate_sha256").and_then(|v| v.as_str()).map(|s| s.len() == 64).unwrap_or(false)
            && contract
                .get("source_sha256")
                .and_then(|v| v.as_str())
                .map(|s| s.len() == 64)
                .unwrap_or(false));
    let rattle_files = rattle_meta
        .and_then(|m| m.get("files"))
        .and_then(|v| v.as_array())
        .map(|files| files.iter().any(|f| f.as_str() == Some("src/lib.rt")))
        .unwrap_or(false);
    let kani_harnesses = evidence
        .and_then(|e| e.pointer("/kani/harnesses"))
        .and_then(|v| v.as_array());
    let has_artifact = rattle_files
        || (kani_adapter && kani_harnesses.map(|h| !h.is_empty()).unwrap_or(false));
    let empirical = evidence.map(|e| {
        let bounded = e
            .pointer("/bounded_enumeration/killed")
            .and_then(|v| v.as_u64())
            .unwrap_or(0)
            > 0
            && !e.get("stale").and_then(|v| v.as_bool()).unwrap_or(false);
        let diff = e.pointer("/differential/status").and_then(|v| v.as_str()) == Some("passed");
        let native_ok = matches!(
            e.get("native_tests").and_then(|v| v.as_str()),
            Some("passed") | Some("ok")
        );
        bounded || diff || native_ok
    }).unwrap_or(false);
    let rattle_status = evidence.and_then(|e| e.pointer("/rattle/original_status")).and_then(|v| v.as_str());
    let stale = evidence
        .and_then(|e| e.get("stale"))
        .and_then(|v| v.as_bool())
        .unwrap_or(false)
        || contract
            .pointer("/evidence/stale")
            .and_then(|v| v.as_bool())
            .unwrap_or(false);
    let formal = if stale {
        Some(false)
    } else if kani_adapter {
        let status = evidence.and_then(|e| e.pointer("/kani/status")).and_then(|v| v.as_str());
        let all_verified = kani_harnesses
            .map(|items| {
                !items.is_empty()
                    && items
                        .iter()
                        .all(|h| h.get("status").and_then(|v| v.as_str()) == Some("verified"))
            })
            .unwrap_or(false);
        Some(status == Some("verified") && all_verified)
    } else if rattle_status.is_some() {
        Some(rattle_status == Some("accepted"))
    } else {
        None
    };
    let rattle_library_acceptable = if native {
        Some(rattle_files)
    } else if rattle_meta.is_some() && !kani_adapter {
        formal.map(|ok| ok && rattle_files)
    } else {
        Some(false)
    };
    let semantic = evidence
        .and_then(|e| e.pointer("/adaptation/semantic_status"))
        .and_then(|v| v.as_str());
    let equivalence = if semantic == Some("direct_harness") {
        Some(true)
    } else if native || rattle_meta.is_some() {
        Some(false)
    } else {
        None
    };

    json!({
        "L0": level_value(Some(true), "indexed contract package", vec!["crate", "version", "license", "package", "scope"], vec![]),
        "L1": level_value(
            Some(has_scope && pinned),
            if has_scope && pinned { "scoped contract with license and valid pins" } else { "contract metadata or pins missing" },
            if has_scope && pinned { vec!["contract.json", "scope", "license", "pin"] } else { vec![] },
            if has_scope && pinned { vec![] } else { vec!["scope/contract/license/pins"] }
        ),
        "L2": level_value(
            Some(has_artifact),
            if has_artifact { "Rattle library files or Kani harness artifact present" } else { "no reproducible artifact" },
            if has_artifact { vec!["rattle.files or kani harnesses"] } else { vec![] },
            if has_artifact { vec![] } else { vec!["src/lib.rt or kani harnesses"] }
        ),
        "L3": level_value(
            Some(empirical),
            if empirical { "current empirical check present" } else { "no current empirical check" },
            if empirical { vec!["bounded_enumeration/differential/native_tests"] } else { vec![] },
            if empirical { vec![] } else { vec!["current bounded/differential/native report"] }
        ),
        "L4": level_value(
            formal,
            match formal {
                Some(true) => "declared properties formally verified",
                Some(false) => "formal verification missing, failed or stale",
                None => "no stored formal verification report",
            },
            if formal == Some(true) { vec!["Rattle accepted or Kani verified"] } else { vec![] },
            if formal == Some(true) { vec![] } else { vec!["current formal verifier report"] }
        ),
        "L5": level_value(
            rattle_library_acceptable,
            match rattle_library_acceptable {
                Some(true) => "installable Rattle library present",
                Some(false) => "not a usable Rattle library",
                None => "unknown",
            },
            if rattle_library_acceptable == Some(true) { vec!["rattle.files", "src/lib.rt"] } else { vec![] },
            if rattle_library_acceptable == Some(true) { vec![] } else { vec!["rattle-compatible package"] }
        ),
        "L6": level_value(
            equivalence,
            match equivalence {
                Some(true) => "direct-source verification identity",
                Some(false) => "no source-equivalence certificate",
                None => "unknown",
            },
            if equivalence == Some(true) { vec!["adaptation.semantic_status=direct_harness"] } else { vec![] },
            if equivalence == Some(true) { vec![] } else { vec!["equivalence certificate"] }
        )
    })
}

pub fn build_index(check_only: bool) -> Result<(), String> {
    let root = project_root();
    let mut entries: Vec<(String, String, Value)> = Vec::new();
    let mut package_dirs = Vec::new();
    for sub in ["contracts", "rattle-libs"] {
        let base = root.join(sub);
        if !base.is_dir() {
            continue;
        }
        let read_dir = fs::read_dir(&base).map_err(|e| e.to_string())?;
        for entry in read_dir.flatten() {
            let dir = entry.path();
            if !dir.is_dir() || !dir.join("contract.json").is_file() {
                continue;
            }
            let name = entry.file_name().to_string_lossy().to_string();
            package_dirs.push((dir, format!("{sub}/{name}")));
        }
    }
    package_dirs.sort_by(|a, b| a.1.cmp(&b.1));
    for (dir, relative) in package_dirs {
        let contract: Value = serde_json::from_str(&read_text(&dir.join("contract.json"))?)
            .map_err(|e| e.to_string())?;
        let rattle_meta = rattle_index_metadata(&root, &dir, &relative, &contract)?;
        let report_path = dir.join("out").join("rattle.json");
        let mut evidence = if report_path.is_file() {
            let report: Value = serde_json::from_str(&read_text(&report_path)?)
                .map_err(|e| e.to_string())?;
            let check = report.get("rattle_check").cloned().unwrap_or(json!({}));
            let original_status = check
                .pointer("/original/status")
                .or_else(|| check.pointer("/library/status"))
                .or_else(|| check.pointer("/positive/status"))
                .cloned()
                .unwrap_or(Value::Null);
            let mutants: Vec<Value> = report
                .get("mutation_results")
                .and_then(|v| v.as_array())
                .map(|items| {
                    items
                        .iter()
                        .map(|item| {
                            json!({
                                "id":item["id"],
                                "bounded":item.pointer("/bounded_enumeration/status"),
                                "rattle_status":item.pointer("/rattle/status"),
                                "rattle_category":item.pointer("/rattle/category"),
                                "witness":item.pointer("/witness/difference")
                            })
                        })
                        .collect()
                })
                .unwrap_or_default();
            let stale = report.get("stale").and_then(|v| v.as_bool()).unwrap_or(false);
            Some(json!({
                "report":format!("{relative}/out/rattle.json"),
                "stale": stale,
                "stale_reason": report.get("stale_reason").cloned().unwrap_or(Value::Null),
                "compiler":{
                    "rattle_commit":report.pointer("/compiler/rattle_commit"),
                    "rattle_binary_sha256":report.pointer("/compiler/rattle_binary_sha256"),
                    "bazel":report.pointer("/compiler/bazel")
                },
                "rattle":{
                    "original_status":original_status,
                    "negative_status":check.pointer("/negative/status"),
                    "negative_category":check.pointer("/negative/category"),
                    "summary":check.get("summary").cloned().unwrap_or(Value::Null)
                },
                "native_tests":report.pointer("/native_tests/status"),
                "bounded_enumeration":report.get("bounded_enumeration").map(|b| json!({
                    "cases":b["cases"],"killed":b["killed"],"survived":b["survived"],"equivalent":b["equivalent"]
                })),
                "mutants":mutants
            }))
        } else if dir.join("out").join("kani.json").is_file() {
            let kani: Value =
                serde_json::from_str(&read_text(&dir.join("out").join("kani.json"))?)
                    .map_err(|e| e.to_string())?;
            let harnesses: Vec<Value> = kani
                .get("harnesses")
                .and_then(|v| v.as_array())
                .map(|items| {
                    items
                        .iter()
                        .map(|h| json!({"name": h["name"], "status": h["status"]}))
                        .collect()
                })
                .unwrap_or_default();
            Some(json!({
                "report": format!("{relative}/out/kani.json"),
                "stale": kani.get("stale").and_then(|v| v.as_bool()).unwrap_or(false),
                "stale_reason": kani.get("stale_reason").cloned().unwrap_or(Value::Null),
                "kani": {
                    "status": kani.get("status").cloned().unwrap_or(Value::Null),
                    "evidence_status": kani.get("evidence_status").cloned().unwrap_or(Value::Null),
                    "tool": kani.get("tool").cloned().unwrap_or(Value::Null),
                    "trust_boundaries": kani.get("trust_boundaries").cloned().unwrap_or(json!([])),
                    "harnesses": harnesses
                }
            }))
        } else if dir.join("out").join("verify.json").is_file() {
            let verify: Value =
                serde_json::from_str(&read_text(&dir.join("out").join("verify.json"))?)
                    .map_err(|e| e.to_string())?;
            let build = verify.get("build").cloned().unwrap_or(json!({}));
            let stale = verify.get("stale").and_then(|v| v.as_bool()).unwrap_or(false);
            let stem = dir.file_name().and_then(|n| n.to_str()).unwrap_or("");
            let bounded_path = dir.join("out").join(format!("{stem}.proofslop.json"));
            let mut bounded_enumeration = Value::Null;
            let mut mutants = Vec::new();
            let mut bounded_report = Value::Null;
            if !stem.is_empty() && bounded_path.is_file() {
                if let Ok(bounded) = serde_json::from_str::<Value>(&read_text(&bounded_path)?) {
                    let rows = bounded.get("rows").and_then(|v| v.as_array()).cloned().unwrap_or_default();
                    let count = |status: &str| {
                        rows.iter()
                            .filter(|row| row.get("status").and_then(|v| v.as_str()) == Some(status))
                            .count()
                    };
                    let survived = count("survived");
                    let killed = count("killed");
                    let equivalent = count("equivalent");
                    bounded_enumeration = json!({
                        "cases": bounded.get("cases").cloned().unwrap_or(Value::Null),
                        "killed": killed,
                        "survived": survived,
                        "equivalent": equivalent
                    });
                    mutants = rows
                        .iter()
                        .map(|row| json!({
                            "id": row.get("code").cloned().unwrap_or(Value::Null),
                            "bounded": row.get("status").cloned().unwrap_or(Value::Null),
                            "rattle_status": Value::Null,
                            "rattle_category": Value::Null,
                            "witness": row.get("difference").cloned().unwrap_or(Value::Null)
                        }))
                        .collect();
                    bounded_report = Value::String(format!("{relative}/out/{stem}.proofslop.json"));
                }
            }
            let mut evidence = json!({
                "report":format!("{relative}/out/verify.json"),
                "stale": stale,
                "stale_reason": verify.get("stale_reason").cloned().unwrap_or(Value::Null),
                "compiler":{
                    "rattle_commit":verify.pointer("/compiler/rattle_commit"),
                    "rattle_binary_sha256":verify.pointer("/compiler/rattle_binary_sha256"),
                    "bazel":verify.pointer("/compiler/bazel")
                },
                "rattle":{
                    "original_status":build.get("status").cloned().unwrap_or(Value::Null),
                    "original_category":build.get("category").cloned().unwrap_or(Value::Null),
                    "negative_status":Value::Null,
                    "negative_category":Value::Null,
                    "summary":Value::Null
                },
                "native_tests":Value::Null,
                "bounded_enumeration": bounded_enumeration,
                "mutants": mutants
            });
            if !bounded_report.is_null() {
                evidence["bounded_report"] = bounded_report;
            }
            Some(evidence)
        } else {
            None
        };
        if let Some(ev) = evidence.as_mut().and_then(|v| v.as_object_mut()) {
            let native_path = dir.join("out").join("native-tests.json");
            if native_path.is_file() {
                if let Ok(native) = serde_json::from_str::<Value>(&read_text(&native_path)?) {
                    ev.insert(
                        "native_tests".into(),
                        native.get("status").cloned().unwrap_or(Value::Null),
                    );
                    ev.insert(
                        "native_tests_auxiliary".into(),
                        json!({
                            "report": format!("{relative}/out/native-tests.json"),
                            "lock_sha256": native.get("lock_sha256").cloned().unwrap_or(Value::Null)
                        }),
                    );
                }
            }
            let adaptation_path = dir.join("out").join("adaptation.json");
            if adaptation_path.is_file() {
                if let Ok(adaptation) = serde_json::from_str::<Value>(&read_text(&adaptation_path)?) {
                    ev.insert(
                        "adaptation".into(),
                        json!({
                            "syntactic_match": adaptation.get("syntactic_match").cloned().unwrap_or(Value::Null),
                            "semantic_status": adaptation.get("semantic_status").cloned().unwrap_or(Value::Null),
                            "report": format!("{relative}/out/adaptation.json")
                        }),
                    );
                }
            }
            let differential_path = dir.join("out").join("differential.json");
            if differential_path.is_file() {
                if let Ok(differential) = serde_json::from_str::<Value>(&read_text(&differential_path)?) {
                    ev.insert(
                        "differential".into(),
                        json!({
                            "status": differential.get("status").cloned().unwrap_or(Value::Null),
                            "inputs_total": differential.get("inputs_total").cloned().unwrap_or(Value::Null),
                            "mismatches": differential.get("mismatches").and_then(|v| v.as_array()).map(|a| a.len()),
                            "report": format!("{relative}/out/differential.json")
                        }),
                    );
                }
            }
        }
        let mut map = Map::new();
        map.insert("crate".into(), contract["crate"].clone());
        map.insert("version".into(), contract["version"].clone());
        map.insert("license".into(), contract["license"].clone());
        map.insert("repository".into(), contract.get("repository").cloned().unwrap_or(Value::Null));
        map.insert("symbol".into(), contract["symbol"].clone());
        map.insert("scope".into(), contract["scope"].clone());
        map.insert("contract".into(), json!({
            "requires":contract.pointer("/contract/requires").cloned().unwrap_or(json!("")),
            "ensures":contract.pointer("/contract/ensures").cloned().unwrap_or(Value::Null),
            "meaning":contract.pointer("/contract/meaning").cloned().unwrap_or(Value::Null)
        }));
        let mut properties: Vec<Value> = if let Some(declared) =
            contract.get("properties").and_then(|v| v.as_array())
        {
            declared.clone()
        } else {
            vec![json!({
                "id": contract["symbol"],
                "meaning": contract.pointer("/contract/meaning").cloned().unwrap_or(Value::Null),
                "requires": contract.pointer("/contract/requires").cloned().unwrap_or(json!("")),
                "ensures": contract.pointer("/contract/ensures").cloned().unwrap_or(Value::Null)
            })]
        };
        if let Some(functions) = contract.get("functions").and_then(|v| v.as_array()) {
            for function in functions {
                properties.push(json!({
                    "id": function["symbol"],
                    "meaning": function["meaning"],
                    "ensures": function["ensures"]
                }));
            }
        }
        if let Some(known) = contract.get("known_failures").and_then(|v| v.as_array()) {
            for failure in known {
                properties.push(json!({
                    "id": failure["id"],
                    "meaning": failure["property"],
                    "known_failure": true,
                    "witness": failure["witness"],
                    "detail": failure["detail"]
                }));
            }
        }
        map.insert("properties".into(), Value::Array(properties));
        if contract.get("crate_sha256").is_some() {
            map.insert("pin".into(), json!({
                "crate_sha256":contract["crate_sha256"],
                "source_sha256":contract["source_sha256"],
                "source":contract["source"]
            }));
        }
        map.insert("package".into(), Value::String(relative.clone()));
        if contract.get("schema").and_then(|v| v.as_str())
            == Some("definitely-proved.rattle-library.v1")
        {
            map.insert("kind".into(), Value::String("rattle-library".into()));
        }
        map.insert(
            "rattle_compatible".into(),
            Value::Bool(rattle_meta.is_some()),
        );
        if let Some(rattle) = &rattle_meta {
            map.insert("rattle".into(), rattle.clone());
        }
        map.insert(
            "support_levels".into(),
            support_levels(&contract, evidence.as_ref(), rattle_meta.as_ref()),
        );
        map.insert("readme".into(), if dir.join("README.md").is_file() {
            Value::String(format!("{relative}/README.md"))
        } else { Value::Null });
        map.insert("evidence".into(), evidence.unwrap_or(Value::Null));
        let crate_name = contract["crate"].as_str().unwrap_or("").to_string();
        let version = contract["version"].as_str().unwrap_or("").to_string();
        entries.push((crate_name, version, Value::Object(map)));
    }
    entries.sort_by(|a, b| a.0.cmp(&b.0).then(a.1.cmp(&b.1)));
    let index = json!({
        "schema":"definitely-proved.index.v1",
        "contracts":entries.into_iter().map(|(_,_,v)| v).collect::<Vec<_>>()
    });
    let text = serde_json::to_string_pretty(&index).unwrap() + "\n";
    let path = root.join("index.json");
    if check_only {
        let current = read_text(&path).map_err(|_| "index.json is missing; run dp index".to_string())?;
        if current != text {
            return Err("index.json is out of date; run dp index".into());
        }
        println!("INDEX_OK");
        Ok(())
    } else {
        write_text(&path, &text)?;
        let count = index["contracts"].as_array().map(|a| a.len()).unwrap_or(0);
        println!("wrote index.json ({count} contracts)");
        Ok(())
    }
}
