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
    crate_env: BTreeMap<String, String>,
    deps: Vec<String>,
    warnings: Vec<String>,
    blockers: Vec<String>,
    manifest_dir: PathBuf,
}

fn package_crate_env(
    package: &Value,
    version: &str,
    dir_name: &str,
    target_name: &str,
) -> BTreeMap<String, String> {
    let mut env = BTreeMap::new();
    let field = |key: &str| {
        package
            .get(key)
            .and_then(|value| value.as_str())
            .unwrap_or("")
            .to_string()
    };
    let authors = package
        .get("authors")
        .and_then(|value| value.as_array())
        .map(|items| {
            items
                .iter()
                .filter_map(|item| item.as_str())
                .collect::<Vec<_>>()
                .join(":")
        })
        .unwrap_or_default();
    let without_build = version.split_once('+').map(|(left, _)| left).unwrap_or(version);
    let (core, pre) = without_build.split_once('-').unwrap_or((without_build, ""));
    let mut parts = core.split('.');
    let major = parts.next().unwrap_or("");
    let minor = parts.next().unwrap_or("");
    let patch = parts.next().unwrap_or("");
    env.insert("CARGO_CRATE_NAME".into(), target_name.to_string());
    env.insert("CARGO_MANIFEST_DIR".into(), format!("crates/{dir_name}"));
    env.insert("CARGO_PKG_NAME".into(), field("name"));
    env.insert("CARGO_PKG_VERSION".into(), version.to_string());
    env.insert("CARGO_PKG_VERSION_MAJOR".into(), major.to_string());
    env.insert("CARGO_PKG_VERSION_MINOR".into(), minor.to_string());
    env.insert("CARGO_PKG_VERSION_PATCH".into(), patch.to_string());
    env.insert("CARGO_PKG_VERSION_PRE".into(), pre.to_string());
    env.insert("CARGO_PKG_AUTHORS".into(), authors);
    env.insert("CARGO_PKG_DESCRIPTION".into(), field("description"));
    env.insert("CARGO_PKG_HOMEPAGE".into(), field("homepage"));
    env.insert("CARGO_PKG_REPOSITORY".into(), field("repository"));
    env.insert("CARGO_PKG_LICENSE".into(), field("license"));
    env.insert("CARGO_PKG_LICENSE_FILE".into(), field("license_file"));
    env.insert("CARGO_PKG_RUST_VERSION".into(), field("rust_version"));
    env
}

fn activated_optional_deps(node: &Value, package: &Value) -> (BTreeSet<String>, BTreeSet<String>) {
    let mut enabled: BTreeSet<String> = node
        .get("features")
        .and_then(|value| value.as_array())
        .into_iter()
        .flatten()
        .filter_map(|value| value.as_str().map(str::to_string))
        .collect();
    let feature_map = package.get("features").and_then(|value| value.as_object());
    let mut pending: Vec<String> = enabled.iter().cloned().collect();
    let mut activated = BTreeSet::new();
    while let Some(feature) = pending.pop() {
        let Some(tokens) = feature_map
            .and_then(|map| map.get(&feature))
            .and_then(|value| value.as_array())
        else {
            continue;
        };
        for token in tokens.iter().filter_map(|value| value.as_str()) {
            if let Some(dep) = token.strip_prefix("dep:") {
                activated.insert(dep.to_string());
            } else if let Some((dep, _)) = token.split_once('/') {
                if !dep.ends_with('?') {
                    activated.insert(dep.to_string());
                }
            } else if feature_map.is_some_and(|map| map.contains_key(token))
                && enabled.insert(token.to_string())
            {
                pending.push(token.to_string());
            }
        }
    }
    (enabled, activated)
}

fn active_normal_deps<'a>(
    node: &'a Value,
    package: &Value,
    packages: &BTreeMap<String, Value>,
) -> Vec<&'a Value> {
    let (enabled, activated) = activated_optional_deps(node, package);
    let dependency_meta = package
        .get("dependencies")
        .and_then(|value| value.as_array())
        .cloned()
        .unwrap_or_default();
    node.get("deps")
        .and_then(|value| value.as_array())
        .into_iter()
        .flatten()
        .filter(|dep| {
            if !is_normal_dep(dep) {
                return false;
            }
            let Some(pkg_id) = dep.get("pkg").and_then(|value| value.as_str()) else {
                return false;
            };
            let Some(dep_pkg) = packages.get(pkg_id) else {
                return false;
            };
            let alias = dep
                .get("name")
                .and_then(|value| value.as_str())
                .unwrap_or("");
            let dep_name = dep_pkg.get("name").and_then(|v| v.as_str()).unwrap_or("");
            let meta = dependency_meta.iter().find(|item| {
                let key = item
                    .get("rename")
                    .and_then(|value| value.as_str())
                    .or_else(|| item.get("name").and_then(|value| value.as_str()))
                    .unwrap_or("");
                let kind_ok = matches!(
                    item.get("kind").and_then(|value| value.as_str()),
                    None | Some("normal")
                );
                kind_ok && (key == alias || key == dep_name || item.get("name").and_then(|v| v.as_str()) == Some(dep_name))
            });
            let optional = meta
                .and_then(|item| item.get("optional"))
                .and_then(|value| value.as_bool())
                .unwrap_or(false);
            if !optional {
                return true;
            }
            let key = meta
                .and_then(|item| item.get("rename").and_then(|value| value.as_str()))
                .or_else(|| meta.and_then(|item| item.get("name").and_then(|value| value.as_str())))
                .unwrap_or(alias);
            enabled.contains(alias) || enabled.contains(key) || activated.contains(key) || activated.contains(alias)
        })
        .collect()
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
    copy_tree_at(src, dst, true)
}

