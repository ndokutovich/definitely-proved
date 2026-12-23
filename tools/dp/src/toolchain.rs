use crate::util::{is_hex64, read_text, write_text};
use crate::{http_get, parse_flags};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, HashMap};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

pub const RATTLE_COMMIT: &str = "3237c1496bb7566637d2bacf51c67d8c984d4e56";
pub const RATTLE_COMPILER_SHA256: &str =
    "f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0";

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Manifest {
    pub name: String,
    pub version: String,
    pub rattle: String,
    pub dependencies: BTreeMap<String, String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LockedDep {
    pub name: String,
    pub version: String,
    pub package: String,
    pub target: String,
    pub crate_sha256: String,
    pub source_sha256: String,
    pub tree_sha256: String,
    pub dependencies: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LockFile {
    pub version: u32,
    pub rattle: String,
    pub registry: Option<String>,
    pub packages: Vec<LockedDep>,
}

fn unquote(value: &str) -> String {
    let trimmed = value.trim();
    trimmed
        .strip_prefix('"')
        .and_then(|v| v.strip_suffix('"'))
        .unwrap_or(trimmed)
        .to_string()
}

fn quote(value: &str) -> String {
    format!("\"{}\"", value.replace('\\', "\\\\").replace('"', "\\\""))
}

pub fn parse_manifest(text: &str) -> Result<Manifest, String> {
    let mut name = None;
    let mut version = None;
    let mut rattle = None;
    let mut dependencies = BTreeMap::new();
    let mut section = "";
    for (index, raw) in text.lines().enumerate() {
        let line = raw.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        if let Some(inner) = line.strip_prefix('[').and_then(|l| l.strip_suffix(']')) {
            section = inner.trim();
            continue;
        }
        let Some((key, value)) = line.split_once('=') else {
            return Err(format!(
                "Rattle.toml line {}: expected key = value",
                index + 1
            ));
        };
        let key = key.trim();
        let value = unquote(value);
        match section {
            "package" if key == "name" => name = Some(value),
            "package" if key == "version" => version = Some(value),
            "toolchain" if key == "rattle" => rattle = Some(value),
            "dependencies" => {
                dependencies.insert(key.to_string(), value);
            }
            _ => {}
        }
    }
    Ok(Manifest {
        name: name.ok_or_else(|| "Rattle.toml: [package] name is missing".to_string())?,
        version: version.ok_or_else(|| "Rattle.toml: [package] version is missing".to_string())?,
        rattle: rattle.ok_or_else(|| "Rattle.toml: [toolchain] rattle is missing".to_string())?,
        dependencies,
    })
}

fn render_manifest(manifest: &Manifest) -> String {
    let mut out = String::from("[package]\n");
    out.push_str(&format!("name = {}\n", quote(&manifest.name)));
    out.push_str(&format!("version = {}\n\n", quote(&manifest.version)));
    out.push_str("[toolchain]\n");
    out.push_str(&format!("rattle = {}\n\n", quote(&manifest.rattle)));
    out.push_str("[dependencies]\n");
    for (name, version) in &manifest.dependencies {
        out.push_str(&format!("{name} = {}\n", quote(version)));
    }
    out
}

pub fn parse_lock(text: &str) -> Result<LockFile, String> {
    let mut version = None;
    let mut rattle = None;
    let mut registry = None;
    let mut packages = Vec::new();
    let mut current: Option<LockedDep> = None;
    let finish = |current: &mut Option<LockedDep>, packages: &mut Vec<LockedDep>| {
        if let Some(package) = current.take() {
            packages.push(package);
        }
    };
    for (index, raw) in text.lines().enumerate() {
        let line = raw.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        if line == "[[package]]" {
            finish(&mut current, &mut packages);
            current = Some(LockedDep {
                name: String::new(),
                version: String::new(),
                package: String::new(),
                target: String::new(),
                crate_sha256: String::new(),
                source_sha256: String::new(),
                tree_sha256: String::new(),
                dependencies: Vec::new(),
            });
            continue;
        }
        let Some((key, value)) = line.split_once('=') else {
            return Err(format!(
                "Rattle.lock line {}: expected key = value",
                index + 1
            ));
        };
        let key = key.trim();
        let value = unquote(value);
        if let Some(package) = current.as_mut() {
            match key {
                "name" => package.name = value,
                "version" => package.version = value,
                "package" => package.package = value,
                "target" => package.target = value,
                "crate_sha256" => package.crate_sha256 = value,
                "source_sha256" => package.source_sha256 = value,
                "tree_sha256" => package.tree_sha256 = value,
                "dependencies" => {
                    package.dependencies = value
                        .split(',')
                        .map(str::trim)
                        .filter(|item| !item.is_empty())
                        .map(str::to_string)
                        .collect();
                }
                _ => {}
            }
        } else {
            match key {
                "version" => {
                    version = Some(
                        value
                            .parse::<u32>()
                            .map_err(|_| format!("Rattle.lock line {}: bad version", index + 1))?,
                    )
                }
                "rattle" => rattle = Some(value),
                "registry" => registry = Some(value),
                _ => {}
            }
        }
    }
    finish(&mut current, &mut packages);
    packages.sort_by(|a, b| a.name.cmp(&b.name));
    Ok(LockFile {
        version: version.ok_or_else(|| "Rattle.lock: version is missing".to_string())?,
        rattle: rattle.ok_or_else(|| "Rattle.lock: rattle revision is missing".to_string())?,
        registry,
        packages,
    })
}

fn render_lock(lock: &LockFile) -> String {
    let mut out = format!("version = {}\n", lock.version);
    out.push_str(&format!("rattle = {}\n", quote(&lock.rattle)));
    if let Some(registry) = &lock.registry {
        out.push_str(&format!("registry = {}\n", quote(registry)));
    }
    for package in &lock.packages {
        out.push_str("\n[[package]]\n");
        out.push_str(&format!("name = {}\n", quote(&package.name)));
        out.push_str(&format!("version = {}\n", quote(&package.version)));
        out.push_str(&format!("package = {}\n", quote(&package.package)));
        out.push_str(&format!("target = {}\n", quote(&package.target)));
        out.push_str(&format!(
            "crate_sha256 = {}\n",
            quote(&package.crate_sha256)
        ));
        out.push_str(&format!(
            "source_sha256 = {}\n",
            quote(&package.source_sha256)
        ));
        out.push_str(&format!("tree_sha256 = {}\n", quote(&package.tree_sha256)));
        if !package.dependencies.is_empty() {
            out.push_str(&format!(
                "dependencies = {}\n",
                quote(&package.dependencies.join(","))
            ));
        }
    }
    out
}

fn find_project_root() -> Result<PathBuf, String> {
    let cwd = std::env::current_dir().map_err(|e| e.to_string())?;
    let mut dir = cwd.as_path();
    loop {
        if dir.join("Rattle.toml").is_file() {
            return Ok(dir.to_path_buf());
        }
        match dir.parent() {
            Some(parent) => dir = parent,
            None => {
                return Err(
                    "not inside a Rattle project (Rattle.toml not found); run `dp new` first"
                        .into(),
                )
            }
        }
    }
}

fn read_manifest(root: &Path) -> Result<Manifest, String> {
    parse_manifest(&read_text(&root.join("Rattle.toml"))?)
}

fn read_lock(root: &Path) -> Result<LockFile, String> {
    let path = root.join("Rattle.lock");
    if !path.is_file() {
        return Err("Rattle.lock is missing; run `dp add <crate>@<version>`".into());
    }
    parse_lock(&read_text(&path)?)
}

fn sanitize_name(name: &str) -> String {
    let mut out = String::new();
    for ch in name.chars() {
        if ch.is_ascii_alphanumeric() || ch == '_' {
            out.push(ch);
        } else if ch == '-' || ch == '.' || ch == ' ' {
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

fn dep_dir(root: &Path, package: &LockedDep) -> PathBuf {
    root.join("third_party")
        .join("rattle")
        .join(format!("{}-{}", package.name, package.version))
}

fn render_build(root: &Path, manifest: &Manifest, lock: &LockFile) -> Result<(), String> {
    let lib_name = format!("{}_lib", sanitize_name(&manifest.name));
    let mut deps = Vec::new();
    for (name, version) in &manifest.dependencies {
        let package = lock
            .packages
            .iter()
            .find(|p| &p.name == name && &p.version == version)
            .ok_or_else(|| format!("{name} {version} is missing from Rattle.lock"))?;
        deps.push(format!(
            "//third_party/rattle/{}-{}:{}",
            package.name, package.version, package.target
        ));
    }
    deps.sort();
    deps.push("@rattle//library/std".into());
    let mut lib = String::from("load(\"@rattle//bazel:rules.bzl\", \"rattle_library\")\n\n");
    lib.push_str("rattle_library(\n");
    lib.push_str(&format!("    name = \"{lib_name}\",\n"));
    lib.push_str("    deps = [\n");
    for dep in &deps {
        lib.push_str(&format!("        \"{dep}\",\n"));
    }
    lib.push_str("    ],\n)\n");
    write_text(&root.join("lib").join("BUILD.bazel"), &lib)?;
    let mut app = String::from("load(\"@rattle//bazel:rules.bzl\", \"rattle_binary\")\n\n");
    app.push_str("rattle_binary(\n");
    app.push_str("    name = \"app\",\n");
    app.push_str("    deps = [\n");
    app.push_str(&format!("        \"//lib:{lib_name}\",\n"));
    for dep in &deps {
        app.push_str(&format!("        \"{dep}\",\n"));
    }
    app.push_str("    ],\n)\n");
    write_text(&root.join("app").join("BUILD.bazel"), &app)
}

fn render_module_bazel(root: &Path, manifest: &Manifest) -> Result<(), String> {
    let module_name = sanitize_name(&manifest.name);
    let out = format!(
        "module(name = \"{module_name}\")\n\nbazel_dep(name = \"rattle\", version = \"0.0.0\")\n"
    );
    write_text(&root.join("MODULE.bazel"), &out)
}

struct Registry {
    label: String,
    index: Value,
    local_root: Option<PathBuf>,
    remote_base: Option<String>,
}

fn registry_from_text(
    label: String,
    text: &str,
    local_root: Option<PathBuf>,
    remote_base: Option<String>,
) -> Result<Registry, String> {
    let index: Value = serde_json::from_str(text).map_err(|e| format!("{label}: {e}"))?;
    let contracts = index
        .get("contracts")
        .and_then(|v| v.as_array())
        .ok_or_else(|| format!("{label}: contracts array is missing"))?;
    if contracts.is_empty() {
        return Err(format!("{label}: contracts array is empty"));
    }
    Ok(Registry {
        label,
        index,
        local_root,
        remote_base,
    })
}

fn load_registry(explicit: Option<&str>) -> Result<Registry, String> {
    let chosen = explicit
        .map(str::to_string)
        .or_else(|| std::env::var("DP_REGISTRY").ok());
    if let Some(value) = chosen {
        if value.starts_with("http://") || value.starts_with("https://") {
            let text = String::from_utf8(http_get(&value)?).map_err(|e| e.to_string())?;
            let base = value.strip_suffix("/index.json").map(str::to_string);
            return registry_from_text(value, &text, None, base);
        }
        let path = PathBuf::from(&value);
        let index_path = if path.is_dir() {
            path.join("index.json")
        } else {
            path
        };
        let text = fs::read_to_string(&index_path)
            .map_err(|e| format!("read {}: {e}", index_path.display()))?;
        let root = index_path
            .parent()
            .map(|p| {
                if p.as_os_str().is_empty() {
                    PathBuf::from(".")
                } else {
                    p.to_path_buf()
                }
            })
            .unwrap_or_else(|| PathBuf::from("."));
        return registry_from_text(
            index_path.display().to_string().replace('\\', "/"),
            &text,
            Some(root),
            None,
        );
    }
    let cwd = std::env::current_dir().map_err(|e| e.to_string())?;
    if cwd.join("index.json").is_file() {
        let path = cwd.join("index.json");
        let text = fs::read_to_string(&path).map_err(|e| e.to_string())?;
        return registry_from_text(path.display().to_string(), &text, Some(cwd), None);
    }
    let remote = format!(
        "https://raw.githubusercontent.com/ndokutovich/definitely-proved/dp-v{}/index.json",
        env!("CARGO_PKG_VERSION")
    );
    let text = String::from_utf8(http_get(&remote)?).map_err(|e| e.to_string())?;
    let base = remote.strip_suffix("/index.json").map(str::to_string);
    registry_from_text(remote, &text, None, base)
}

fn find_entry<'a>(registry: &'a Registry, name: &str, version: &str) -> Result<&'a Value, String> {
    let contracts = registry.index["contracts"].as_array().unwrap();
    let mut versions = Vec::new();
    for entry in contracts {
        if entry.get("crate").and_then(|v| v.as_str()) == Some(name) {
            let v = entry.get("version").and_then(|v| v.as_str()).unwrap_or("");
            versions.push(v.to_string());
            if v == version {
                return Ok(entry);
            }
        }
    }
    if versions.is_empty() {
        Err(format!(
            "no contract for crate {name} in {}",
            registry.label
        ))
    } else {
        Err(format!(
            "no contract for {name} {version} in {}; pinned versions: {}",
            registry.label,
            versions.join(", ")
        ))
    }
}

fn fetch_required(registry: &Registry, package_rel: &str, rel: &str) -> Result<Vec<u8>, String> {
    if let Some(root) = &registry.local_root {
        let path = root.join(package_rel).join(rel);
        return fs::read(&path).map_err(|e| format!("read {}: {e}", path.display()));
    }
    let base = registry
        .remote_base
        .as_deref()
        .ok_or_else(|| "registry has no local root or remote base".to_string())?;
    let url = format!("{base}/{package_rel}/{rel}");
    http_get(&url).map_err(|e| format!("fetch {url}: {e}"))
}

fn parse_build_target(text: &str) -> Option<String> {
    for line in text.lines() {
        let trimmed = line.trim();
        if let Some(rest) = trimmed.strip_prefix("name") {
            let rest = rest.trim_start();
            if let Some(rest) = rest.strip_prefix('=') {
                let rest = rest.trim().trim_end_matches(',');
                if let Some(inner) = rest.strip_prefix('"') {
                    if let Some(end) = inner.find('"') {
                        let value = &inner[..end];
                        if !value.is_empty() {
                            return Some(value.to_string());
                        }
                    }
                }
            }
        }
    }
    None
}

fn tree_sha256(dir: &Path) -> Result<String, String> {
    let mut files = Vec::new();
    fn walk(base: &Path, dir: &Path, out: &mut Vec<PathBuf>) -> Result<(), String> {
        for entry in fs::read_dir(dir).map_err(|e| e.to_string())?.flatten() {
            let path = entry.path();
            if path.is_dir() {
                walk(base, &path, out)?;
            } else if path.is_file() {
                out.push(
                    path.strip_prefix(base)
                        .map_err(|e| e.to_string())?
                        .to_path_buf(),
                );
            }
        }
        Ok(())
    }
    walk(dir, dir, &mut files)?;
    files.sort();
    let mut hasher = Sha256::new();
    for rel in files {
        let rel_str = rel.to_string_lossy().replace('\\', "/");
        let data = fs::read(dir.join(&rel)).map_err(|e| e.to_string())?;
        hasher.update(rel_str.as_bytes());
        hasher.update([0u8]);
        hasher.update((data.len() as u64).to_le_bytes());
        hasher.update(&data);
    }
    Ok(format!("{:x}", hasher.finalize()))
}

#[derive(Debug, Clone)]
struct PackageSource {
    name: String,
    version: String,
    package: String,
    target: String,
    crate_sha256: String,
    source_sha256: String,
    dependencies: Vec<String>,
    dependency_specs: Vec<(String, String)>,
    files: Vec<(String, Vec<u8>)>,
}

fn package_file_allowed(rel: &str) -> bool {
    if rel.is_empty() || rel.starts_with('/') || rel.contains("..") {
        return false;
    }
    rel == "BUILD.bazel"
        || rel == "contract.json"
        || rel == "README.md"
        || rel == "Cargo.toml"
        || rel.starts_with("src/")
        || rel.starts_with("specs/")
        || rel.starts_with("proofs/")
        || rel.starts_with("lemmas/")
}

fn parse_dep_spec(spec: &str) -> Result<(String, String), String> {
    let (name, version) = spec
        .split_once('@')
        .ok_or_else(|| format!("expected crate@version dependency, got {spec}"))?;
    if name.is_empty()
        || version.is_empty()
        || !name
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
    {
        return Err(format!("invalid dependency specification: {spec}"));
    }
    Ok((name.to_string(), version.to_string()))
}

fn rattle_dependency_specs(contract: &Value) -> Result<Vec<(String, String)>, String> {
    let Some(value) = contract.pointer("/rattle/dependencies") else {
        return Ok(Vec::new());
    };
    let items = value
        .as_array()
        .ok_or_else(|| "contract.json rattle.dependencies must be an array".to_string())?;
    let mut deps = Vec::new();
    for item in items {
        let spec = if let Some(text) = item.as_str() {
            text.to_string()
        } else if let Some(object) = item.as_object() {
            let name = object
                .get("crate")
                .or_else(|| object.get("name"))
                .and_then(|v| v.as_str())
                .ok_or_else(|| "rattle.dependencies object needs crate".to_string())?;
            let version = object
                .get("version")
                .and_then(|v| v.as_str())
                .ok_or_else(|| format!("rattle.dependencies object for {name} needs version"))?;
            format!("{name}@{version}")
        } else {
            return Err("rattle.dependencies entries must be strings or objects".into());
        };
        deps.push(parse_dep_spec(&spec)?);
    }
    deps.sort();
    deps.dedup();
    Ok(deps)
}

fn collect_local_package_files(
    package_root: &Path,
    rel_dir: &str,
    out: &mut Vec<String>,
) -> Result<(), String> {
    let dir = package_root.join(rel_dir);
    if !dir.is_dir() {
        return Ok(());
    }
    fn walk(base: &Path, current: &Path, out: &mut Vec<String>) -> Result<(), String> {
        for entry in fs::read_dir(current)
            .map_err(|e| format!("read {}: {e}", current.display()))?
            .flatten()
        {
            let path = entry.path();
            if path.is_dir() {
                walk(base, &path, out)?;
            } else if path.is_file() {
                let rel = path
                    .strip_prefix(base)
                    .map_err(|e| e.to_string())?
                    .to_string_lossy()
                    .replace('\\', "/");
                if package_file_allowed(&rel) {
                    out.push(rel);
                }
            }
        }
        Ok(())
    }
    walk(package_root, &dir, out)
}

fn github_repo_ref(remote_base: &str) -> Option<(String, String, String)> {
    let rest = remote_base.strip_prefix("https://raw.githubusercontent.com/")?;
    let parts: Vec<&str> = rest.split('/').collect();
    if parts.len() < 3 {
        return None;
    }
    Some((
        parts[0].to_string(),
        parts[1].to_string(),
        parts[2..].join("/"),
    ))
}

fn remote_package_file_list(registry: &Registry, package_rel: &str) -> Option<Vec<String>> {
    let base = registry.remote_base.as_deref()?;
    let (owner, repo, reference) = github_repo_ref(base)?;
    let api = format!(
        "https://api.github.com/repos/{owner}/{repo}/git/trees/{reference}?recursive=1"
    );
    let data = http_get(&api).ok()?;
    let json: Value = serde_json::from_slice(&data).ok()?;
    let prefix = format!("{package_rel}/");
    let mut rels = Vec::new();
    for item in json.get("tree")?.as_array()? {
        if item.get("type").and_then(|v| v.as_str()) != Some("blob") {
            continue;
        }
        let Some(path) = item.get("path").and_then(|v| v.as_str()) else {
            continue;
        };
        let Some(rel) = path.strip_prefix(&prefix) else {
            continue;
        };
        if package_file_allowed(rel) && rel != "BUILD.bazel" && rel != "contract.json" {
            rels.push(rel.to_string());
        }
    }
    rels.sort();
    rels.dedup();
    if rels.iter().any(|rel| rel == "src/lib.rt") {
        Some(rels)
    } else {
        None
    }
}

fn fetch_package_source(
    registry: &Registry,
    name: &str,
    version: &str,
) -> Result<PackageSource, String> {
    let entry = find_entry(registry, name, version)?;
    let native = entry.get("kind").and_then(|v| v.as_str()) == Some("rattle-library");
    let package_rel = entry
        .get("package")
        .and_then(|v| v.as_str())
        .ok_or("index entry has no package path")?
        .to_string();
    let crate_pin = entry
        .pointer("/pin/crate_sha256")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    let source_pin = entry
        .pointer("/pin/source_sha256")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    if !native && (!is_hex64(crate_pin) || !is_hex64(source_pin)) {
        return Err(format!(
            "index entry for {name} {version} is missing valid pins"
        ));
    }
    let contract_bytes = fetch_required(registry, &package_rel, "contract.json")?;
    let contract: Value = serde_json::from_slice(&contract_bytes)
        .map_err(|e| format!("{package_rel}/contract.json: {e}"))?;
    if contract.get("adapter").and_then(|v| v.as_str()) == Some("kani") {
        return Err(format!(
            "{name} {version} is a Kani-only contract and has no Rattle library"
        ));
    }
    if contract.get("crate").and_then(|v| v.as_str()) != Some(name)
        || contract.get("version").and_then(|v| v.as_str()) != Some(version)
    {
        return Err(format!(
            "{package_rel}/contract.json does not match {name} {version}"
        ));
    }
    if !native && contract.get("crate_sha256").and_then(|v| v.as_str()) != Some(crate_pin) {
        return Err(format!(
            "{package_rel}/contract.json crate_sha256 does not match index pin"
        ));
    }
    if !native && contract.get("source_sha256").and_then(|v| v.as_str()) != Some(source_pin) {
        return Err(format!(
            "{package_rel}/contract.json source_sha256 does not match index pin"
        ));
    }
    let dependency_specs = rattle_dependency_specs(&contract)?;
    let dependencies = dependency_specs
        .iter()
        .map(|(dep_name, dep_version)| format!("{dep_name}@{dep_version}"))
        .collect::<Vec<_>>();
    let rattle_package = entry
        .pointer("/rattle/package")
        .and_then(|v| v.as_str())
        .or_else(|| contract.pointer("/rattle/package").and_then(|v| v.as_str()))
        .unwrap_or(&package_rel)
        .to_string();
    if rattle_package.is_empty()
        || rattle_package.starts_with('/')
        || rattle_package.contains("..")
    {
        return Err(format!("invalid Rattle package path: {rattle_package}"));
    }
    let declared_target = entry
        .pointer("/rattle/target")
        .and_then(|v| v.as_str())
        .or_else(|| contract.pointer("/rattle/target").and_then(|v| v.as_str()))
        .map(str::to_string);
    let target = if let Some(target) = declared_target {
        target
    } else {
        let build_source = fetch_required(registry, &rattle_package, "BUILD.bazel")?;
        let build_text = String::from_utf8_lossy(&build_source);
        parse_build_target(&build_text).unwrap_or_else(|| sanitize_name(name))
    };
    let manifest_files: Option<Vec<String>> = entry
        .pointer("/rattle/files")
        .and_then(|v| v.as_array())
        .or_else(|| contract.pointer("/rattle/files").and_then(|v| v.as_array()))
        .map(|items| {
            items
                .iter()
                .filter_map(|item| item.as_str().map(str::to_string))
                .collect()
        });
    let mut files: Vec<(String, Vec<u8>)> = Vec::new();
    files.push(("contract.json".into(), contract_bytes));
    let rels = if let Some(explicit) = manifest_files {
        let mut rels = Vec::new();
        for rel in explicit {
            if rel == "BUILD.bazel" || rel == "contract.json" {
                continue;
            }
            if !package_file_allowed(&rel) {
                return Err(format!(
                    "Rattle manifest for {name} {version} contains unsupported path {rel:?}"
                ));
            }
            rels.push(rel);
        }
        rels.sort();
        rels.dedup();
        rels
    } else if let Some(local_root) = &registry.local_root {
        let package_root = local_root.join(&rattle_package);
        let mut rels = Vec::new();
        for dir in ["src", "specs", "proofs", "lemmas"] {
            collect_local_package_files(&package_root, dir, &mut rels)?;
        }
        if package_root.join("README.md").is_file() {
            rels.push("README.md".into());
        }
        rels.sort();
        rels.dedup();
        rels
    } else {
        remote_package_file_list(registry, &rattle_package).ok_or_else(|| {
            format!(
                "cannot enumerate files for {rattle_package} from remote registry: index has no rattle.files manifest and GitHub API listing failed"
            )
        })?
    };
    if !rels.iter().any(|rel| rel == "src/lib.rt" || rel == "src/lib.rs") {
        return Err(format!(
            "{rattle_package} has no src/lib.rt or src/lib.rs; not a Rattle library package"
        ));
    }
    for rel in rels {
        let bytes = fetch_required(registry, &rattle_package, &rel)?;
        files.push((rel, bytes));
    }
    Ok(PackageSource {
        name: name.to_string(),
        version: version.to_string(),
        package: package_rel,
        target,
        crate_sha256: crate_pin.into(),
        source_sha256: source_pin.into(),
        dependencies,
        dependency_specs,
        files,
    })
}

fn write_package(
    root: &Path,
    source: &PackageSource,
    dep_labels: &[String],
) -> Result<LockedDep, String> {
    let mut deps = dep_labels.to_vec();
    deps.push("@rattle//library/std".into());
    deps.sort();
    deps.dedup();
    let mut generated_build = String::from(
        "load(\"@rattle//bazel:rules.bzl\", \"rattle_library\")\n\nrattle_library(\n",
    );
    generated_build.push_str(&format!("    name = \"{}\",\n", source.target));
    generated_build.push_str("    deps = [\n");
    for dep in &deps {
        generated_build.push_str(&format!("        \"{dep}\",\n"));
    }
    generated_build.push_str("    ],\n)\n");
    let placeholder = LockedDep {
        name: source.name.clone(),
        version: source.version.clone(),
        package: source.package.clone(),
        target: source.target.clone(),
        crate_sha256: source.crate_sha256.clone(),
        source_sha256: source.source_sha256.clone(),
        tree_sha256: String::new(),
        dependencies: source.dependencies.clone(),
    };
    let dir = dep_dir(root, &placeholder);
    if dir.exists() {
        fs::remove_dir_all(&dir).map_err(|e| format!("remove {}: {e}", dir.display()))?;
    }
    for (rel, bytes) in &source.files {
        if rel == "BUILD.bazel" || rel == "contract.json" {
            continue;
        }
        let path = dir.join(rel);
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent).map_err(|e| e.to_string())?;
        }
        fs::write(&path, bytes).map_err(|e| format!("write {}: {e}", path.display()))?;
    }
    let contract_bytes = source
        .files
        .iter()
        .find(|(rel, _)| rel == "contract.json")
        .map(|(_, bytes)| bytes.clone())
        .ok_or_else(|| format!("{} has no contract.json", source.name))?;
    let contract_path = dir.join("contract.json");
    fs::write(&contract_path, contract_bytes).map_err(|e| e.to_string())?;
    let build_path = dir.join("BUILD.bazel");
    fs::write(&build_path, generated_build).map_err(|e| e.to_string())?;
    let tree = tree_sha256(&dir)?;
    Ok(LockedDep {
        tree_sha256: tree,
        ..placeholder
    })
}

fn resolve_sources(
    registry: &Registry,
    direct: &BTreeMap<String, String>,
) -> Result<BTreeMap<String, PackageSource>, String> {
    fn visit(
        registry: &Registry,
        name: &str,
        version: &str,
        sources: &mut BTreeMap<String, PackageSource>,
        stack: &mut Vec<String>,
    ) -> Result<(), String> {
        if let Some(existing) = sources.get(name) {
            if existing.version == version {
                return Ok(());
            }
            return Err(format!(
                "dependency version conflict for {name}: {} vs {version}",
                existing.version
            ));
        }
        let key = format!("{name}@{version}");
        if stack.contains(&key) {
            return Err(format!("dependency cycle detected at {key}: {}", stack.join(" -> ")));
        }
        let source = fetch_package_source(registry, name, version)?;
        stack.push(key);
        for (dep_name, dep_version) in &source.dependency_specs {
            visit(registry, dep_name, dep_version, sources, stack)?;
        }
        stack.pop();
        sources.insert(name.to_string(), source);
        Ok(())
    }
    let mut sources = BTreeMap::new();
    let mut stack = Vec::new();
    for (name, version) in direct {
        visit(registry, name, version, &mut sources, &mut stack)?;
    }
    Ok(sources)
}

fn write_sources(
    root: &Path,
    sources: &BTreeMap<String, PackageSource>,
) -> Result<Vec<LockedDep>, String> {
    let mut packages = Vec::new();
    for source in sources.values() {
        let mut labels = Vec::new();
        for (dep_name, dep_version) in &source.dependency_specs {
            let dep = sources
                .get(dep_name)
                .ok_or_else(|| format!("missing resolved dependency {dep_name} {dep_version}"))?;
            if &dep.version != dep_version {
                return Err(format!(
                    "resolved {} version {} does not match required {dep_version}",
                    dep_name, dep.version
                ));
            }
            labels.push(format!(
                "//third_party/rattle/{}-{}:{}",
                dep.name, dep.version, dep.target
            ));
        }
        labels.sort();
        packages.push(write_package(root, source, &labels)?);
    }
    packages.sort_by(|a, b| a.name.cmp(&b.name));
    Ok(packages)
}

fn labels_for_locked_deps(
    package: &LockedDep,
    lock: &LockFile,
) -> Result<Vec<String>, String> {
    let mut labels = Vec::new();
    for spec in &package.dependencies {
        let (dep_name, dep_version) = parse_dep_spec(spec)?;
        let dep = lock
            .packages
            .iter()
            .find(|p| p.name == dep_name && p.version == dep_version)
            .ok_or_else(|| format!("locked dependency {spec} required by {} is missing", package.name))?;
        labels.push(format!(
            "//third_party/rattle/{}-{}:{}",
            dep.name, dep.version, dep.target
        ));
    }
    labels.sort();
    Ok(labels)
}

pub fn cmd_new(args: &[String]) -> Result<(), String> {
    let (positional, flags, _) = parse_flags(args);
    let dir_arg = positional
        .first()
        .ok_or_else(|| "usage: dp new <project-dir> [--name NAME]".to_string())?;
    let root = PathBuf::from(dir_arg);
    if root.exists() && root.read_dir().map_err(|e| e.to_string())?.next().is_some() {
        return Err(format!("target directory is not empty: {}", root.display()));
    }
    fs::create_dir_all(&root).map_err(|e| e.to_string())?;
    let raw_name = flags
        .get("name")
        .cloned()
        .or_else(|| {
            root.file_name()
                .and_then(|n| n.to_str())
                .map(str::to_string)
        })
        .ok_or_else(|| "cannot determine project name; pass --name".to_string())?;
    let manifest = Manifest {
        name: raw_name.clone(),
        version: "0.1.0".into(),
        rattle: RATTLE_COMMIT.into(),
        dependencies: BTreeMap::new(),
    };
    write_text(&root.join("Rattle.toml"), &render_manifest(&manifest))?;
    let lock = LockFile {
        version: 2,
        rattle: RATTLE_COMMIT.into(),
        registry: None,
        packages: Vec::new(),
    };
    write_text(&root.join("Rattle.lock"), &render_lock(&lock))?;
    write_text(&root.join(".bazelversion"), "9.3.1\n")?;
    write_text(
        &root.join(".gitignore"),
        "/bazel-*\n/third_party/rattle/\n/out/\n",
    )?;
    render_module_bazel(&root, &manifest)?;
    render_build(&root, &manifest, &lock)?;
    write_text(
        &root.join("lib").join("src").join("lib.rt"),
        "#[total]\npub fn ping() -> u32 {\n    42\n}\n",
    )?;
    write_text(
        &root.join("app").join("src").join("main.rt"),
        &format!(
            "#[unconfined]\nfn main() {{\n    println!(\"hello from {}: {{}}\", {}::ping());\n}}\n",
            manifest.name,
            format!("{}_lib", sanitize_name(&manifest.name))
        ),
    )?;
    write_text(
        &root.join("lib").join("specs").join("Lib.antt"),
        "from Prim.Native.Nat use ℕ, ◌+◌\n",
    )?;
    write_text(
        &root.join("lib").join("proofs").join("Lib.antt"),
        "pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic\n",
    )?;
    write_text(
        &root.join("app").join("proofs").join("Lib.antt"),
        "pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic\n",
    )?;
    write_text(
        &root.join("README.md"),
        &format!(
            "# {}\n\nGenerated by `dp new` for the Definitely Proved Rattle toolchain.\n\n```sh\ndp add <crate>@<version>\ndp prove\ndp build\ndp run\n```\n",
            manifest.name
        ),
    )?;
    println!(
        "created Rattle project {} ({})",
        root.display(),
        manifest.name
    );
    Ok(())
}

fn resolve_rattle_dir(flags: &HashMap<String, String>) -> Option<PathBuf> {
    if let Some(path) = flags.get("rattle-dir") {
        return Some(PathBuf::from(path));
    }
    if let Ok(path) = std::env::var("RATTLE_DIR") {
        if !path.is_empty() {
            return Some(PathBuf::from(path));
        }
    }
    if let Ok(home) = std::env::var("HOME") {
        let candidate = PathBuf::from(home).join("rattle-repo").join("rattle");
        if candidate.is_dir() {
            return Some(candidate);
        }
    }
    for candidate in ["../rattle-repo/rattle", "rattle-repo/rattle"] {
        let path = PathBuf::from(candidate);
        if path.is_dir() {
            return Some(path);
        }
    }
    None
}

fn bazel_program() -> String {
    if let Ok(path) = std::env::var("BAZEL") {
        if !path.is_empty() {
            return path;
        }
    }
    if let Ok(home) = std::env::var("HOME") {
        let candidate = PathBuf::from(home).join(".local").join("bin").join("bazel");
        if candidate.is_file() {
            return candidate.display().to_string();
        }
    }
    "bazel".into()
}

fn home_dir() -> Option<PathBuf> {
    std::env::var("HOME")
        .ok()
        .filter(|v| !v.is_empty())
        .or_else(|| std::env::var("USERPROFILE").ok().filter(|v| !v.is_empty()))
        .map(PathBuf::from)
}

fn mark_executable(path: &Path) -> Result<(), String> {
    #[cfg(not(unix))]
    let _ = path;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let mut permissions = fs::metadata(path).map_err(|e| e.to_string())?.permissions();
        permissions.set_mode(0o755);
        fs::set_permissions(path, permissions).map_err(|e| e.to_string())?;
    }
    Ok(())
}

