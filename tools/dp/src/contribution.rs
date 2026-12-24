use crate::contract::{generate_package, validate_contract, verify_contract};
use crate::rattle::copy_dir_excluding;
use crate::util::{project_root, read_text};
use serde_json::{json, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::path::{Component, Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

pub const RATTLE_COMMIT: &str = "3237c1496bb7566637d2bacf51c67d8c984d4e56";
pub const RATTLE_BINARY_SHA256: &str = "f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0";

const ALLOWED_LICENSES: &[&str] = &[
    "MIT",
    "Apache-2.0",
    "BSD-2-Clause",
    "BSD-3-Clause",
    "ISC",
    "Zlib",
    "MPL-2.0",
    "Unicode-3.0",
    "CC0-1.0",
    "BSL-1.0",
    "0BSD",
    "Unlicense",
];

const HUMAN_REVIEW: &[&str] = &[
    "contract intent: requires/ensures express the intended behavior, not just the implementation",
    "scope: functions, inputs, instantiations, and limits are explicit and honestly bounded",
    "adaptation: every normalization is documented and preserves observable behavior",
    "evidence: reports concern the adapted artifact or direct Kani harness, with trust boundaries stated",
];

#[derive(Clone, Copy, PartialEq, Eq)]
enum PackageKind {
    RattleContract,
    KaniContract,
    RattleNative,
}

impl PackageKind {
    fn as_str(self) -> &'static str {
        match self {
            PackageKind::RattleContract => "rattle-contract",
            PackageKind::KaniContract => "kani-contract",
            PackageKind::RattleNative => "rattle-native",
        }
    }
}

struct CheckList {
    items: Vec<Value>,
}

impl CheckList {
    fn new() -> Self {
        Self { items: Vec::new() }
    }

    fn pass(&mut self, id: &str, detail: impl Into<String>) {
        self.push(id, "pass", detail.into());
    }

    fn fail(&mut self, id: &str, detail: impl Into<String>) {
        self.push(id, "fail", detail.into());
    }

    fn skip(&mut self, id: &str, detail: impl Into<String>) {
        self.push(id, "skip", detail.into());
    }

    fn push(&mut self, id: &str, status: &str, detail: String) {
        self.items.push(json!({"id": id, "status": status, "detail": detail}));
    }

    fn has_failures(&self) -> bool {
        self.items.iter().any(|item| item["status"] == "fail")
    }
}

fn slash_path(path: &Path) -> String {
    path.to_string_lossy().replace('\\', "/")
}

fn validate_rattle_library(contract: &Value) -> Result<(), String> {
    let fail = |msg: &str| format!("contract.json: {msg}");
    for key in ["crate", "version", "license", "symbol"] {
        if contract.get(key).and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
            return Err(fail(&format!("{key} must be a non-empty string")));
        }
    }
    let scope = contract
        .get("scope")
        .and_then(|v| v.as_object())
        .ok_or_else(|| fail("scope must be an object"))?;
    if scope.get("kind").and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
        return Err(fail("scope.kind is required"));
    }
    if scope.get("symbol").and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
        return Err(fail("scope.symbol is required"));
    }
    let c = contract
        .get("contract")
        .and_then(|v| v.as_object())
        .ok_or_else(|| fail("contract must be an object"))?;
    if c.get("meaning").and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
        return Err(fail("contract.meaning is required"));
    }
    let properties = contract
        .get("properties")
        .and_then(|v| v.as_array())
        .ok_or_else(|| fail("properties must be a non-empty array"))?;
    if properties.is_empty() {
        return Err(fail("properties must be a non-empty array"));
    }
    let mut ids = BTreeSet::new();
    for item in properties {
        for key in ["id", "meaning"] {
            if item.get(key).and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
                return Err(fail(&format!("properties[].{key} must be a non-empty string")));
            }
        }
        if !ids.insert(item["id"].as_str().unwrap().to_string()) {
            return Err(fail("duplicate property id in properties"));
        }
    }
    let rattle = contract
        .get("rattle")
        .and_then(|v| v.as_object())
        .ok_or_else(|| fail("rattle must be an object"))?;
    if rattle.get("target").and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
        return Err(fail("rattle.target must be a non-empty string"));
    }
    if let Some(deps) = rattle.get("dependencies") {
        let items = deps.as_array().ok_or_else(|| fail("rattle.dependencies must be an array"))?;
        if items.iter().any(|v| v.as_str().map(|s| s.is_empty()).unwrap_or(true)) {
            return Err(fail("rattle.dependencies entries must be non-empty strings"));
        }
    }
    Ok(())
}