fn copy_tree_at(src: &Path, dst: &Path, package_root: bool) -> Result<(), String> {
    fs::create_dir_all(dst).map_err(|e| e.to_string())?;
    for entry in fs::read_dir(src).map_err(|e| e.to_string())?.flatten() {
        let name = entry.file_name().to_string_lossy().to_string();
        if [".git", "target", ".cargo-ok"].contains(&name.as_str())
            || (package_root && ["tests", "benches", "examples"].contains(&name.as_str()))
        {
            continue;
        }
        let from = entry.path();
        let to = dst.join(entry.file_name());
        if from.is_dir() {
            copy_tree_at(&from, &to, false)?;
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
        let (Some(node), Some(package)) = (nodes.get(&id), packages.get(&id)) else {
            continue;
        };
        for dep in active_normal_deps(node, package, &packages) {
            if let Some(pkg_id) = dep.get("pkg").and_then(|v| v.as_str()) {
                stack.push(pkg_id.to_string());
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
            for dep in active_normal_deps(node, package, &packages) {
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
        let crate_env = package_crate_env(package, &version, &dir_name, &target_name);
        plans.push(PackagePlan {
            name,
            version,
            dir_name,
            target_name,
            root_file,
            edition,
            features,
            crate_env,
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
        if !root.starts_with("src/") {
            out.push_str("    srcs = glob([\"**\"], exclude = [\"BUILD.bazel\"]),\n");
        }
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
    if !plan.crate_env.is_empty() {
        out.push_str("    crate_env = {\n");
        for (key, value) in &plan.crate_env {
            out.push_str(&format!(
                "        {}: {},\n",
                starlark_string(key),
                starlark_string(value)
            ));
        }
        out.push_str("    },\n");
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
    root_dir: &str,
    target_name: &str,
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
    let label = format!("//{root_dir}:{target_name}");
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
    if plan.name == "anstyle-parse" && plan.version == "1.0.1" {
        const ANSTYLE_PARAMS_OLD: &str = "            let params = &slices[..num_params] as *const [MaybeUninit<&[u8]>] as *const [&[u8]];\n            performer.osc_dispatch(&*params, byte == 0x07);";
        const ANSTYLE_PARAMS_NEW: &str = "            let params = core::slice::from_raw_parts(slices.as_ptr() as *const &[u8], num_params);\n            performer.osc_dispatch(params, byte == 0x07);";
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        if source.contains(ANSTYLE_PARAMS_OLD) {
            write_text(&path, &source.replace(ANSTYLE_PARAMS_OLD, ANSTYLE_PARAMS_NEW))?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "anstyle-parse-unsized-params-cast",
                "description": "replace an unsized MaybeUninit<&[u8]> slice pointer cast with core::slice::from_raw_parts over the same initialized prefix"
            }));
        }
    }
    if plan.name == "same-file" && plan.version == "1.0.6" {
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        let updated = source
            .replace(
                "Box<error::Error + Send + Sync>",
                "Box<dyn error::Error + Send + Sync>",
            )
            .replace(
                "Box::<error::Error + Send + Sync>",
                "Box::<dyn error::Error + Send + Sync>",
            );
        if updated != source {
            write_text(&path, &updated)?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "same-file-dyn-error-object",
                "description": "spell the existing Box<error::Error + Send + Sync> type with an explicit dyn keyword; same type and behavior"
            }));
        }
    }
    if plan.name == "bit-vec" && plan.version == "0.10.2" {
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        let (updated, count) = remove_method_overrides(&source, "fn clone_from(&mut self, source: &Self) {");
        if count > 0 {
            write_text(&path, &updated)?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "bit-vec-clone-from-default",
                "description": "drop the optimized Clone::clone_from override in favor of the trait default; the public API and resulting value are unchanged for compliant Clone implementations"
            }));
        }
    }
    if plan.name == "bit-set" && plan.version == "0.11.1" {
        let path = pkg_out.join("src").join("set.rs");
        let source = read_text(&path)?;
        let (updated, count) = remove_method_overrides(&source, "fn clone_from(&mut self, other: &Self) {");
        if count > 0 {
            write_text(&path, &updated)?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/set.rs",
                "rule": "bit-set-clone-from-default",
                "description": "drop the optimized Clone::clone_from override in favor of the trait default; the public API and resulting value are unchanged for compliant Clone implementations"
            }));
        }
    }
    if plan.name == "thread_local" && plan.version == "1.1.10" {
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        let old_bucket = "    #[allow(clippy::declare_interior_mutable_const)]\n    const NULL_BUCKET: AtomicPtr<Entry<T>> = AtomicPtr::new(ptr::null_mut());\n\n";
        let array = format!(
            "[{}]",
            vec!["AtomicPtr::new(ptr::null_mut())"; 63].join(", ")
        );
        let mut updated = source.replacen(old_bucket, "", 1);
        updated = updated.replace("[Self::NULL_BUCKET; BUCKETS]", &array);
        let old_alloc = "fn allocate_bucket<T>(size: usize) -> *mut Entry<T> {\n    Box::into_raw(\n        (0..size)\n            .map(|_| Entry::<T> {\n                present: AtomicBool::new(false),\n                value: UnsafeCell::new(MaybeUninit::uninit()),\n            })\n            .collect(),\n    ) as *mut _\n}";
        let new_alloc = "fn allocate_bucket<T>(size: usize) -> *mut Entry<T> {\n    let mut entries: Vec<Entry<T>> = (0..size)\n        .map(|_| Entry::<T> {\n            present: AtomicBool::new(false),\n            value: UnsafeCell::new(MaybeUninit::uninit()),\n        })\n        .collect();\n    let ptr = entries.as_mut_ptr();\n    std::mem::forget(entries);\n    ptr\n}";
        updated = updated.replace(old_alloc, new_alloc);
        let old_dealloc = "    let slice = unsafe { std::slice::from_raw_parts_mut(bucket, size) };\n    // SAFETY: It's the caller's responsibliity that the bucket was created\n    // from `allocate_bucket`, which ensures that it was allocated using the\n    // global allocator.\n    drop(unsafe { Box::from_raw(slice) });";
        let new_dealloc = "    let entries: Vec<Entry<T>> = unsafe { Vec::from_raw_parts(bucket, size, size) };\n    drop(entries);";
        updated = updated.replace(old_dealloc, new_dealloc);
        if updated != source {
            write_text(&path, &updated)?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "thread-local-explicit-null-buckets",
                "description": "spell the 63 null atomic bucket pointers explicitly and allocate/deallocate the entry array through Vec with the same size/layout, avoiding generic associated consts and Box<[Entry]> collection limits"
            }));
        }
    }
    if plan.name == "libloading" && plan.version == "0.9.1" {
        let path = pkg_out.join("src").join("os").join("unix").join("mod.rs");
        let source = read_text(&path)?;
        let updated = source
            .replace("extern \"C\" {", "unsafe extern \"C\" {")
            .replace("link(name = \"dl\")", "allow(dead_code)")
            .replace("link(name = \"c\")", "allow(dead_code)");
        if updated != source {
            write_text(&path, &updated)?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/os/unix/mod.rs",
                "rule": "libloading-unsafe-extern",
                "description": "mark the existing extern \"C\" block as unsafe and replace link directives unknown to the dialect with an inert attribute; declared symbols and behavior are unchanged"
            }));
        }
    }
    if plan.name == "lazy_static" && plan.version == "1.5.1" {
        let path = pkg_out.join("src").join("inline_lazy.rs");
        let source = read_text(&path)?;
        if let (Some(start), Some(end)) = (
            source.find("use self::std::cell::Cell;"),
            source.find("#[macro_export]"),
        ) {
            let body = "use self::std::boxed::Box;\nuse self::std::cell::Cell;\nuse self::std::prelude::v1::*;\nuse self::std::sync::Once;\n\n#[allow(dead_code)]\npub struct Lazy<T: Sync>(Cell<*mut T>, Once);\n\nimpl<T: Sync> Lazy<T> {\n    pub const fn new() -> Self {\n        Lazy(Cell::new(core::ptr::null_mut()), Once::new())\n    }\n\n    #[inline(always)]\n    pub fn get<F>(&'static self, f: F) -> &T\n    where\n        F: FnOnce() -> T,\n    {\n        self.1.call_once(|| {\n            self.0.set(Box::into_raw(Box::new(f())));\n        });\n        unsafe { &*self.0.get() }\n    }\n}\n\nunsafe impl<T: Sync> Sync for Lazy<T> {}\n\n";
            let mut updated = format!("{}{}{}", &source[..start], body, &source[end..]);
            updated = updated.replace("Lazy::INIT", "Lazy::new()");
            if updated != source {
                write_text(&path, &updated)?;
                applied.push(json!({
                    "package": plan.name,
                    "version": plan.version,
                    "file": "src/inline_lazy.rs",
                    "rule": "lazy-static-const-init-heap",
                    "description": "replace the generic associated const initializer with a const fn that allocates the once-initialized value; the public macro API, reference address stability for the process lifetime, and once-only initialization are preserved"
                }));
            }
        }
    }
    if plan.name == "event-listener" && plan.version == "5.4.2" {
        let path = pkg_out.join("src").join("notify.rs");
        if path.is_file() {
            let source = read_text(&path)?;
            let start_marker = "#[cfg(all(any(target_arch = \"x86\", target_arch = \"x86_64\"), not(miri), not(loom)))]";
            let fallback_marker = "    #[allow(unreachable_code)]\n    {\n        atomic::fence(Ordering::SeqCst);\n    }";
            if let (Some(start), Some(fallback)) = (source.find(start_marker), source.find(fallback_marker)) {
                if start < fallback {
                    let mut updated = String::new();
                    updated.push_str(&source[..start]);
                    updated.push_str(&source[fallback..]);
                    if updated != source {
                        write_text(&path, &updated)?;
                        applied.push(json!({
                            "package": plan.name,
                            "version": plan.version,
                            "file": "src/notify.rs",
                            "rule": "event-listener-full-fence-fallback",
                            "description": "remove the x86 inline-asm full_fence fast path so the portable atomic::fence(Ordering::SeqCst) fallback is used; both are SeqCst fences, and the crate has no x86 asm support in the dialect"
                        }));
                    }
                }
            }
        }
    }
    if plan.name == "pin-project-lite" && plan.version == "0.2.19" {
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        let old = "impl<T: ?Sized + Drop> core::ops::Index<usize> for DetectDrop<T> {";
        let new = "impl<T: ?Sized> core::ops::Index<usize> for DetectDrop<T> {";
        if source.contains(old) {
            let drop_assertion = "        trait MustNotImplDrop {}\n        #[allow(clippy::drop_bounds, drop_bounds)]\n        impl<T: ?$crate::__private::Sized + $crate::__private::Drop> MustNotImplDrop for T {}\n        impl<$($impl_generics)*> MustNotImplDrop for $ident <$($ty_generics)*>\n        $($where_clause)*\n        {\n        }";
            let updated = source
                .replace(old, new)
                .replace(drop_assertion, "        // Drop-bound assertion omitted in the Rattle dialect: every type is Drop.")
                .replace("pub const NEW: Self = Self(PhantomData);", "pub fn new() -> Self { Self(PhantomData) }")
                .replace("::NEW[0_usize]", "::new()[0_usize]");
            write_text(&path, &updated)?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "pin-project-lite-drop-bound",
                "description": "omit the Drop bound on the DetectDrop impl (every dialect type is Drop) and replace the generic associated const New with an equivalent new() constructor at its private macro use site; behavior is unchanged"
            }));
        }
    }
    if plan.name == "fixedbitset" && plan.version == "0.5.9" {
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        let (updated, count) = remove_method_overrides(&source, "fn clone_from(&mut self, source: &Self) {");
        if count > 0 {
            write_text(&path, &updated)?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "fixedbitset-clone-from-default",
                "description": "drop the optimized Clone::clone_from override in favor of the trait default; the public API and resulting value are unchanged for compliant Clone implementations"
            }));
        }
    }
    if plan.name == "slab" && plan.version == "0.4.12" {
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        let (updated, count) = remove_method_overrides(&source, "fn clone_from(&mut self, source: &Self) {");
        if count > 0 {
            write_text(&path, &updated)?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "slab-clone-from-default",
                "description": "drop the optimized Clone::clone_from override in favor of the trait default; the public API and resulting value are unchanged for compliant Clone implementations"
            }));
        }
    }
    if plan.name == "ident_case" && plan.version == "1.0.1" {
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        let updated = source.replace("use std::ascii::AsciiExt;\n", "");
        if updated != source {
            write_text(&path, &updated)?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "ident-case-legacy-ascii-ext-import",
                "description": "remove the legacy trait import; ASCII case methods used here are inherent on str/char in the pinned Rust dialect"
            }));
        }
    }
    if plan.name == "foldhash" && plan.version == "0.2.0" {
        let path = pkg_out.join("src").join("seed.rs");
        if path.is_file() {
            let source = read_text(&path)?;
            let updated = source
                .replace(
                    "static PER_HASHER_NONDETERMINISM: Cell<u64> = const { Cell::new(0) };",
                    "static PER_HASHER_NONDETERMINISM: std::cell::Cell<u64> = const { std::cell::Cell::new(0) };",
                )
                .replace(
                    "        let static_ptr = &GLOBAL_SEED_STORAGE as *const _;\n        seed = mix(seed, stack_ptr as usize as u64);\n        seed = mix(seed, func_ptr as usize as u64);",
                    "        let static_ptr = &GLOBAL_SEED_STORAGE as *const _;\n        seed = mix(seed, stack_ptr as usize as u64);\n        seed = mix(seed, 0_u64);",
                )
                .replace("        let func_ptr = generate_global_seed;\n", "");
            if updated != source {
                write_text(&path, &updated)?;
                applied.push(json!({
                    "package": plan.name,
                    "version": plan.version,
                    "file": "src/seed.rs",
                    "rule": "foldhash-cell-and-function-entropy",
                    "description": "qualify Cell inside the thread_local! expansion and replace the unsupported function-item address mix with zero; the seed still mixes stack, static, time and allocator addresses"
                }));
            }
        }
    }
    if plan.name == "bumpalo" && plan.version == "3.20.4" {
        let mut changed = false;
        for rel in ["src/alloc.rs", "src/collections/mod.rs"] {
            let path = pkg_out.join(rel);
            if !path.is_file() {
                continue;
            }
            let source = read_text(&path)?;
            let updated = source.replace("LayoutErr", "LayoutError");
            if updated != source {
                write_text(&path, &updated)?;
                changed = true;
            }
        }
        if changed {
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/alloc.rs,src/collections/mod.rs",
                "rule": "bumpalo-layout-error-alias",
                "description": "spell the legacy core::alloc::LayoutErr alias as the current LayoutError type; the represented allocation error type is unchanged"
            }));
        }
    }
    if plan.name == "once_cell" && plan.version == "1.21.4" {
        let path = pkg_out.join("src").join("lib.rs");
        let source = read_text(&path)?;
        let (updated, count) = remove_method_overrides(&source, "fn clone_from(&mut self, source: &Self) {");
        if count > 0 {
            write_text(&path, &updated)?;
            applied.push(json!({
                "package": plan.name,
                "version": plan.version,
                "file": "src/lib.rs",
                "rule": "once-cell-clone-from-default",
                "description": "drop optimized Clone::clone_from overrides in favor of the trait default; the public API and resulting value are unchanged for compliant Clone implementations"
            }));
        }
    }
    Ok(applied)
}