pub fn cmd_toolchain_install(args: &[String]) -> Result<(), String> {
    let (_, flags, _) = parse_flags(args);
    let dest = flags
        .get("dest")
        .map(PathBuf::from)
        .or_else(|| home_dir().map(|home| home.join("rattle-repo")))
        .ok_or_else(|| "cannot determine toolchain destination; pass --dest DIR".to_string())?;
    if !dest.join(".git").is_dir() {
        if dest.exists() && dest.read_dir().map_err(|e| e.to_string())?.next().is_some() {
            return Err(format!("destination is not empty and is not a Rattle checkout: {}", dest.display()));
        }
        let status = Command::new("git")
            .args([
                "clone",
                "https://github.com/anthropics/rattle.git",
                &dest.display().to_string(),
            ])
            .status()
            .map_err(|e| format!("run git clone: {e}"))?;
        if !status.success() {
            return Err(format!("git clone failed with {status}"));
        }
    }
    let status = Command::new("git")
        .args([
            "-C",
            &dest.display().to_string(),
            "fetch",
            "--depth",
            "1",
            "origin",
            RATTLE_COMMIT,
        ])
        .status()
        .map_err(|e| format!("run git fetch: {e}"))?;
    if !status.success() {
        return Err(format!("git fetch of pinned Rattle commit failed with {status}"));
    }
    let status = Command::new("git")
        .args([
            "-C",
            &dest.display().to_string(),
            "checkout",
            "--detach",
            RATTLE_COMMIT,
        ])
        .status()
        .map_err(|e| format!("run git checkout: {e}"))?;
    if !status.success() {
        return Err(format!("git checkout of pinned Rattle commit failed with {status}"));
    }
    let compiler = dest.join("rattle").join("build").join("rattle");
    let compiler_ok = compiler
        .is_file()
        .then(|| crate::util::sha256_file(&compiler).ok())
        .flatten()
        .map(|hash| hash == RATTLE_COMPILER_SHA256)
        .unwrap_or(false);
    if !compiler_ok {
        if let Some(parent) = compiler.parent() {
            fs::create_dir_all(parent).map_err(|e| e.to_string())?;
        }
        let url = "https://github.com/ndokutovich/definitely-proved/releases/download/rattle-3237c14/rattle";
        println!("downloading pinned Rattle compiler from {url}");
        let bytes = http_get(url)?;
        let hash = crate::util::sha256_bytes(&bytes);
        if hash != RATTLE_COMPILER_SHA256 {
            return Err(format!(
                "downloaded Rattle compiler SHA-256 {hash} does not match {RATTLE_COMPILER_SHA256}"
            ));
        }
        fs::write(&compiler, &bytes).map_err(|e| e.to_string())?;
        mark_executable(&compiler)?;
    }
    println!(
        "Rattle toolchain ready: {} (compiler {})",
        dest.join("rattle").display(),
        RATTLE_COMPILER_SHA256
    );
    Ok(())
}