fn license_tokens(value: &str) -> Result<Vec<String>, String> {
    let normalized = value.replace(" OR ", "/").replace(" AND ", "/");
    let tokens: Vec<String> = normalized
        .split('/')
        .map(|part| part.trim().trim_matches(|c| c == '(' || c == ')').trim().to_string())
        .filter(|part| !part.is_empty())
        .collect();
    if tokens.is_empty() {
        return Err("license is empty".into());
    }
    for token in &tokens {
        if !ALLOWED_LICENSES.contains(&token.as_str()) {
            return Err(format!("license token {token:?} is not in the contribution allowlist"));
        }
    }
    Ok(tokens)
}

fn safe_relative(dir: &Path, value: &str, label: &str) -> Result<PathBuf, String> {
    if value.is_empty() {
        return Err(format!("{label} must be a non-empty relative path"));
    }
    let path = Path::new(value);
    if path.is_absolute()
        || path
            .components()
            .any(|part| matches!(part, Component::ParentDir | Component::RootDir | Component::Prefix(_)))
    {
        return Err(format!("{label} must be relative and stay inside the package: {value}"));
    }
    let base = dir.canonicalize().map_err(|e| format!("{label}: package path: {e}"))?;
    let target = dir.join(path);
    let resolved = target
        .canonicalize()
        .map_err(|e| format!("{label} does not exist inside package: {value}: {e}"))?;
    if !resolved.starts_with(&base) {
        return Err(format!("{label} escapes the package: {value}"));
    }
    Ok(target)
}

fn walk_package(dir: &Path, path: &Path, files: &mut Vec<PathBuf>, errors: &mut Vec<String>) {
    let Ok(entries) = fs::read_dir(path) else {
        errors.push(format!("cannot read directory {}", slash_path(path)));
        return;
    };
    for entry in entries.flatten() {
        let item = entry.path();
        let rel = item.strip_prefix(dir).unwrap_or(&item).to_string_lossy().replace('\\', "/");
        let Ok(meta) = fs::symlink_metadata(&item) else {
            errors.push(format!("cannot stat {rel}"));
            continue;
        };
        if meta.file_type().is_symlink() {
            errors.push(format!("symlinks are not allowed in contribution packages: {rel}"));
            continue;
        }
        if meta.is_dir() {
            walk_package(dir, &item, files, errors);
        } else {
            let name = item.file_name().and_then(|n| n.to_str()).unwrap_or("");
            let upstream = rel.starts_with("upstream/");
            let ext = item.extension().and_then(|e| e.to_str()).unwrap_or("");
            if name == "build.rs" && !upstream {
                errors.push(format!("build scripts are not allowed outside upstream/: {rel}"));
            }
            if ["exe", "dll", "so", "dylib", "bin", "o", "a", "wasm"].contains(&ext) && !upstream {
                errors.push(format!("binary artifact is not allowed in a contribution package: {rel}"));
            }
            files.push(item);
        }
    }
}

fn check_layout(
    dir: &Path,
    relative: &str,
    kind: PackageKind,
    contract: &Value,
) -> Result<String, String> {
    let parts: Vec<&str> = relative.split('/').collect();
    if parts.len() != 2 || parts[1].is_empty() || parts[1].starts_with('.') {
        return Err(format!(
            "package must live directly at contracts/<name>/ or rattle-libs/<name>/ (got {relative})"
        ));
    }
    let expected_root = match kind {
        PackageKind::RattleNative => "rattle-libs",
        PackageKind::RattleContract | PackageKind::KaniContract => "contracts",
    };
    if parts[0] != expected_root {
        return Err(format!(
            "{} package must live under {expected_root}/, got {relative}",
            kind.as_str()
        ));
    }
    let mut files = Vec::new();
    let mut errors = Vec::new();
    walk_package(dir, dir, &mut files, &mut errors);
    if !errors.is_empty() {
        return Err(errors.join("; "));
    }
    let readme = dir.join("README.md");
    if !readme.is_file() || read_text(&readme)?.trim().is_empty() {
        return Err("README.md is required and must be non-empty".into());
    }
    let mut required: Vec<&str> = vec!["contract.json", "README.md"];
    match kind {
        PackageKind::RattleContract => {
            required.extend(["src/lib.rt", "proofs/Lib.antt", "BUILD.bazel"]);
            if !dir.join("upstream").is_dir() {
                return Err("upstream/ directory with the pinned .crate archive is required".into());
            }
            let requires = contract.pointer("/contract/requires").and_then(|v| v.as_str()).unwrap_or("");
            let ensures = contract.pointer("/contract/ensures").and_then(|v| v.as_str()).unwrap_or("");
            if (requires.contains("specs.") || ensures.contains("specs."))
                && !dir.join("specs/Lib.antt").is_file()
            {
                return Err("contract references specs.* but specs/Lib.antt is missing".into());
            }
            let manifest = contract.get("manifest").and_then(|v| v.as_str()).unwrap_or("");
            let source = contract.get("source").and_then(|v| v.as_str()).unwrap_or("");
            let symbol = contract.get("symbol").and_then(|v| v.as_str()).unwrap_or("");
            let crate_root = dir.join(manifest).parent().unwrap_or(dir).to_path_buf();
            let source_path = dir.join(source);
            if let Ok(rel) = source_path.strip_prefix(&crate_root) {
                let rel = slash_path(rel);
                if !crate::util::is_public_api_source(&crate_root, &rel, symbol) {
                    return Err(format!(
                        "contract source {source} is not reachable through the public API module path"
                    ));
                }
            }
        }
        PackageKind::KaniContract => {
            let manifest = contract
                .pointer("/kani/manifest_path")
                .and_then(|v| v.as_str())
                .ok_or_else(|| "contract.json kani.manifest_path is required".to_string())?;
            safe_relative(dir, manifest, "kani.manifest_path")?;
            if !dir.join("upstream").is_dir() {
                return Err("upstream/ directory with the pinned source is required".into());
            }
            if dir.join("src/lib.rt").exists() {
                return Err("Kani packages must not also ship a Rattle src/lib.rt".into());
            }
        }
        PackageKind::RattleNative => {
            required.extend(["src/lib.rt", "specs/Lib.antt", "proofs/Lib.antt", "BUILD.bazel"]);
        }
    }
    for item in required {
        let path = dir.join(item);
        if !path.is_file() || fs::metadata(&path).map(|m| m.len() == 0).unwrap_or(true) {
            return Err(format!("required file is missing or empty: {item}"));
        }
    }
    Ok(format!(
        "{} layout with {} files, no symlinks or forbidden scripts/binaries",
        kind.as_str(),
        files.len()
    ))
}