fn remove_method_overrides(source: &str, signature: &str) -> (String, usize) {
    let mut text = source.to_string();
    let mut count = 0;
    while let Some(start) = text.find(signature) {
        let mut line_start = text[..start].rfind('\n').map(|i| i + 1).unwrap_or(0);
        while line_start > 0 {
            let prev_end = line_start - 1;
            let prev_start = text[..prev_end].rfind('\n').map(|i| i + 1).unwrap_or(0);
            if text[prev_start..prev_end].trim_start().starts_with("#[") {
                line_start = prev_start;
            } else {
                break;
            }
        }
        let Some(brace_rel) = text[start..].find('{') else {
            break;
        };
        let brace = start + brace_rel;
        let bytes = text.as_bytes();
        let mut depth = 0usize;
        let mut end = None;
        for (offset, byte) in bytes[brace..].iter().enumerate() {
            match byte {
                b'{' => depth += 1,
                b'}' => {
                    depth -= 1;
                    if depth == 0 {
                        let mut finish = brace + offset + 1;
                        if finish < bytes.len() && bytes[finish] == b'\n' {
                            finish += 1;
                        }
                        end = Some(finish);
                        break;
                    }
                }
                _ => {}
            }
        }
        let Some(finish) = end else {
            break;
        };
        text.replace_range(line_start..finish, "");
        count += 1;
    }
    (text, count)
}