fn run_capture(program: &str, args: &[&str], cwd: Option<&Path>) -> Result<(bool, String), String> {
    let mut command = Command::new(program);
    command.args(args);
    if let Some(dir) = cwd {
        command.current_dir(dir);
    }
    let output = command
        .output()
        .map_err(|e| format!("run {program}: {e}"))?;
    let text = format!(
        "{}{}",
        String::from_utf8_lossy(&output.stdout),
        String::from_utf8_lossy(&output.stderr)
    );
    Ok((output.status.success(), text))
}

pub fn cmd_doctor(args: &[String]) -> Result<(), String> {
    let (_, flags, _) = parse_flags(args);
    let project = find_project_root().ok();
    let manifest = project.as_deref().and_then(|root| read_manifest(root).ok());
    let mut failures = 0usize;
    let mut report = |ok: bool, name: &str, detail: String| {
        if ok {
            println!("ok   {name}: {detail}");
        } else {
            failures += 1;
            println!("FAIL {name}: {detail}");
        }
    };
    let target_os = std::env::consts::OS;
    let target_arch = std::env::consts::ARCH;
    let platform_ok = target_os == "linux" && target_arch == "x86_64";
    report(
        platform_ok,
        "platform",
        if platform_ok {
            "linux/x86_64".into()
        } else {
            format!("{target_os}/{target_arch}; Rattle toolchain requires Linux x86_64 (use WSL2 on Windows)")
        },
    );
    let cwd = project.clone().or_else(|| std::env::current_dir().ok());
    let bazel = bazel_program();
    match run_capture(&bazel, &["--version"], cwd.as_deref()) {
        Ok((true, text)) => report(
            true,
            "bazel",
            text.trim().lines().next().unwrap_or("present").to_string(),
        ),
        Ok((false, text)) => report(
            false,
            "bazel",
            text.trim().lines().last().unwrap_or("failed").to_string(),
        ),
        Err(error) => report(false, "bazel", error),
    }
    let rattle = resolve_rattle_dir(&flags);
    let rattle_ok = match &rattle {
        Some(dir) => {
            let rules = dir.join("bazel").join("rules.bzl").is_file();
            let build = dir.join("build").join("rattle");
            if !rules {
                report(
                    false,
                    "rattle",
                    format!("{} has no bazel/rules.bzl", dir.display()),
                );
                false
            } else if !build.is_file() {
                report(
                    false,
                    "rattle",
                    format!("{} has no build/rattle compiler", dir.display()),
                );
                false
            } else {
                match crate::util::sha256_file(&build) {
                    Ok(hash) if hash == RATTLE_COMPILER_SHA256 => {
                        report(
                            true,
                            "rattle",
                            format!("{} (pinned compiler)", dir.display()),
                        );
                        let expected = manifest
                            .as_ref()
                            .map(|m| m.rattle.clone())
                            .unwrap_or_else(|| RATTLE_COMMIT.to_string());
                        match checkout_head(dir) {
                            Ok(head) if head == expected => {
                                report(true, "rattle commit", expected)
                            }
                            Ok(head) => report(
                                false,
                                "rattle commit",
                                format!("{head} does not match pinned {expected}"),
                            ),
                            Err(error) => report(false, "rattle commit", error),
                        }
                        true
                    }
                    Ok(hash) => {
                        report(false, "rattle", format!("{}: build/rattle SHA-256 {hash} does not match {RATTLE_COMPILER_SHA256}", dir.display()));
                        false
                    }
                    Err(error) => {
                        report(false, "rattle", error);
                        false
                    }
                }
            }
        }
        None => {
            report(
                false,
                "rattle",
                "checkout not found; pass --rattle-dir or set RATTLE_DIR".into(),
            );
            false
        }
    };
    if let Some(manifest) = &manifest {
        let project_ok = manifest.rattle == RATTLE_COMMIT;
        report(
            project_ok,
            "project",
            if project_ok {
                format!("{} requires Rattle {}", manifest.name, manifest.rattle)
            } else {
                format!(
                    "{} pins {}; dp supports {RATTLE_COMMIT}",
                    manifest.name, manifest.rattle
                )
            },
        );
    }
    if failures > 0 {
        return Err(format!("doctor found {failures} problem(s)"));
    }
    let _ = rattle_ok;
    println!("doctor: all checks passed");
    Ok(())
}