fn check_paths(dir: &Path, kind: PackageKind, contract: &Value) -> Result<String, String> {
    let mut checked = 0usize;
    if kind != PackageKind::RattleNative {
        for key in ["archive", "manifest", "source"] {
            let value = contract
                .get(key)
                .and_then(|v| v.as_str())
                .ok_or_else(|| format!("contract.json: {key} is required"))?;
            safe_relative(dir, value, key)?;
            checked += 1;
        }
        let manifest = contract["manifest"].as_str().unwrap();
        let manifest_dir = dir.join(manifest).parent().unwrap_or(dir).to_path_buf();
        let files = contract
            .get("files")
            .and_then(|v| v.as_object())
            .ok_or_else(|| "contract.json: files must be an object".to_string())?;
        for key in files.keys() {
            let path = safe_relative(&manifest_dir, key, &format!("files[{key}]"))?;
            if !path.is_file() {
                return Err(format!("pinned file is missing: {key}"));
            }
            checked += 1;
        }
        if let Some(lock) = contract.pointer("/native_tests/lock_file").and_then(|v| v.as_str()) {
            safe_relative(dir, lock, "native_tests.lock_file")?;
            checked += 1;
        }
        if let Some(inv) = contract.pointer("/loop_adapter/invariant_file").and_then(|v| v.as_str()) {
            safe_relative(dir, inv, "loop_adapter.invariant_file")?;
            checked += 1;
        }
        if let Some(manifest) = contract.pointer("/kani/manifest_path").and_then(|v| v.as_str()) {
            safe_relative(dir, manifest, "kani.manifest_path")?;
            checked += 1;
        }
    }
    for key in ["archive", "manifest", "source", "crate_sha256", "source_sha256"] {
        if kind != PackageKind::RattleNative && contract.get(key).is_none() {
            return Err(format!("contract.json: missing {key}"));
        }
    }
    Ok(format!("{checked} pinned/referenced paths stay inside the package"))
}

fn check_manifest(kind: PackageKind, contract: &Value) -> Result<String, String> {
    match kind {
        PackageKind::RattleContract | PackageKind::KaniContract => {
            validate_contract(contract)?;
            let meaning = contract.pointer("/contract/meaning").and_then(|v| v.as_str()).unwrap_or("");
            if meaning.trim().is_empty() {
                return Err("contract.json: contract.meaning must be non-empty".into());
            }
            let rules = contract.pointer("/adaptation/rules").and_then(|v| v.as_array());
            if rules.map(|r| r.is_empty()).unwrap_or(true) {
                return Err("contract.json: adaptation.rules must be non-empty".into());
            }
            Ok("contract.v1 manifest, scope, contract, adaptation rules and pins are well-formed".into())
        }
        PackageKind::RattleNative => {
            validate_rattle_library(contract)?;
            Ok("rattle-library.v1 manifest, scope, properties and rattle target are well-formed".into())
        }
    }
}