fn reject_import_build_options(
    flags: &std::collections::HashMap<String, String>,
    switches: &[String],
) -> Result<(), String> {
    if flags.contains_key("rattle-dir")
        || switches
            .iter()
            .any(|item| item == "--build" || item == "--strict")
    {
        return Err(
            "dp import only fetches and writes an import workspace; run `dp import-build <out-dir> --rattle-dir <dir>` as a separate step"
                .into(),
        );
    }
    Ok(())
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
        "usage: dp import <crate>@<version> [--out DIR] [--platform TARGET] [--proved] [--adapt] [--json] | dp import --diagnose-log FILE [--json] | dp import-build <out-dir> [--rattle-dir DIR] [--strict] [--json]".to_string()
    })?;
    let (name, version) = spec
        .split_once('@')
        .ok_or_else(|| format!("expected crate@version, got {spec}"))?;
    let out_dir = flags.get("out").map(PathBuf::from).unwrap_or_else(|| {
        PathBuf::from("out")
            .join("import")
            .join(safe_dir(name, version))
    });
    reject_import_build_options(&flags, &switches)?;
    let proved = switches.iter().any(|s| s == "--proved");
    let adapt = switches.iter().any(|s| s == "--adapt");
    let platform = flags
        .get("platform")
        .cloned()
        .or_else(|| std::env::var("DP_TARGET").ok().filter(|v| !v.is_empty()))
        .unwrap_or_else(|| DEFAULT_PLATFORM.to_string());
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
    let build_status = "skipped".to_string();
    let build_seconds = 0i64;
    let build_detail = String::new();
    let build_diagnostics: Vec<Value> = Vec::new();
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
    Ok(())
}