pub fn cmd_add_dependency(args: &[String]) -> Result<(), String> {
    let (positional, flags, _) = parse_flags(args);
    let spec = positional
        .first()
        .ok_or_else(|| "usage: dp add <crate>@<version>".to_string())?;
    let (name, version) = spec
        .split_once('@')
        .ok_or_else(|| format!("expected crate@version, got {spec}"))?;
    if name.is_empty()
        || version.is_empty()
        || !name
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
    {
        return Err(format!("invalid crate specification: {spec}"));
    }
    let root = find_project_root()?;
    let mut manifest = read_manifest(&root)?;
    let mut lock = read_lock(&root)?;
    if lock.rattle != manifest.rattle {
        return Err(format!(
            "Rattle.lock pins {} but Rattle.toml requires {}",
            lock.rattle, manifest.rattle
        ));
    }
    let registry = load_registry(flags.get("registry").map(|s| s.as_str()))?;
    manifest
        .dependencies
        .insert(name.to_string(), version.to_string());
    let sources = resolve_sources(&registry, &manifest.dependencies)?;
    let packages = write_sources(&root, &sources)?;
    for old in &lock.packages {
        if !packages
            .iter()
            .any(|p| p.name == old.name && p.version == old.version)
        {
            let old_dir = dep_dir(&root, old);
            if old_dir.exists() {
                fs::remove_dir_all(&old_dir).map_err(|e| e.to_string())?;
            }
        }
    }
    let direct = packages
        .iter()
        .find(|p| p.name == name)
        .ok_or_else(|| format!("resolved packages do not contain {name}"))?;
    let direct_target = direct.target.clone();
    let direct_dir = dep_dir(&root, direct);
    let total = packages.len();
    let transitive = total.saturating_sub(manifest.dependencies.len());
    lock = LockFile {
        version: 2,
        rattle: manifest.rattle.clone(),
        registry: Some(registry.label.clone()),
        packages,
    };
    let manifest_text = render_manifest(&manifest);
    let lock_text = render_lock(&lock);
    write_text(&root.join("Rattle.toml"), &manifest_text)?;
    write_text(&root.join("Rattle.lock"), &lock_text)?;
    render_build(&root, &manifest, &lock)?;
    println!(
        "added {name} {version}: target {} -> {} ({} locked packages, {} transitive)",
        direct_target,
        direct_dir.display(),
        total,
        transitive
    );
    Ok(())
}