fn check_license(contract: &Value) -> Result<String, String> {
    let value = contract
        .get("license")
        .and_then(|v| v.as_str())
        .ok_or_else(|| "contract.json: license is required".to_string())?;
    let tokens = license_tokens(value)?;
    Ok(format!("license {value:?} uses allowed tokens: {}", tokens.join(", ")))
}

fn check_pins(dir: &Path, kind: PackageKind, contract: &Value) -> Result<String, String> {
    match kind {
        PackageKind::RattleContract | PackageKind::KaniContract => {
            verify_contract(dir)?;
            if kind == PackageKind::KaniContract {
                crate::kani::validate_config(contract, dir)?;
            }
            Ok("archive, manifest, source, files, and native-test pins match SHA-256".into())
        }
        PackageKind::RattleNative => {
            if contract.get("crate_sha256").is_some() || contract.get("source_sha256").is_some() {
                return Err("rattle-native packages must not carry upstream crate pins".into());
            }
            Ok("rattle-native package has no upstream pin (source lives in the package)".into())
        }
    }
}

fn check_generated(dir: &Path, kind: PackageKind, contract: &Value) -> Result<String, String> {
    if kind == PackageKind::RattleNative || kind == PackageKind::KaniContract {
        return Ok("generator not applicable to this package kind".into());
    }
    let stem = dir
        .file_name()
        .and_then(|name| name.to_str())
        .ok_or_else(|| "cannot determine package directory name".to_string())?;
    let tmp_parent = std::env::temp_dir().join(format!(
        "dp-contribution-{}-{}",
        std::process::id(),
        SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0)
    ));
    let tmp = tmp_parent.join(stem);
    let result = (|| -> Result<String, String> {
        copy_dir_excluding(dir, &tmp, &["out"])?;
        generate_package(&tmp)?;
        let mut checked = 0usize;
        for rel in [
            "src/lib.rt".to_string(),
            format!("out/{stem}.rt"),
            format!("out/{stem}.proofslop.json"),
        ] {
            let current = dir.join(&rel);
            let generated = tmp.join(&rel);
            if !current.is_file() {
                return Err(format!("generated file is missing from package: {rel}"));
            }
            let current_bytes = fs::read(&current).map_err(|e| format!("read {rel}: {e}"))?;
            let generated_bytes = fs::read(&generated).map_err(|e| format!("read generated {rel}: {e}"))?;
            if current_bytes != generated_bytes {
                return Err(format!(
                    "generated file is stale: {rel}; run dp generate {stem} and commit the result"
                ));
            }
            checked += 1;
        }
        let _ = contract;
        Ok(format!("{checked} generated files match fresh generation in an isolated copy"))
    })();
    let _ = fs::remove_dir_all(&tmp_parent);
    result
}

fn scan_stale(dir: &Path) -> Result<(), String> {
    let out = dir.join("out");
    if !out.is_dir() {
        return Ok(());
    }
    for entry in fs::read_dir(&out).map_err(|e| e.to_string())?.flatten() {
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) != Some("json") {
            continue;
        }
        let Ok(raw) = fs::read_to_string(&path) else { continue };
        let Ok(report) = serde_json::from_str::<Value>(&raw) else { continue };
        if report.get("stale").and_then(|v| v.as_bool()) == Some(true) {
            let name = path.file_name().and_then(|n| n.to_str()).unwrap_or("out/*.json");
            let reason = report
                .get("stale_reason")
                .and_then(|v| v.as_str())
                .unwrap_or("stale report");
            return Err(format!("{name} is marked stale: {reason}"));
        }
    }
    Ok(())
}