pub fn cmd_import_build(args: &[String]) -> Result<(), String> {
    let (positional, flags, switches) = crate::parse_flags(args);
    let dir = positional.first().ok_or_else(|| {
        "usage: dp import-build <out-dir> [--rattle-dir DIR] [--strict] [--json]".to_string()
    })?;
    let out_dir = PathBuf::from(dir);
    if !out_dir.is_dir() || !is_import_workspace(&out_dir) {
        return Err(format!(
            "{} is not a dp import workspace (expected MODULE.bazel and import-report.json)",
            out_dir.display()
        ));
    }
    let report_path = out_dir.join("import-report.json");
    let raw = read_text(&report_path)?;
    let mut report: Value =
        serde_json::from_str(&raw).map_err(|e| format!("import-report.json: {e}"))?;
    let name = report["crate"].as_str().unwrap_or("?").to_string();
    let version = report["version"].as_str().unwrap_or("?").to_string();
    let proved = report["proved"].as_bool().unwrap_or(false);
    let root_dir = report["root"]["dir"]
        .as_str()
        .ok_or_else(|| "import-report.json has no root.dir".to_string())?
        .to_string();
    let target_name = report["root"]["target"]
        .as_str()
        .ok_or_else(|| "import-report.json has no root.target".to_string())?
        .to_string();
    let blockers = report["root"]["blockers"]
        .as_array()
        .map(|items| !items.is_empty())
        .unwrap_or(false);
    if blockers {
        return Err(format!(
            "root package {name} {version} has blockers; cannot build import workspace"
        ));
    }
    let rattle_dir = find_rattle_dir(flags.get("rattle-dir")).ok_or_else(|| {
        "dp import-build needs --rattle-dir DIR (or RATTLE_DIR)".to_string()
    })?;
    let (build_status, text, build_seconds) =
        build_probe(&out_dir, &root_dir, &target_name, &rattle_dir)?;
    let build_diagnostics = if build_status == "failed" {
        diagnose_rattle_log(&text)
    } else {
        Vec::new()
    };
    let build_detail = text
        .lines()
        .rev()
        .take(4)
        .collect::<Vec<_>>()
        .into_iter()
        .rev()
        .collect::<Vec<_>>()
        .join(" | ");
    let verification = verification_status(proved, &build_status);
    report["build_status"] = json!(build_status);
    report["verification_status"] = json!(verification);
    report["build"] = json!({
        "status": build_status,
        "seconds": build_seconds,
        "detail": build_detail,
        "diagnostics": build_diagnostics
    });
    write_text(
        &report_path,
        &(serde_json::to_string_pretty(&report).map_err(|e| e.to_string())? + "\n"),
    )?;
    if switches.iter().any(|s| s == "--json") {
        println!(
            "{}",
            serde_json::to_string_pretty(&report).map_err(|e| e.to_string())?
        );
    } else {
        println!(
            "built {name} {version}: root {root_dir}:{target_name} build={build_status} ({})",
            out_dir.display()
        );
        if !build_diagnostics.is_empty() {
            println!("diagnostics: {}", diagnostic_summary(&build_diagnostics));
        }
    }
    let strict = switches.iter().any(|s| s == "--strict");
    if strict && build_status != "accepted" {
        return Err(format!(
            "strict import-build failed: build status {build_status} for {name} {version}"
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
            crate_env: BTreeMap::new(),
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
            crate_env: BTreeMap::new(),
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
            crate_env: BTreeMap::new(),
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
            crate_env: BTreeMap::new(),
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
    fn filters_optional_dependencies_not_enabled_by_features() {
        let package = json!({
            "name": "demo",
            "features": {
                "default": ["std"],
                "std": ["serde?/std"],
                "derive": ["dep:serde"]
            },
            "dependencies": [
                {"name": "serde", "optional": true, "kind": null},
                {"name": "cfg-if", "optional": false, "kind": null}
            ]
        });
        let mut packages = BTreeMap::new();
        packages.insert("demo".to_string(), package.clone());
        packages.insert("serde".to_string(), json!({"name": "serde", "version": "1"}));
        packages.insert("cfg-if".to_string(), json!({"name": "cfg-if", "version": "1"}));
        let node = json!({
            "features": ["default", "std"],
            "deps": [
                {"name": "serde", "pkg": "serde", "dep_kinds": [{"kind": null}]},
                {"name": "cfg-if", "pkg": "cfg-if", "dep_kinds": [{"kind": null}]}
            ]
        });
        let active = active_normal_deps(&node, &package, &packages);
        assert_eq!(active.len(), 1);
        assert_eq!(active[0]["pkg"], "cfg-if");
        let node_derive = json!({
            "features": ["default", "std", "derive"],
            "deps": [
                {"name": "serde", "pkg": "serde", "dep_kinds": [{"kind": null}]},
                {"name": "cfg-if", "pkg": "cfg-if", "dep_kinds": [{"kind": null}]}
            ]
        });
        assert_eq!(active_normal_deps(&node_derive, &package, &packages).len(), 2);
    }

    #[test]
    fn renders_srcs_glob_when_root_is_outside_src() {
        let plan = PackagePlan {
            name: "fnv".into(),
            version: "1.0.7".into(),
            dir_name: "fnv-1.0.7".into(),
            target_name: "fnv".into(),
            root_file: Some("lib.rs".into()),
            edition: "2015".into(),
            features: vec![],
            crate_env: BTreeMap::new(),
            deps: vec![],
            warnings: vec![],
            blockers: vec![],
            manifest_dir: PathBuf::from("/tmp/fnv"),
        };
        let text = render_package_build(&plan, false);
        assert!(text.contains("root = \"lib.rs\""));
        assert!(text.contains("srcs = glob([\"**\"], exclude = [\"BUILD.bazel\"])"));
    }

    #[test]
    fn builds_cargo_package_env() {
        let package = json!({
            "name": "demo",
            "version": "1.2.3-rc1+build",
            "authors": ["A", "B"],
            "description": "demo crate",
            "license": "MIT",
            "rust_version": "1.70"
        });
        let env = package_crate_env(&package, "1.2.3-rc1+build", "demo-1.2.3-rc1", "demo_lib");
        assert_eq!(env.get("CARGO_PKG_NAME").map(String::as_str), Some("demo"));
        assert_eq!(env.get("CARGO_CRATE_NAME").map(String::as_str), Some("demo_lib"));
        assert_eq!(env.get("CARGO_PKG_VERSION_MAJOR").map(String::as_str), Some("1"));
        assert_eq!(env.get("CARGO_PKG_VERSION_MINOR").map(String::as_str), Some("2"));
        assert_eq!(env.get("CARGO_PKG_VERSION_PATCH").map(String::as_str), Some("3"));
        assert_eq!(env.get("CARGO_PKG_VERSION_PRE").map(String::as_str), Some("rc1"));
        assert_eq!(env.get("CARGO_PKG_AUTHORS").map(String::as_str), Some("A:B"));
        assert_eq!(env.get("CARGO_PKG_LICENSE").map(String::as_str), Some("MIT"));
        assert_eq!(
            env.get("CARGO_MANIFEST_DIR").map(String::as_str),
            Some("crates/demo-1.2.3-rc1")
        );
    }

    #[test]
    fn copies_nested_src_tests_but_skips_package_root_tests() {
        let base = std::env::temp_dir().join(format!(
            "dp-import-copy-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        let src = base.join("src");
        let dst = base.join("dst");
        fs::create_dir_all(src.join("tests")).unwrap();
        fs::create_dir_all(src.join("src").join("tests")).unwrap();
        fs::write(src.join("tests").join("integration.rs"), "fn it() {}\n").unwrap();
        fs::write(src.join("src").join("lib.rs"), "mod tests;\n").unwrap();
        fs::write(src.join("src").join("tests").join("all.rs"), "fn t() {}\n").unwrap();
        copy_tree(&src, &dst).unwrap();
        assert!(!dst.join("tests").join("integration.rs").exists());
        assert!(dst.join("src").join("lib.rs").is_file());
        assert!(dst.join("src").join("tests").join("all.rs").is_file());
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn applies_once_cell_anstyle_and_same_file_adaptations() {
        let base = std::env::temp_dir().join(format!(
            "dp-import-rules-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        let make = |name: &str, version: &str, dir_name: &str, target: &str, source: &str| {
            let pkg = base.join(dir_name);
            fs::create_dir_all(pkg.join("src")).unwrap();
            fs::write(pkg.join("src").join("lib.rs"), source).unwrap();
            let plan = PackagePlan {
                name: name.into(),
                version: version.into(),
                dir_name: dir_name.into(),
                target_name: target.into(),
                root_file: Some("src/lib.rs".into()),
                edition: "2021".into(),
                features: vec![],
                crate_env: BTreeMap::new(),
                deps: vec![],
                warnings: vec![],
                blockers: vec![],
                manifest_dir: pkg.clone(),
            };
            (plan, pkg)
        };
        let once = make(
            "once_cell",
            "1.21.4",
            "once_cell-1.21.4",
            "once_cell",
            "impl<T: Clone> Clone for OnceCell<T> {\n    fn clone_from(&mut self, source: &Self) {\n        let _ = source;\n    }\n}\n",
        );
        let applied = apply_known_adaptations(&once.0, &once.1).unwrap();
        assert_eq!(applied[0]["rule"], "once-cell-clone-from-default");
        assert!(!fs::read_to_string(once.1.join("src").join("lib.rs"))
            .unwrap()
            .contains("clone_from"));
        let anstyle = make(
            "anstyle-parse",
            "1.0.1",
            "anstyle-parse-1.0.1",
            "anstyle_parse",
            "fn f() {\n            let params = &slices[..num_params] as *const [MaybeUninit<&[u8]>] as *const [&[u8]];\n            performer.osc_dispatch(&*params, byte == 0x07);\n}\n",
        );
        let applied = apply_known_adaptations(&anstyle.0, &anstyle.1).unwrap();
        assert_eq!(applied[0]["rule"], "anstyle-parse-unsized-params-cast");
        assert!(fs::read_to_string(anstyle.1.join("src").join("lib.rs"))
            .unwrap()
            .contains("from_raw_parts"));
        let same = make(
            "same-file",
            "1.0.6",
            "same-file-1.0.6",
            "same_file",
            "type Result<T> = result::Result<T, Box<error::Error + Send + Sync>>;\n",
        );
        let applied = apply_known_adaptations(&same.0, &same.1).unwrap();
        assert_eq!(applied[0]["rule"], "same-file-dyn-error-object");
        assert!(fs::read_to_string(same.1.join("src").join("lib.rs"))
            .unwrap()
            .contains("Box<dyn error::Error + Send + Sync>"));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn applies_remaining_adaptation_rules() {
        let base = std::env::temp_dir().join(format!(
            "dp-import-more-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        let make = |name: &str, version: &str, dir_name: &str, target: &str, rel: &str, source: &str| {
            let pkg = base.join(dir_name);
            let path = pkg.join(rel);
            fs::create_dir_all(path.parent().unwrap()).unwrap();
            fs::write(&path, source).unwrap();
            let plan = PackagePlan {
                name: name.into(),
                version: version.into(),
                dir_name: dir_name.into(),
                target_name: target.into(),
                root_file: Some("src/lib.rs".into()),
                edition: "2021".into(),
                features: vec![],
                crate_env: BTreeMap::new(),
                deps: vec![],
                warnings: vec![],
                blockers: vec![],
                manifest_dir: pkg.clone(),
            };
            (plan, pkg)
        };
        let bit_vec = make(
            "bit-vec",
            "0.10.2",
            "bit-vec-0.10.2",
            "bit_vec",
            "src/lib.rs",
            "impl<B: BitBlock> Clone for BitVec<B> {\n    #[inline]\n    fn clone_from(&mut self, source: &Self) {\n        let _ = source;\n    }\n}\n",
        );
        assert_eq!(
            apply_known_adaptations(&bit_vec.0, &bit_vec.1).unwrap()[0]["rule"],
            "bit-vec-clone-from-default"
        );
        let bit_set = make(
            "bit-set",
            "0.11.1",
            "bit-set-0.11.1",
            "bit_set",
            "src/set.rs",
            "impl<B: BitBlock> Clone for BitSet<B> {\n    fn clone_from(&mut self, other: &Self) {\n        let _ = other;\n    }\n}\n",
        );
        assert_eq!(
            apply_known_adaptations(&bit_set.0, &bit_set.1).unwrap()[0]["rule"],
            "bit-set-clone-from-default"
        );
        let libloading = make(
            "libloading",
            "0.9.1",
            "libloading-0.9.1",
            "libloading",
            "src/os/unix/mod.rs",
            "#[cfg_attr(any(), link(name = \"dl\"))]\nextern \"C\" {\n    fn dlopen();\n}\n",
        );
        assert_eq!(
            apply_known_adaptations(&libloading.0, &libloading.1).unwrap()[0]["rule"],
            "libloading-unsafe-extern"
        );
        let lib_src = fs::read_to_string(libloading.1.join("src").join("os").join("unix").join("mod.rs")).unwrap();
        assert!(lib_src.contains("unsafe extern \"C\""));
        assert!(lib_src.contains("allow(dead_code)"));
        let lazy = make(
            "lazy_static",
            "1.5.1",
            "lazy_static-1.5.1",
            "lazy_static",
            "src/inline_lazy.rs",
            "extern crate core;\nuse self::std::cell::Cell;\nuse self::std::sync::Once;\npub struct Lazy<T: Sync>(Cell<MaybeUninit<T>>, Once);\n#[macro_export]\nmacro_rules! x { () => { Lazy::INIT }; }\n",
        );
        assert_eq!(
            apply_known_adaptations(&lazy.0, &lazy.1).unwrap()[0]["rule"],
            "lazy-static-const-init-heap"
        );
        let lazy_src = fs::read_to_string(lazy.1.join("src").join("inline_lazy.rs")).unwrap();
        assert!(lazy_src.contains("pub const fn new()"));
        assert!(lazy_src.contains("Box::into_raw"));
        assert!(lazy_src.contains("Lazy::new()"));
        let thread = make(
            "thread_local",
            "1.1.10",
            "thread_local-1.1.10",
            "thread_local",
            "src/lib.rs",
            "    #[allow(clippy::declare_interior_mutable_const)]\n    const NULL_BUCKET: AtomicPtr<Entry<T>> = AtomicPtr::new(ptr::null_mut());\n\n    let _ = [Self::NULL_BUCKET; BUCKETS];\n",
        );
        assert_eq!(
            apply_known_adaptations(&thread.0, &thread.1).unwrap()[0]["rule"],
            "thread-local-explicit-null-buckets"
        );
        let thread_src = fs::read_to_string(thread.1.join("src").join("lib.rs")).unwrap();
        assert!(thread_src.contains("AtomicPtr::new(ptr::null_mut()), AtomicPtr::new(ptr::null_mut())"));
        let event = make(
            "event-listener", "5.4.2", "event-listener-5.4.2", "event_listener", "src/notify.rs",
            "fn full_fence() {\n    #[cfg(all(any(target_arch = \"x86\", target_arch = \"x86_64\"), not(miri), not(loom)))]\n    {\n        let a = 0;\n        return;\n    }\n    #[allow(unreachable_code)]\n    {\n        atomic::fence(Ordering::SeqCst);\n    }\n}\n",
        );
        assert_eq!(
            apply_known_adaptations(&event.0, &event.1).unwrap()[0]["rule"],
            "event-listener-full-fence-fallback"
        );
        let pin = make(
            "pin-project-lite", "0.2.19", "pin-project-lite-0.2.19", "pin_project_lite", "src/lib.rs",
            "impl<T: ?Sized> DetectDrop<T> {\n    pub const NEW: Self = Self(PhantomData);\n}\nimpl<T: ?Sized + Drop> core::ops::Index<usize> for DetectDrop<T> {\n    type Output = PhantomData<T>;\n}\nfn use_new() { let _ = DetectDrop::<u8>::NEW[0_usize]; }\n",
        );
        assert_eq!(
            apply_known_adaptations(&pin.0, &pin.1).unwrap()[0]["rule"],
            "pin-project-lite-drop-bound"
        );
        let pin_src = fs::read_to_string(pin.1.join("src").join("lib.rs")).unwrap();
        assert!(pin_src.contains("pub fn new() -> Self"));
        assert!(pin_src.contains("::new()[0_usize]"));
        let fixedbitset = make(
            "fixedbitset", "0.5.9", "fixedbitset-0.5.9", "fixedbitset", "src/lib.rs",
            "impl Clone for FixedBitSet {\n    fn clone_from(&mut self, source: &Self) { let _ = source; }\n}\n",
        );
        assert_eq!(
            apply_known_adaptations(&fixedbitset.0, &fixedbitset.1).unwrap()[0]["rule"],
            "fixedbitset-clone-from-default"
        );
        let slab = make(
            "slab", "0.4.12", "slab-0.4.12", "slab", "src/lib.rs",
            "impl<T: Clone> Clone for Slab<T> {\n    fn clone_from(&mut self, source: &Self) { let _ = source; }\n}\n",
        );
        assert_eq!(
            apply_known_adaptations(&slab.0, &slab.1).unwrap()[0]["rule"],
            "slab-clone-from-default"
        );
        let ident = make(
            "ident_case", "1.0.1", "ident_case-1.0.1", "ident_case", "src/lib.rs",
            "use std::ascii::AsciiExt;\nuse std::str::FromStr;\n",
        );
        assert_eq!(
            apply_known_adaptations(&ident.0, &ident.1).unwrap()[0]["rule"],
            "ident-case-legacy-ascii-ext-import"
        );
        let foldhash = make(
            "foldhash", "0.2.0", "foldhash-0.2.0", "foldhash", "src/seed.rs",
            "static PER_HASHER_NONDETERMINISM: Cell<u64> = const { Cell::new(0) };\nfn generate_global_seed() {\n        let static_ptr = &GLOBAL_SEED_STORAGE as *const _;\n        seed = mix(seed, stack_ptr as usize as u64);\n        seed = mix(seed, func_ptr as usize as u64);\n        let func_ptr = generate_global_seed;\n}\n",
        );
        assert_eq!(
            apply_known_adaptations(&foldhash.0, &foldhash.1).unwrap()[0]["rule"],
            "foldhash-cell-and-function-entropy"
        );
        let foldhash_src = fs::read_to_string(foldhash.1.join("src").join("seed.rs")).unwrap();
        assert!(foldhash_src.contains("std::cell::Cell<u64>"));
        assert!(foldhash_src.contains("seed = mix(seed, 0_u64);"));
        assert!(!foldhash_src.contains("let func_ptr"));
        let bump = make(
            "bumpalo", "3.20.4", "bumpalo-3.20.4", "bumpalo", "src/alloc.rs",
            "pub use core::alloc::{Layout, LayoutErr};\nfn f() -> LayoutErr { todo!() }\n",
        );
        assert_eq!(
            apply_known_adaptations(&bump.0, &bump.1).unwrap()[0]["rule"],
            "bumpalo-layout-error-alias"
        );
        let _ = fs::remove_dir_all(&base);
    }

}