fn ensure_dependencies(
    root: &Path,
    manifest: &Manifest,
    lock: &LockFile,
    registry_arg: Option<&str>,
) -> Result<(), String> {
    if lock.rattle != manifest.rattle {
        return Err(format!(
            "Rattle.lock pins {} but Rattle.toml requires {}",
            lock.rattle, manifest.rattle
        ));
    }
    if lock.version > 2 {
        return Err(format!("unsupported Rattle.lock version {}", lock.version));
    }
    for (name, version) in &manifest.dependencies {
        let found = lock
            .packages
            .iter()
            .find(|p| &p.name == name && &p.version == version);
        if found.is_none() {
            return Err(format!("{name} {version} is in Rattle.toml but not Rattle.lock; run `dp add {name}@{version}`"));
        }
    }
    for package in &lock.packages {
        for spec in &package.dependencies {
            let (dep_name, dep_version) = parse_dep_spec(spec)?;
            let found = lock
                .packages
                .iter()
                .find(|p| p.name == dep_name && p.version == dep_version);
            if found.is_none() {
                return Err(format!(
                    "{} {} requires {spec}, but Rattle.lock has no matching package",
                    package.name, package.version
                ));
            }
        }
    }
    for package in &lock.packages {
        let dir = dep_dir(root, package);
        let expected = package.tree_sha256.clone();
        if dir.is_dir() {
            let actual = tree_sha256(&dir)?;
            if actual != expected {
                return Err(format!(
                    "dependency tree hash mismatch for {} {} ({}); remove and reinstall it",
                    package.name,
                    package.version,
                    dir.display()
                ));
            }
            continue;
        }
        let registry_source = registry_arg
            .map(str::to_string)
            .or_else(|| lock.registry.clone());
        let registry = load_registry(registry_source.as_deref())?;
        let source = fetch_package_source(&registry, &package.name, &package.version)?;
        if source.dependencies != package.dependencies {
            return Err(format!(
                "{} {} dependency metadata differs from Rattle.lock; run `dp add` to refresh the lock",
                package.name, package.version
            ));
        }
        let labels = labels_for_locked_deps(package, lock)?;
        let rebuilt = write_package(root, &source, &labels)?;
        if rebuilt.tree_sha256 != package.tree_sha256 {
            return Err(format!(
                "reinstalled dependency {} {} does not match Rattle.lock tree hash",
                package.name, package.version
            ));
        }
    }
    Ok(())
}