fn check_evidence(
    dir: &Path,
    relative: &str,
    kind: PackageKind,
    contract: &Value,
) -> Result<String, String> {
    scan_stale(dir)?;
    match kind {
        PackageKind::KaniContract => {
            let path = dir.join("out/kani.json");
            if !path.is_file() {
                return Err("out/kani.json is missing; run dp verify --package <dir> --backend kani".into());
            }
            let report: Value = serde_json::from_str(&read_text(&path)?).map_err(|e| e.to_string())?;
            if report.get("schema").and_then(|v| v.as_str()) != Some("definitely-proved.kani.v1") {
                return Err("out/kani.json has an unsupported schema".into());
            }
            if report.get("package").and_then(|v| v.as_str()) != Some(relative) {
                return Err("out/kani.json package path does not match this package".into());
            }
            if report.get("status").and_then(|v| v.as_str()) != Some("verified")
                || report.get("evidence_status").and_then(|v| v.as_str()) != Some("model_checked")
            {
                return Err("out/kani.json is not verified/model_checked".into());
            }
            let expected: BTreeSet<String> = contract
                .pointer("/kani/harnesses")
                .and_then(|v| v.as_array())
                .map(|items| {
                    items
                        .iter()
                        .filter_map(|item| item.as_str().map(str::to_string))
                        .collect()
                })
                .unwrap_or_default();
            let actual: BTreeSet<String> = report
                .get("harnesses")
                .and_then(|v| v.as_array())
                .map(|items| {
                    items
                        .iter()
                        .filter_map(|item| item.get("name").and_then(|n| n.as_str()).map(str::to_string))
                        .collect()
                })
                .unwrap_or_default();
            if expected != actual {
                return Err("out/kani.json harness set does not match contract.json kani.harnesses".into());
            }
            let harnesses = report
                .get("harnesses")
                .and_then(|v| v.as_array())
                .ok_or_else(|| "out/kani.json harnesses are missing".to_string())?;
            if harnesses.is_empty()
                || harnesses
                    .iter()
                    .any(|item| item.get("status").and_then(|v| v.as_str()) != Some("verified"))
            {
                return Err("out/kani.json contains a non-verified harness".into());
            }
            Ok(format!("out/kani.json verified {} harness(es) for {relative}", harnesses.len()))
        }
        PackageKind::RattleContract | PackageKind::RattleNative => {
            let path = dir.join("out/verify.json");
            if !path.is_file() {
                return Err("out/verify.json is missing; run dp verify --package <dir> --rattle-dir <dir>".into());
            }
            let report: Value = serde_json::from_str(&read_text(&path)?).map_err(|e| e.to_string())?;
            if report.get("schema").and_then(|v| v.as_str()) != Some("definitely-proved.package-verification.v1") {
                return Err("out/verify.json has an unsupported schema".into());
            }
            if report.get("package").and_then(|v| v.as_str()) != Some(relative) {
                return Err("out/verify.json package path does not match this package".into());
            }
            if report.pointer("/build/status").and_then(|v| v.as_str()) != Some("accepted")
                || report.pointer("/build/category").and_then(|v| v.as_str()) != Some("theorem_verified")
            {
                return Err("out/verify.json is not accepted/theorem_verified".into());
            }
            if report.pointer("/compiler/rattle_commit").and_then(|v| v.as_str()) != Some(RATTLE_COMMIT)
                || report.pointer("/compiler/rattle_binary_sha256").and_then(|v| v.as_str())
                    != Some(RATTLE_BINARY_SHA256)
            {
                return Err("out/verify.json was produced by a different Rattle toolchain than the registry pin".into());
            }
            if let Some(app) = report.get("app") {
                if !app.is_null() && app.get("status").and_then(|v| v.as_str()) != Some("accepted") {
                    return Err("out/verify.json consumer app was not accepted".into());
                }
            }
            let crate_name = contract.get("crate").and_then(|v| v.as_str()).unwrap_or("");
            let version = contract.get("version").and_then(|v| v.as_str()).unwrap_or("");
            if report.pointer("/contract/crate").and_then(|v| v.as_str()) != Some(crate_name)
                || report.pointer("/contract/version").and_then(|v| v.as_str()) != Some(version)
            {
                return Err("out/verify.json contract pin does not match contract.json".into());
            }
            if kind == PackageKind::RattleContract {
                let stem = dir
                    .file_name()
                    .and_then(|name| name.to_str())
                    .ok_or_else(|| "cannot determine package directory name".to_string())?;
                let bounded_path = dir.join("out").join(format!("{stem}.proofslop.json"));
                if !bounded_path.is_file() {
                    return Err(format!(
                        "out/{stem}.proofslop.json is missing; run dp generate {relative}"
                    ));
                }
                let bounded: Value =
                    serde_json::from_str(&read_text(&bounded_path)?).map_err(|e| e.to_string())?;
                if bounded.get("sha256").and_then(|v| v.as_str())
                    != contract.get("source_sha256").and_then(|v| v.as_str())
                {
                    return Err("bounded report sha256 does not match contract.json source_sha256".into());
                }
                if bounded.get("failure").map(|v| !v.is_null()).unwrap_or(false) {
                    return Err("bounded report records a contract failure witness".into());
                }
                let rows = bounded
                    .get("rows")
                    .and_then(|v| v.as_array())
                    .ok_or_else(|| "bounded report rows are missing".to_string())?;
                if rows.is_empty() {
                    return Err("bounded report has no mutation rows".into());
                }
                let killed = rows
                    .iter()
                    .filter(|row| row.get("status").and_then(|v| v.as_str()) == Some("killed"))
                    .count();
                if killed == 0 {
                    return Err("bounded report has no killed mutants".into());
                }
                if let Some(row) = rows
                    .iter()
                    .find(|row| matches!(row.get("status").and_then(|v| v.as_str()), Some("survived")))
                {
                    let id = row.get("code").and_then(|v| v.as_str()).unwrap_or("mutant");
                    return Err(format!(
                        "bounded report contains surviving mutant {id}; strengthen the contract"
                    ));
                }
                Ok(format!(
                    "out/verify.json theorem_verified + bounded report ({killed} killed mutants) for {relative}"
                ))
            } else {
                Ok(format!("out/verify.json theorem_verified for native package {relative}"))
            }
        }
    }
}