fn checkout_head(rattle: &Path) -> Result<String, String> {
    let output = Command::new("git")
        .args(["-C", &rattle.display().to_string(), "rev-parse", "HEAD"])
        .output()
        .map_err(|e| format!("run git rev-parse: {e}"))?;
    if !output.status.success() {
        return Err(format!(
            "cannot determine Rattle checkout revision: {}",
            String::from_utf8_lossy(&output.stderr).trim()
        ));
    }
    Ok(String::from_utf8_lossy(&output.stdout).trim().to_string())
}

fn verify_rattle_toolchain(manifest: &Manifest, rattle: &Path) -> Result<(), String> {
    if manifest.rattle != RATTLE_COMMIT {
        return Err(format!(
            "Rattle.toml pins {}; this dp supports {}",
            manifest.rattle, RATTLE_COMMIT
        ));
    }
    if !rattle.join("bazel").join("rules.bzl").is_file()
        || !rattle.join("build").join("rattle").is_file()
    {
        return Err(format!(
            "Rattle checkout at {} is incomplete (bazel/rules.bzl or build/rattle missing)",
            rattle.display()
        ));
    }
    let compiler = rattle.join("build").join("rattle");
    let hash = crate::util::sha256_file(&compiler)?;
    if hash != RATTLE_COMPILER_SHA256 {
        return Err(format!(
            "Rattle compiler SHA-256 {hash} does not match pinned {RATTLE_COMPILER_SHA256}"
        ));
    }
    let head = checkout_head(rattle)?;
    if head != manifest.rattle {
        return Err(format!(
            "Rattle checkout HEAD is {head}, but Rattle.toml pins {}",
            manifest.rattle
        ));
    }
    Ok(())
}