fn registry_pins(root: &Path) -> Result<BTreeMap<String, Vec<String>>, String> {
    let mut by_pin: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for sub in ["contracts", "rattle-libs"] {
        let base = root.join(sub);
        if !base.is_dir() {
            continue;
        }
        for entry in fs::read_dir(&base).map_err(|e| e.to_string())?.flatten() {
            let dir = entry.path();
            let path = dir.join("contract.json");
            if !path.is_file() {
                continue;
            }
            let contract: Value = serde_json::from_str(&read_text(&path)?).map_err(|e| e.to_string())?;
            let name = entry.file_name().to_string_lossy().to_string();
            if let (Some(crate_name), Some(version)) = (
                contract.get("crate").and_then(|v| v.as_str()),
                contract.get("version").and_then(|v| v.as_str()),
            ) {
                by_pin
                    .entry(format!("{crate_name}@{version}"))
                    .or_default()
                    .push(format!("{sub}/{name}"));
            }
        }
    }
    Ok(by_pin)
}

fn check_registry(
    dir: &Path,
    root: &Path,
    relative: &str,
    kind: PackageKind,
    contract: &Value,
) -> Result<String, String> {
    let crate_name = contract.get("crate").and_then(|v| v.as_str()).unwrap_or("");
    let version = contract.get("version").and_then(|v| v.as_str()).unwrap_or("");
    let pin = format!("{crate_name}@{version}");
    let pins = registry_pins(root)?;
    if let Some(dirs) = pins.get(&pin) {
        if dirs.len() > 1 {
            return Err(format!(
                "registry pin collision for {pin}: {}; each crate@version must have one package",
                dirs.join(", ")
            ));
        }
    }
    if kind == PackageKind::RattleNative {
        if let Some(deps) = contract.pointer("/rattle/dependencies").and_then(|v| v.as_array()) {
            for dep in deps {
                let dep = dep.as_str().unwrap_or("");
                if !pins.contains_key(dep) {
                    return Err(format!("rattle dependency {dep:?} is not present in the registry"));
                }
            }
        }
    }
    let index_path = root.join("index.json");
    if !index_path.is_file() {
        return Err("index.json is missing; run dp index".into());
    }
    let index: Value = serde_json::from_str(&read_text(&index_path)?).map_err(|e| e.to_string())?;
    let entries = index
        .get("contracts")
        .and_then(|v| v.as_array())
        .ok_or_else(|| "index.json has no contracts array".to_string())?;
    let entry = entries
        .iter()
        .find(|entry| entry.get("package").and_then(|v| v.as_str()) == Some(relative))
        .ok_or_else(|| format!("package {relative} is missing from index.json; run dp index"))?;
    for key in ["crate", "version"] {
        let expected = contract.get(key).and_then(|v| v.as_str()).unwrap_or("");
        if entry.get(key).and_then(|v| v.as_str()) != Some(expected) {
            return Err(format!("index.json entry {relative} has stale {key}; run dp index"));
        }
    }
    if entry.pointer("/evidence/stale").and_then(|v| v.as_bool()) == Some(true) {
        return Err(format!("index.json entry {relative} is stale; run dp index"));
    }
    let _ = dir;
    Ok(format!("{pin} is unique and present in index.json"))
}

fn append_check(items: &mut CheckList, id: &str, result: Result<String, String>) {
    match result {
        Ok(detail) => items.pass(id, detail),
        Err(detail) => items.fail(id, detail),
    }
}