fn prepare_project(args: &[String]) -> Result<(PathBuf, Manifest, PathBuf), String> {
    let (_, flags, _) = parse_flags(args);
    let root = find_project_root()?;
    let manifest = read_manifest(&root)?;
    let lock = read_lock(&root)?;
    let registry_arg = flags.get("registry").map(|s| s.as_str());
    ensure_dependencies(&root, &manifest, &lock, registry_arg)?;
    let rattle = resolve_rattle_dir(&flags).ok_or_else(|| {
        "Rattle checkout not found; pass --rattle-dir or set RATTLE_DIR".to_string()
    })?;
    verify_rattle_toolchain(&manifest, &rattle)?;
    render_module_bazel(&root, &manifest)?;
    render_build(&root, &manifest, &lock)?;
    Ok((root, manifest, rattle))
}

fn bazel_disk_cache() -> Option<PathBuf> {
    if let Ok(value) = std::env::var("DP_BAZEL_DISK_CACHE") {
        if value == "off" || value.is_empty() {
            return None;
        }
        return Some(PathBuf::from(value));
    }
    home_dir().map(|home| home.join(".cache").join("definitely-proved").join("bazel-disk"))
}

fn run_bazel(root: &Path, rattle: &Path, args: &[&str]) -> Result<(), String> {
    let canonical = rattle
        .canonicalize()
        .map_err(|e| format!("rattle dir {}: {e}", rattle.display()))?;
    let override_flag = format!(
        "--override_module=rattle={}",
        canonical.to_string_lossy().replace('\\', "/")
    );
    let mut command = Command::new(bazel_program());
    if let Some((first, rest)) = args.split_first() {
        command.arg(first).arg(&override_flag);
        if let Some(cache) = bazel_disk_cache() {
            command.arg(format!("--disk_cache={}", cache.display()));
        }
        command.args(rest);
    } else {
        command.arg(&override_flag);
    }
    command.current_dir(root);
    if std::env::var_os("RUSTUP_TOOLCHAIN").is_none() {
        command.env("RUSTUP_TOOLCHAIN", "nightly-2026-08-15");
    }
    let status = command.status().map_err(|e| format!("run bazel: {e}"))?;
    if !status.success() {
        return Err(format!("bazel {} failed with {status}", args.join(" ")));
    }
    Ok(())
}

fn copy_binary(src: &Path, dst: &Path) -> Result<(), String> {
    if let Ok(meta) = fs::metadata(dst) {
        let mut permissions = meta.permissions();
        if permissions.readonly() {
            permissions.set_readonly(false);
            let _ = fs::set_permissions(dst, permissions);
        }
        fs::remove_file(dst).map_err(|e| format!("remove {}: {e}", dst.display()))?;
    }
    if let Some(parent) = dst.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    fs::copy(src, dst).map_err(|e| format!("copy {} to {}: {e}", src.display(), dst.display()))?;
    let mut permissions = fs::metadata(dst).map_err(|e| e.to_string())?.permissions();
    if permissions.readonly() {
        permissions.set_readonly(false);
        fs::set_permissions(dst, permissions).map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn scan_rt_functions(root: &Path) -> Result<Vec<Value>, String> {
    fn collect(dir: &Path, out: &mut Vec<PathBuf>) -> Result<(), String> {
        if !dir.is_dir() {
            return Ok(());
        }
        for entry in fs::read_dir(dir).map_err(|e| e.to_string())?.flatten() {
            let path = entry.path();
            if path.is_dir() {
                collect(&path, out)?;
            } else if path.extension().and_then(|e| e.to_str()) == Some("rt") {
                out.push(path);
            }
        }
        Ok(())
    }
    let mut files = Vec::new();
    for sub in ["lib/src", "app/src"] {
        collect(&root.join(sub), &mut files)?;
    }
    files.sort();
    let mut functions = Vec::new();
    for file in files {
        let rel = file
            .strip_prefix(root)
            .map_err(|e| e.to_string())?
            .to_string_lossy()
            .replace('\\', "/");
        let text = read_text(&file)?;
        let lines: Vec<&str> = text.lines().collect();
        for (index, raw) in lines.iter().enumerate() {
            let trimmed = raw.trim();
            let Some(rest) = trimmed
                .strip_prefix("pub fn ")
                .or_else(|| trimmed.strip_prefix("fn "))
            else {
                continue;
            };
            let name: String = rest
                .chars()
                .take_while(|c| c.is_ascii_alphanumeric() || *c == '_')
                .collect();
            if name.is_empty() {
                continue;
            }
            let mut header = String::new();
            let mut j = index;
            while j < lines.len() {
                header.push_str(lines[j]);
                header.push('\n');
                if lines[j].contains('{') {
                    break;
                }
                j += 1;
            }
            let attribute = if index > 0 && lines[index - 1].trim().starts_with("#[") {
                Some(lines[index - 1].trim().to_string())
            } else {
                None
            };
            functions.push(json!({
                "file": rel,
                "function": name,
                "has_contract": header.contains("requires") || header.contains("ensures"),
                "attribute": attribute
            }));
        }
    }
    Ok(functions)
}

fn contract_property_list(contract: &Value) -> Vec<Value> {
    if let Some(items) = contract.get("properties").and_then(|v| v.as_array()) {
        if !items.is_empty() {
            return items.clone();
        }
    }
    if let Some(symbol) = contract.get("symbol").and_then(|v| v.as_str()) {
        return vec![json!({
            "id": symbol,
            "meaning": contract.pointer("/contract/meaning").cloned().unwrap_or(Value::Null),
            "requires": contract.pointer("/contract/requires").cloned().unwrap_or(json!("")),
            "ensures": contract.pointer("/contract/ensures").cloned().unwrap_or(Value::Null)
        })];
    }
    Vec::new()
}

fn prove_report(
    root: &Path,
    manifest: &Manifest,
    lock: &LockFile,
    status: &str,
) -> Result<Value, String> {
    let mut dependencies = Vec::new();
    for package in &lock.packages {
        let contract_path = root
            .join("third_party")
            .join("rattle")
            .join(format!("{}-{}", package.name, package.version))
            .join("contract.json");
        let contract: Value = serde_json::from_str(&read_text(&contract_path)?)
            .map_err(|e| format!("{}: {e}", contract_path.display()))?;
        dependencies.push(json!({
            "name": package.name,
            "version": package.version,
            "package": package.package,
            "target": package.target,
            "tree_sha256": package.tree_sha256,
            "dependencies": package.dependencies,
            "scope": contract.get("scope").cloned().unwrap_or(Value::Null),
            "contract": contract.get("contract").cloned().unwrap_or(Value::Null),
            "properties": contract_property_list(&contract)
        }));
    }
    let app_functions = scan_rt_functions(root)?;
    Ok(json!({
        "schema": "definitely-proved.prove.v1",
        "project": {
            "name": manifest.name,
            "version": manifest.version
        },
        "target": "//app:app",
        "status": status,
        "method": "rattle",
        "toolchain": {
            "rattle_commit": manifest.rattle,
            "compiler_sha256": RATTLE_COMPILER_SHA256,
            "bazel": "9.3.1",
            "platform": "linux/x86_64"
        },
        "dependencies": dependencies,
        "app_functions": app_functions,
        "trust_boundaries": [
            "Rattle checks the adapted Rattle packages and the app crate against their declared contracts; it does not prove equivalence to the original upstream Rust source.",
            "Trusted components: Rattle frontend and compiler (pinned commit and compiler SHA-256), AnTT kernel, Bazel, and the Linux x86-64 execution model.",
            "Unconfined app entrypoint and I/O are not covered by functional contracts; guards in main are checked only where they discharge callee requires clauses.",
            "Each dependency is covered only by the properties and scope recorded in its contract.json; other functions and types remain unverified."
        ],
        "assumptions": [
            "Rattle core and std libraries are checked by Rattle in the same build.",
            "All packages in Rattle.lock are materialized with matching tree SHA-256 hashes.",
            "Dependency contracts are the ones pinned in the registry index and materialized under third_party/rattle/."
        ]
    }))
}

pub fn cmd_prove(args: &[String]) -> Result<(), String> {
    let (root, manifest, rattle) = prepare_project(args)?;
    let lock = read_lock(&root)?;
    let build_result = run_bazel(&root, &rattle, &["build", "//app:app"]);
    let status = if build_result.is_ok() {
        "accepted"
    } else {
        "build_or_proof_failed"
    };
    let report = prove_report(&root, &manifest, &lock, status)?;
    let report_path = root.join("out").join("prove.json");
    write_text(
        &report_path,
        &(serde_json::to_string_pretty(&report).map_err(|e| e.to_string())? + "\n"),
    )?;
    if let Err(error) = build_result {
        return Err(format!(
            "{error}; prove report written to {}",
            report_path.display()
        ));
    }
    let contract_functions = report["app_functions"]
        .as_array()
        .map(|items| {
            items
                .iter()
                .filter(|item| item["has_contract"].as_bool() == Some(true))
                .count()
        })
        .unwrap_or(0);
    println!(
        "PROVED {}: Rattle verdict accepted for //app:app ({} dependency package(s), {} app function(s) with contracts)",
        manifest.name,
        lock.packages.len(),
        contract_functions
    );
    println!("report: {}", report_path.display());
    Ok(())
}

pub fn cmd_build(args: &[String]) -> Result<(), String> {
    let (root, manifest, rattle) = prepare_project(args)?;
    run_bazel(&root, &rattle, &["build", "//app:app"])?;
    let built = root.join("bazel-bin").join("app").join("app");
    let out = root.join("out").join(sanitize_name(&manifest.name));
    copy_binary(&built, &out)?;
    println!("built {} -> {}", manifest.name, out.display());
    Ok(())
}

pub fn cmd_run(args: &[String]) -> Result<(), String> {
    let (before, after) = match args.iter().position(|a| a == "--") {
        Some(pos) => (&args[..pos], &args[pos + 1..]),
        None => (args, &[][..]),
    };
    let (root, manifest, rattle) = prepare_project(before)?;
    let binary = root.join("out").join(sanitize_name(&manifest.name));
    run_bazel(&root, &rattle, &["build", "//app:app"])?;
    copy_binary(&root.join("bazel-bin").join("app").join("app"), &binary)?;
    let status = Command::new(&binary)
        .args(after)
        .current_dir(&root)
        .status()
        .map_err(|e| format!("run {}: {e}", binary.display()))?;
    if !status.success() {
        return Err(format!("application exited with {status}"));
    }
    Ok(())
}

pub fn cmd_install(args: &[String]) -> Result<(), String> {
    let (_, flags, _) = parse_flags(args);
    let root = find_project_root()?;
    let manifest = read_manifest(&root)?;
    let lock = read_lock(&root)?;
    ensure_dependencies(
        &root,
        &manifest,
        &lock,
        flags.get("registry").map(|s| s.as_str()),
    )?;
    render_build(&root, &manifest, &lock)?;
    println!("installed {} locked dependencies", lock.packages.len());
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn manifest_and_lock_roundtrip() {
        let manifest = Manifest {
            name: "budget-app".into(),
            version: "0.1.0".into(),
            rattle: RATTLE_COMMIT.into(),
            dependencies: BTreeMap::from([("rounded-div".into(), "0.1.5".into())]),
        };
        let text = render_manifest(&manifest);
        assert_eq!(parse_manifest(&text).unwrap(), manifest);
        let lock = LockFile {
            version: 2,
            rattle: RATTLE_COMMIT.into(),
            registry: Some("/tmp/index.json".into()),
            packages: vec![LockedDep {
                name: "rounded-div".into(),
                version: "0.1.5".into(),
                package: "contracts/rounded-div-0.1.5".into(),
                target: "rounded_div".into(),
                crate_sha256: "a".repeat(64),
                source_sha256: "b".repeat(64),
                tree_sha256: "c".repeat(64),
                dependencies: vec!["checked_ops@0.1.0".into()],
            }],
        };
        let text = render_lock(&lock);
        assert_eq!(parse_lock(&text).unwrap(), lock);
    }

    #[test]
    fn parses_build_target_name() {
        let text = "load(\"//bazel:rules.bzl\", \"rattle_library\")\n\nrattle_library(\n    name = \"rounded_div\",\n    deps = [\"//library/std\"],\n)\n";
        assert_eq!(parse_build_target(text).as_deref(), Some("rounded_div"));
    }

    #[test]
    fn sanitizes_project_names() {
        assert_eq!(sanitize_name("budget-allocator"), "budget_allocator");
        assert_eq!(sanitize_name("9lives"), "p9lives");
    }

    #[test]
    fn checkout_head_finds_git_root_above_rattle_dir() {
        if Command::new("git").arg("--version").output().is_err() {
            return;
        }
        let root = std::env::temp_dir().join(format!(
            "dp-git-check-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        let rattle = root.join("rattle");
        fs::create_dir_all(&rattle).unwrap();
        fs::write(rattle.join("marker.txt"), "x").unwrap();
        for args in [
            vec!["init", "-q"],
            vec!["config", "user.email", "test@example.com"],
            vec!["config", "user.name", "Test"],
            vec!["add", "."],
            vec!["commit", "-q", "-m", "init"],
        ] {
            let status = Command::new("git")
                .args(&args)
                .current_dir(&root)
                .status()
                .unwrap();
            assert!(status.success(), "git {args:?} failed");
        }
        let head = checkout_head(&rattle).unwrap();
        assert_eq!(head.len(), 40);
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn prove_report_records_scope_and_boundaries() {
        let root = std::env::temp_dir().join(format!(
            "dp-prove-report-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        fs::create_dir_all(root.join("lib/src")).unwrap();
        fs::create_dir_all(root.join("third_party/rattle/demo-1.0.0")).unwrap();
        fs::write(
            root.join("lib/src/lib.rt"),
            "#[total]\npub fn demo() -> u32\n    ensures { result ≡ 1 }\n{\n    1\n}\n",
        )
        .unwrap();
        fs::write(
            root.join("third_party/rattle/demo-1.0.0/contract.json"),
            r#"{"scope":{"note":"demo scope"},"contract":{"meaning":"demo contract"},"symbol":"demo"}"#,
        )
        .unwrap();
        let manifest = Manifest {
            name: "report-app".into(),
            version: "0.1.0".into(),
            rattle: RATTLE_COMMIT.into(),
            dependencies: BTreeMap::from([("demo".into(), "1.0.0".into())]),
        };
        let lock = LockFile {
            version: 2,
            rattle: RATTLE_COMMIT.into(),
            registry: Some("index.json".into()),
            packages: vec![LockedDep {
                name: "demo".into(),
                version: "1.0.0".into(),
                package: "contracts/demo".into(),
                target: "demo".into(),
                crate_sha256: "a".repeat(64),
                source_sha256: "b".repeat(64),
                tree_sha256: "c".repeat(64),
                dependencies: vec![],
            }],
        };
        let report = prove_report(&root, &manifest, &lock, "accepted").unwrap();
        assert_eq!(report["schema"], "definitely-proved.prove.v1");
        assert_eq!(report["status"], "accepted");
        assert_eq!(report["dependencies"][0]["scope"]["note"], "demo scope");
        assert_eq!(report["app_functions"][0]["function"], "demo");
        assert_eq!(report["app_functions"][0]["has_contract"], true);
        assert!(report["trust_boundaries"].as_array().unwrap().len() >= 3);
        let _ = fs::remove_dir_all(&root);
    }
}