fn package_report(
    dir: &Path,
    root: &Path,
    replay_rattle: Option<&Path>,
    replay_kani: bool,
) -> Value {
    let mut checks = CheckList::new();
    let canonical_root = root.canonicalize().unwrap_or_else(|_| root.to_path_buf());
    let canonical_dir = match dir.canonicalize() {
        Ok(path) => path,
        Err(error) => {
            checks.fail("layout", format!("package directory does not exist: {error}"));
            return json!({
                "package": slash_path(dir),
                "kind": "unknown",
                "status": "rejected",
                "checks": checks.items,
            });
        }
    };
    let relative = canonical_dir
        .strip_prefix(&canonical_root)
        .map(slash_path)
        .unwrap_or_else(|_| slash_path(&canonical_dir));
    if !canonical_dir.starts_with(&canonical_root) {
        checks.fail("layout", "package directory must live inside the repository root".to_string());
        return json!({"package": relative, "kind": "unknown", "status": "rejected", "checks": checks.items});
    }
    let contract_path = canonical_dir.join("contract.json");
    let contract: Value = match read_text(&contract_path)
        .and_then(|raw| serde_json::from_str(&raw).map_err(|e| format!("contract.json: {e}")))
    {
        Ok(contract) => contract,
        Err(error) => {
            checks.fail("manifest", error);
            return json!({"package": relative, "kind": "unknown", "status": "rejected", "checks": checks.items});
        }
    };
    let schema = contract.get("schema").and_then(|v| v.as_str()).unwrap_or("");
    let adapter = contract.get("adapter").and_then(|v| v.as_str());
    let kind = if schema == "definitely-proved.rattle-library.v1" {
        PackageKind::RattleNative
    } else if adapter == Some("kani") {
        PackageKind::KaniContract
    } else {
        PackageKind::RattleContract
    };
    append_check(&mut checks, "layout", check_layout(&canonical_dir, &relative, kind, &contract));
    append_check(&mut checks, "paths", check_paths(&canonical_dir, kind, &contract));
    append_check(&mut checks, "manifest", check_manifest(kind, &contract));
    append_check(&mut checks, "license", check_license(&contract));
    append_check(&mut checks, "pins", check_pins(&canonical_dir, kind, &contract));
    append_check(&mut checks, "generated", check_generated(&canonical_dir, kind, &contract));

    let mut replay_requested = false;
    match kind {
        PackageKind::KaniContract if replay_kani => {
            replay_requested = true;
            match crate::kani::verify_package_at(&canonical_dir, &relative) {
                Ok(report) if report.get("status").and_then(|v| v.as_str()) == Some("verified") => {
                    checks.pass("replay", "Kani replay verified all configured harnesses");
                }
                Ok(_) => checks.fail("replay", "Kani replay did not verify every harness"),
                Err(error) => checks.fail("replay", error),
            }
        }
        PackageKind::KaniContract => checks.skip("replay", "Kani replay not requested"),
        PackageKind::RattleContract | PackageKind::RattleNative if replay_rattle.is_some() => {
            replay_requested = true;
            let rattle_dir = replay_rattle.unwrap();
            match crate::rattle::verify_package_at(&canonical_dir, &canonical_root, rattle_dir, None) {
                Ok(report)
                    if report.pointer("/build/status").and_then(|v| v.as_str()) == Some("accepted")
                        && (report.get("app").map(|v| v.is_null()).unwrap_or(true)
                            || report.pointer("/app/status").and_then(|v| v.as_str()) == Some("accepted")) =>
                {
                    if kind == PackageKind::RattleContract && adapter == Some("ast") {
                        match crate::checks::check_ast_contract(&canonical_root, &relative, rattle_dir) {
                            Ok(()) => checks.pass("replay", "Rattle replay + AST mutation check passed"),
                            Err(error) => checks.fail("replay", error),
                        }
                    } else {
                        checks.pass("replay", "Rattle replay proof accepted");
                    }
                }
                Ok(_) => checks.fail("replay", "Rattle replay was not accepted"),
                Err(error) => checks.fail("replay", error),
            }
        }
        PackageKind::RattleContract | PackageKind::RattleNative => {
            checks.skip("replay", "Rattle replay not requested");
        }
    }
    if !replay_requested && kind != PackageKind::KaniContract {
        // Keep a single replay entry; skipped is informational, not a failure.
    }
    append_check(&mut checks, "evidence", check_evidence(&canonical_dir, &relative, kind, &contract));
    append_check(
        &mut checks,
        "registry",
        check_registry(&canonical_dir, &canonical_root, &relative, kind, &contract),
    );
    let rejected = checks.has_failures();
    let _ = (replay_kani, replay_rattle);
    json!({
        "package": relative,
        "kind": kind.as_str(),
        "status": if rejected { "rejected" } else { "accepted" },
        "checks": checks.items,
        "human_review": HUMAN_REVIEW,
    })
}

pub fn check_package(
    dir: &Path,
    root: &Path,
    replay_rattle: Option<&Path>,
    replay_kani: bool,
) -> Value {
    package_report(dir, root, replay_rattle, replay_kani)
}

fn all_package_dirs(root: &Path) -> Result<Vec<PathBuf>, String> {
    let mut dirs = Vec::new();
    for sub in ["contracts", "rattle-libs"] {
        let base = root.join(sub);
        if !base.is_dir() {
            continue;
        }
        for entry in fs::read_dir(&base).map_err(|e| e.to_string())?.flatten() {
            let dir = entry.path();
            if dir.is_dir() && dir.join("contract.json").is_file() {
                dirs.push(dir);
            }
        }
    }
    dirs.sort();
    Ok(dirs)
}

pub fn cmd_check_contribution(args: &[String]) -> Result<(), String> {
    let (positional, flags, switches) = crate::parse_flags(args);
    let root = project_root();
    let dirs = if switches.iter().any(|s| s == "--all") {
        if !positional.is_empty() {
            return Err("check-contribution takes either --all or package directories".into());
        }
        all_package_dirs(&root)?
    } else if positional.is_empty() {
        return Err(
            "check-contribution needs <package-dir>... or --all [--replay-rattle --rattle-dir <dir>] [--replay-kani] [--json]".into(),
        );
    } else {
        positional.iter().map(PathBuf::from).collect()
    };
    let json_output = switches.iter().any(|s| s == "--json");
    let replay_kani = switches.iter().any(|s| s == "--replay-kani");
    let replay_rattle = switches.iter().any(|s| s == "--replay-rattle");
    let rattle_dir = flags.get("rattle-dir").map(PathBuf::from);
    if replay_rattle && rattle_dir.is_none() {
        return Err("--replay-rattle needs --rattle-dir <dir>".into());
    }
    let mut reports = Vec::new();
    let mut accepted = 0usize;
    let mut rejected = 0usize;
    for dir in &dirs {
        let report = check_package(
            dir,
            &root,
            if replay_rattle { rattle_dir.as_deref() } else { None },
            replay_kani,
        );
        if report["status"] == "accepted" {
            accepted += 1;
        } else {
            rejected += 1;
        }
        if !json_output {
            let package = report["package"].as_str().unwrap_or("<unknown>");
            let status = report["status"].as_str().unwrap_or("rejected");
            println!("{package}: {}", status.to_uppercase());
            for check in report["checks"].as_array().into_iter().flatten() {
                let id = check["id"].as_str().unwrap_or("");
                let state = check["status"].as_str().unwrap_or("");
                let detail = check["detail"].as_str().unwrap_or("");
                if state == "fail" {
                    println!("  {id}: {state}: {detail}");
                }
            }
        }
        reports.push(report);
    }
    let output = json!({
        "schema": "definitely-proved.contribution-check.v1",
        "packages": reports,
        "summary": {"total": dirs.len(), "accepted": accepted, "rejected": rejected},
        "human_review": {"required": true, "checklist": HUMAN_REVIEW},
    });
    if json_output {
        println!("{}", serde_json::to_string_pretty(&output).unwrap());
    } else {
        println!(
            "Contribution check: packages={} accepted={accepted} rejected={rejected}",
            dirs.len()
        );
    }
    if rejected > 0 {
        return Err(format!("{rejected} package(s) rejected by contribution gate"));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn license_allowlist_accepts_known_spdx_expressions() {
        for value in ["MIT", "MIT/Apache-2.0", "MIT OR Apache-2.0", "BSD-2-Clause", "Apache-2.0/MIT"] {
            assert!(license_tokens(value).is_ok(), "expected allowlist to accept {value}");
        }
        assert!(license_tokens("GPL-3.0-only").is_err());
        assert!(license_tokens("").is_err());
    }

    #[test]
    fn safe_relative_rejects_escape_paths() {
        let tmp = std::env::temp_dir().join(format!(
            "dp-contrib-test-{}-{}",
            std::process::id(),
            SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos()
        ));
        fs::create_dir_all(tmp.join("sub")).unwrap();
        fs::write(tmp.join("sub/file.txt"), "ok").unwrap();
        assert!(safe_relative(&tmp, "sub/file.txt", "file").is_ok());
        assert!(safe_relative(&tmp, "../outside", "file").is_err());
        assert!(safe_relative(&tmp, "/etc/passwd", "file").is_err());
        let _ = fs::remove_dir_all(&tmp);
    }

    #[test]
    fn rattle_library_manifest_requires_properties_and_target() {
        let contract = json!({
            "schema": "definitely-proved.rattle-library.v1",
            "crate": "demo", "version": "0.1.0", "license": "Apache-2.0", "symbol": "demo",
            "scope": {"kind": "crate", "symbol": "demo"},
            "contract": {"meaning": "demo invariant"},
            "properties": [{"id": "p", "meaning": "demo property"}],
            "rattle": {"target": "demo"}
        });
        assert!(validate_rattle_library(&contract).is_ok());
        let mut bad = contract.clone();
        bad["properties"] = json!([]);
        assert!(validate_rattle_library(&bad).is_err());
    }
}
