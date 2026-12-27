use crate::evidence::{classify_result, EvidenceMethod, EvidenceStatus};
use serde_json::{json, Value};
use std::collections::{BTreeMap, BTreeSet, HashMap};
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LockedPackage {
    pub name: String,
    pub version: String,
    pub source: Option<String>,
    pub checksum: Option<String>,
}

pub fn parse_cargo_lock(text: &str) -> Result<Vec<LockedPackage>, String> {
    let mut packages = Vec::new();
    let mut current: Option<LockedPackage> = None;
    for (index, raw) in text.lines().enumerate() {
        let line = raw.trim();
        if line == "[[package]]" {
            if let Some(package) = current.take() {
                packages.push(package);
            }
            current = Some(LockedPackage {
                name: String::new(),
                version: String::new(),
                source: None,
                checksum: None,
            });
            continue;
        }
        let Some(package) = current.as_mut() else { continue };
        if line.starts_with('[') {
            if let Some(package) = current.take() {
                packages.push(package);
            }
            continue;
        }
        let Some((key, value)) = line.split_once('=') else { continue };
        let key = key.trim();
        let value = value.trim();
        let string_value = || -> Result<String, String> {
            value
                .strip_prefix('"')
                .and_then(|v| v.strip_suffix('"'))
                .map(str::to_string)
                .ok_or_else(|| format!("Cargo.lock line {}: expected quoted string", index + 1))
        };
        match key {
            "name" => package.name = string_value()?,
            "version" => package.version = string_value()?,
            "source" => package.source = Some(string_value()?),
            "checksum" => package.checksum = Some(string_value()?),
            _ => {}
        }
    }
    if let Some(package) = current {
        packages.push(package);
    }
    for package in &packages {
        if package.name.is_empty() || package.version.is_empty() {
            return Err("Cargo.lock package is missing name or version".into());
        }
    }
    Ok(packages)
}

#[derive(Debug, Clone)]
pub struct ConsumerProperty {
    pub package: String,
    pub version: String,
    pub property: String,
    pub status: EvidenceStatus,
    pub method: String,
    pub verification_mode: String,
    pub scope: Option<String>,
    pub detail: String,
    pub witness: Option<Value>,
}

fn contract_properties(entry: &Value) -> Vec<Value> {
    if let Some(items) = entry.get("properties").and_then(|v| v.as_array()) {
        if !items.is_empty() {
            return items.clone();
        }
    }
    vec![json!({
        "id": entry.get("symbol").cloned().unwrap_or(Value::Null),
        "meaning": entry.pointer("/contract/meaning").cloned().unwrap_or(Value::Null)
    })]
}

fn property_label(property: &Value) -> String {
    property
        .get("meaning")
        .and_then(|v| v.as_str())
        .or_else(|| property.get("id").and_then(|v| v.as_str()))
        .unwrap_or("contract")
        .to_string()
}

fn is_crates_io_source(source: Option<&str>) -> bool {
    let Some(source) = source else { return false };
    source.starts_with("registry+https://github.com/rust-lang/crates.io-index")
        || source.starts_with("sparse+https://index.crates.io/")
}

fn identity_problem(
    package: &LockedPackage,
    entry: &Value,
    mode: &str,
) -> Option<ConsumerProperty> {
    let scope = entry.pointer("/scope/note").and_then(|v| v.as_str()).map(str::to_string);
    if !is_crates_io_source(package.source.as_deref()) {
        return Some(ConsumerProperty {
            package: package.name.clone(),
            version: package.version.clone(),
            property: "source identity".into(),
            status: EvidenceStatus::Unchecked,
            method: "none".into(),
            verification_mode: mode.into(),
            scope,
            detail: format!(
                "source identity unconfirmed: Cargo.lock source is {:?}, expected a crates.io registry source",
                package.source
            ),
            witness: None,
        });
    }
    let Some(actual) = package.checksum.as_deref() else {
        return Some(ConsumerProperty {
            package: package.name.clone(),
            version: package.version.clone(),
            property: "source identity".into(),
            status: EvidenceStatus::Unchecked,
            method: "none".into(),
            verification_mode: mode.into(),
            scope,
            detail: "source identity unconfirmed: Cargo.lock has no package checksum".into(),
            witness: None,
        });
    };
    let Some(expected) = entry.pointer("/pin/crate_sha256").and_then(|v| v.as_str()) else {
        return Some(ConsumerProperty {
            package: package.name.clone(),
            version: package.version.clone(),
            property: "source identity".into(),
            status: EvidenceStatus::Unchecked,
            method: "none".into(),
            verification_mode: mode.into(),
            scope,
            detail: "source identity unconfirmed: contract has no crate_sha256 pin".into(),
            witness: None,
        });
    };
    if actual != expected {
        return Some(ConsumerProperty {
            package: package.name.clone(),
            version: package.version.clone(),
            property: "source identity".into(),
            status: EvidenceStatus::Stale,
            method: "none".into(),
            verification_mode: mode.into(),
            scope,
            detail: format!(
                "crate checksum mismatch: Cargo.lock {actual}, contract {expected}; reverification required"
            ),
            witness: None,
        });
    }
    None
}

fn harness_result(
    entry: &Value,
    property: &Value,
    local_report: Option<&Value>,
    base_status: EvidenceStatus,
    allow_registry: bool,
) -> Option<(EvidenceStatus, String)> {
    let harness = property.get("harness").and_then(|v| v.as_str())?;
    let value = if let Some(report) = local_report {
        let found = report
            .get("harnesses")
            .and_then(|v| v.as_array())
            .and_then(|items| {
                items
                    .iter()
                    .find(|h| h.get("name").and_then(|v| v.as_str()) == Some(harness))
            });
        match found {
            Some(value) => value,
            None => {
                return Some((
                    EvidenceStatus::Unchecked,
                    format!("Kani harness {harness} missing from local Kani report"),
                ))
            }
        }
    } else if allow_registry
        && matches!(base_status, EvidenceStatus::ModelChecked | EvidenceStatus::Failed)
    {
        let found = entry
            .pointer("/evidence/kani/harnesses")
            .and_then(|v| v.as_array())
            .and_then(|items| {
                items
                    .iter()
                    .find(|h| h.get("name").and_then(|v| v.as_str()) == Some(harness))
            });
        match found {
            Some(value) => value,
            None => {
                return Some((
                    EvidenceStatus::Unchecked,
                    format!("Kani harness {harness} missing from registry Kani evidence"),
                ))
            }
        }
    } else {
        return None;
    };
    let raw = value.get("status").and_then(|v| v.as_str()).unwrap_or("tool_error");
    Some((
        classify_result(EvidenceMethod::Kani, raw, None),
        format!("Kani harness {harness}: {raw}"),
    ))
}

fn allows_known_failure_witness(status: EvidenceStatus) -> bool {
    status != EvidenceStatus::Stale
}

fn push_contract_properties(
    results: &mut Vec<ConsumerProperty>,
    package: &LockedPackage,
    entry: &Value,
    status: EvidenceStatus,
    method: &str,
    verification_mode: &str,
    detail: &str,
    kani_report: Option<&Value>,
) {
    let scope = entry.pointer("/scope/note").and_then(|v| v.as_str()).map(str::to_string);
    for property in contract_properties(entry) {
        if property.get("known_failure").and_then(|v| v.as_bool()) == Some(true)
            && allows_known_failure_witness(status)
        {
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property: property_label(&property),
                status: EvidenceStatus::Failed,
                method: "witness".into(),
                verification_mode: "attested".into(),
                scope: scope.clone(),
                detail: property
                    .get("detail")
                    .and_then(|v| v.as_str())
                    .unwrap_or("known counterexample recorded in contract")
                    .to_string(),
                witness: property.get("witness").cloned(),
            });
        } else if let Some((harness_status, harness_detail)) =
            harness_result(entry, &property, kani_report, status, verification_mode == "attested")
        {
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property: property_label(&property),
                status: harness_status,
                method: "kani".into(),
                verification_mode: verification_mode.into(),
                scope: scope.clone(),
                detail: harness_detail,
                witness: None,
            });
        } else {
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property: property_label(&property),
                status,
                method: method.into(),
                verification_mode: verification_mode.into(),
                scope: scope.clone(),
                detail: detail.into(),
                witness: None,
            });
        }
    }
}

fn attested_base(entry: &Value) -> (EvidenceStatus, String, String) {
    if entry.pointer("/evidence/stale").and_then(|v| v.as_bool()) == Some(true) {
        return (
            EvidenceStatus::Stale,
            "none".into(),
            format!(
                "contract evidence marked stale: {}",
                entry
                    .pointer("/evidence/stale_reason")
                    .and_then(|v| v.as_str())
                    .unwrap_or("source pin changed")
            ),
        );
    }
    if let Some(kani) = entry.pointer("/evidence/kani") {
        let raw = kani.get("status").and_then(|v| v.as_str()).unwrap_or("not_run");
        let status = classify_result(EvidenceMethod::Kani, raw, None);
        let detail = if status == EvidenceStatus::ModelChecked {
            "harness properties model-checked by Kani".to_string()
        } else {
            format!("kani result: {raw}")
        };
        return (status, "kani".into(), detail);
    }
    if let Some(rattle) = entry.pointer("/evidence/rattle") {
        let raw = rattle
            .get("original_status")
            .and_then(|v| v.as_str())
            .unwrap_or("not_run");
        let category = rattle
            .get("original_category")
            .and_then(|v| v.as_str())
            .or_else(|| rattle.get("negative_category").and_then(|v| v.as_str()));
        let status = classify_result(EvidenceMethod::Rattle, raw, category);
        let detail = if status == EvidenceStatus::Proved {
            "contract proof accepted by Rattle".to_string()
        } else {
            format!("rattle result: {raw}")
        };
        return (status, "rattle".into(), detail);
    }
    (
        EvidenceStatus::Unchecked,
        "none".into(),
        "contract has no recorded verifier result".into(),
    )
}

fn find_candidates<'a>(by_crate: &HashMap<&str, Vec<&'a Value>>, name: &str) -> Vec<&'a Value> {
    by_crate.get(name).cloned().unwrap_or_default()
}

fn select_exact<'a>(candidates: &[&'a Value], version: &str) -> Option<&'a Value> {
    candidates
        .iter()
        .copied()
        .find(|entry| entry.get("version").and_then(|v| v.as_str()) == Some(version))
}

pub fn evaluate(
    locked: &[LockedPackage],
    index: &Value,
) -> Result<Vec<ConsumerProperty>, String> {
    let contracts = index
        .get("contracts")
        .and_then(|v| v.as_array())
        .ok_or_else(|| "index.json: contracts array is missing".to_string())?;
    let mut by_crate: HashMap<&str, Vec<&Value>> = HashMap::new();
    for entry in contracts {
        if let Some(name) = entry.get("crate").and_then(|v| v.as_str()) {
            by_crate.entry(name).or_default().push(entry);
        }
    }
    let mut packages = locked.to_vec();
    packages.sort_by(|a, b| (&a.name, &a.version).cmp(&(&b.name, &b.version)));
    let mut results = Vec::new();
    for package in &packages {
        let candidates = find_candidates(&by_crate, &package.name);
        if candidates.is_empty() {
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property: "contract coverage".into(),
                status: EvidenceStatus::Unchecked,
                method: "none".into(),
                verification_mode: "attested".into(),
                scope: None,
                detail: "no contract for this crate".into(),
                witness: None,
            });
            continue;
        }
        let Some(entry) = select_exact(&candidates, &package.version) else {
            let versions: Vec<String> = candidates
                .iter()
                .filter_map(|e| e.get("version").and_then(|v| v.as_str()).map(str::to_string))
                .collect();
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property: "contract coverage".into(),
                status: EvidenceStatus::Stale,
                method: "none".into(),
                verification_mode: "attested".into(),
                scope: None,
                detail: format!(
                    "no contract for version {}; pinned versions: {}",
                    package.version,
                    versions.join(", ")
                ),
                witness: None,
            });
            continue;
        };
        if let Some(problem) = identity_problem(package, entry, "attested") {
            results.push(problem);
            continue;
        }
        let (status, method, detail) = attested_base(entry);
        push_contract_properties(&mut results, package, entry, status, &method, "attested", &detail, None);
    }
    Ok(results)
}

pub fn evaluate_local(
    locked: &[LockedPackage],
    index: &Value,
    registry_root: &Path,
    mode: &str,
    rattle_dir: Option<&Path>,
) -> Result<Vec<ConsumerProperty>, String> {
    let contracts = index
        .get("contracts")
        .and_then(|v| v.as_array())
        .ok_or_else(|| "index.json: contracts array is missing".to_string())?;
    let mut by_crate: HashMap<&str, Vec<&Value>> = HashMap::new();
    for entry in contracts {
        if let Some(name) = entry.get("crate").and_then(|v| v.as_str()) {
            by_crate.entry(name).or_default().push(entry);
        }
    }
    let mut packages = locked.to_vec();
    packages.sort_by(|a, b| (&a.name, &a.version).cmp(&(&b.name, &b.version)));
    let mut results = Vec::new();
    for package in &packages {
        let candidates = find_candidates(&by_crate, &package.name);
        if candidates.is_empty() {
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property: "contract coverage".into(),
                status: EvidenceStatus::Unchecked,
                method: "none".into(),
                verification_mode: mode.into(),
                scope: None,
                detail: "no contract for this crate".into(),
                witness: None,
            });
            continue;
        }
        let Some(entry) = select_exact(&candidates, &package.version) else {
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property: "contract coverage".into(),
                status: EvidenceStatus::Stale,
                method: "none".into(),
                verification_mode: mode.into(),
                scope: None,
                detail: format!("no contract for version {}", package.version),
                witness: None,
            });
            continue;
        };
        if let Some(problem) = identity_problem(package, entry, mode) {
            results.push(problem);
            continue;
        }
        let package_rel = entry.get("package").and_then(|v| v.as_str()).unwrap_or("");
        let pkg_dir = registry_root.join(package_rel);
        if package_rel.is_empty() || !pkg_dir.join("contract.json").is_file() {
            push_contract_properties(
                &mut results,
                package,
                entry,
                EvidenceStatus::Unchecked,
                "none",
                mode,
                &format!(
                    "local verification unavailable: contract package directory {package_rel:?} not found under registry root"
                ),
                None,
            );
            continue;
        }
        let contract: Value = serde_json::from_str(
            &fs::read_to_string(pkg_dir.join("contract.json"))
                .map_err(|e| format!("read {}: {e}", pkg_dir.join("contract.json").display()))?,
        )
        .map_err(|e| e.to_string())?;
        let adapter = contract
            .get("adapter")
            .and_then(|v| v.as_str())
            .unwrap_or("ast");
        if adapter == "kani" {
            let (status, detail, report) = match crate::kani::verify_package_at(&pkg_dir, package_rel) {
                Ok(report) => {
                    let raw = report.get("status").and_then(|v| v.as_str()).unwrap_or("tool_error");
                    (
                        classify_result(EvidenceMethod::Kani, raw, None),
                        format!("local Kani result: {raw}"),
                        Some(report),
                    )
                }
                Err(error) => (
                    EvidenceStatus::ToolError,
                    format!("local Kani setup error: {error}"),
                    None,
                ),
            };
            push_contract_properties(
                &mut results,
                package,
                entry,
                status,
                "kani",
                "local",
                &detail,
                report.as_ref(),
            );
            continue;
        }
        let Some(rattle_path) = rattle_dir else {
            if mode == "replay" {
                return Err("--mode replay requires --rattle-dir".into());
            }
            push_contract_properties(
                &mut results,
                package,
                entry,
                EvidenceStatus::Unchecked,
                "rattle",
                "local",
                "Rattle proof requires --mode replay --rattle-dir",
                None,
            );
            continue;
        };
        let (status, detail) = match crate::rattle::verify_package_at(&pkg_dir, registry_root, rattle_path, None) {
            Ok(report) => {
                let build = &report["build"];
                let raw = build.get("status").and_then(|v| v.as_str()).unwrap_or("tool_error");
                let category = build.get("category").and_then(|v| v.as_str());
                (
                    classify_result(EvidenceMethod::Rattle, raw, category),
                    format!("local Rattle replay: {raw} / {}", category.unwrap_or("")),
                )
            }
            Err(error) => (EvidenceStatus::ToolError, format!("local Rattle replay error: {error}")),
        };
        push_contract_properties(&mut results, package, entry, status, "rattle", "replay", &detail, None);
    }
    Ok(results)
}

fn fetch_text(url: &str) -> Result<String, String> {
    let response = ureq::get(url)
        .set("User-Agent", "definitely-proved consumer registry")
        .call()
        .map_err(|e| format!("request {url} failed: {e}"))?;
    response
        .into_string()
        .map_err(|e| format!("read {url}: {e}"))
}

fn status_label(status: EvidenceStatus) -> &'static str {
    match status {
        EvidenceStatus::Proved => "PROVED",
        EvidenceStatus::ModelChecked => "MODEL_CHECKED",
        EvidenceStatus::Tested => "TESTED",
        EvidenceStatus::Failed => "FAILED",
        EvidenceStatus::Unchecked => "UNCHECKED",
        EvidenceStatus::Stale => "STALE",
        EvidenceStatus::BuildError => "BUILD_ERROR",
        EvidenceStatus::ToolError => "TOOL_ERROR",
    }
}

pub fn render_human_with_unchecked(
    lockfile: &Path,
    registry: &Path,
    items: &[ConsumerProperty],
    include_unchecked: bool,
) -> String {
    let mut out = String::from("Dependency verification report\n");
    out.push_str(&format!("lockfile: {}\n", lockfile.display()));
    out.push_str(&format!("registry: {}\n\n", registry.display()));
    let mut hidden_unchecked = 0usize;
    for item in items {
        if !include_unchecked
            && item.status == EvidenceStatus::Unchecked
            && item.property == "contract coverage"
        {
            hidden_unchecked += 1;
            continue;
        }
        out.push_str(&format!("{} {}\n", item.package, item.version));
        out.push_str(&format!(
            "  {:<13} {} [{}; {}]\n",
            status_label(item.status),
            item.property,
            item.method,
            item.verification_mode
        ));
        out.push_str(&format!("  {:<13} {}\n", "", item.detail));
        if let Some(scope) = &item.scope {
            out.push_str(&format!("  {:<13} scope: {}\n", "", scope));
        }
    }
    if hidden_unchecked > 0 {
        out.push_str(&format!(
            "\n{} dependencies without contracts hidden; rerun with --all to list them.\n",
            hidden_unchecked
        ));
    }
    let count = |status: EvidenceStatus| items.iter().filter(|i| i.status == status).count();
    out.push_str(&format!(
        "\nSummary: proved={} model_checked={} tested={} failed={} stale={} unchecked={} build_errors={} tool_errors={}\n",
        count(EvidenceStatus::Proved),
        count(EvidenceStatus::ModelChecked),
        count(EvidenceStatus::Tested),
        count(EvidenceStatus::Failed),
        count(EvidenceStatus::Stale),
        count(EvidenceStatus::Unchecked),
        count(EvidenceStatus::BuildError),
        count(EvidenceStatus::ToolError)
    ));
    out
}

pub fn render_json(lockfile: &Path, registry: &Path, items: &[ConsumerProperty]) -> Value {
    let entries: Vec<Value> = items
        .iter()
        .map(|item| {
            json!({
                "package": item.package,
                "version": item.version,
                "property": item.property,
                "status": item.status.as_str(),
                "label": status_label(item.status),
                "method": item.method,
                "verification_mode": item.verification_mode,
                "scope": item.scope,
                "detail": item.detail,
                "witness": item.witness
            })
        })
        .collect();
    json!({
        "schema": "definitely-proved.consumer-report.v1",
        "lockfile": lockfile.display().to_string(),
        "registry": registry.display().to_string(),
        "items": entries
    })
}

fn parse_failure_status(raw: &str) -> Result<EvidenceStatus, String> {
    match raw.trim().replace('_', "-").as_str() {
        "failed" => Ok(EvidenceStatus::Failed),
        "stale" => Ok(EvidenceStatus::Stale),
        "build-error" => Ok(EvidenceStatus::BuildError),
        "tool-error" => Ok(EvidenceStatus::ToolError),
        "unchecked" => Ok(EvidenceStatus::Unchecked),
        other => Err(format!(
            "unknown --fail-on status {other}; expected failed, stale, build-error, tool-error, or unchecked"
        )),
    }
}

fn failure_policy(
    flags: &HashMap<String, String>,
    switches: &[String],
) -> Result<BTreeSet<EvidenceStatus>, String> {
    let mut policy = if let Some(raw) = flags.get("fail-on") {
        let mut set = BTreeSet::new();
        for part in raw.split(',') {
            if part.trim().is_empty() {
                continue;
            }
            set.insert(parse_failure_status(part)?);
        }
        if set.is_empty() {
            return Err("--fail-on needs at least one status".into());
        }
        set
    } else {
        [EvidenceStatus::Failed, EvidenceStatus::BuildError, EvidenceStatus::ToolError]
            .into_iter()
            .collect()
    };
    if switches.iter().any(|s| s == "--strict") {
        policy.insert(EvidenceStatus::Stale);
    }
    Ok(policy)
}

fn status_rank(status: &str) -> u8 {
    match status {
        "proved" => 3,
        "model_checked" => 2,
        "tested" => 1,
        _ => 0,
    }
}

fn known_baseline_status(status: &str) -> bool {
    matches!(
        status,
        "proved"
            | "model_checked"
            | "tested"
            | "failed"
            | "unchecked"
            | "stale"
            | "build_error"
            | "tool_error"
    )
}

fn baseline_regressions(
    baseline_path: &Path,
    items: &[ConsumerProperty],
) -> Result<Vec<String>, String> {
    let text = fs::read_to_string(baseline_path)
        .map_err(|e| format!("read baseline {}: {e}", baseline_path.display()))?;
    let baseline: Value = serde_json::from_str(&text)
        .map_err(|e| format!("{}: {e}", baseline_path.display()))?;
    let baseline_items = baseline
        .get("items")
        .and_then(|v| v.as_array())
        .ok_or_else(|| format!("{}: baseline has no items array", baseline_path.display()))?;
    if baseline_items.is_empty() {
        return Err(format!(
            "{}: baseline has no items to compare",
            baseline_path.display()
        ));
    }
    let mut current_by_instance: BTreeMap<(&str, &str), Vec<&ConsumerProperty>> = BTreeMap::new();
    let mut current_by_package: BTreeMap<&str, Vec<&ConsumerProperty>> = BTreeMap::new();
    for item in items {
        current_by_instance
            .entry((item.package.as_str(), item.version.as_str()))
            .or_default()
            .push(item);
        current_by_package
            .entry(item.package.as_str())
            .or_default()
            .push(item);
    }
    let mut baseline_groups: BTreeMap<(String, String, String), Vec<(String, u8, String)>> =
        BTreeMap::new();
    for item in baseline_items {
        let status = item.get("status").and_then(|v| v.as_str()).unwrap_or("");
        if !known_baseline_status(status) {
            return Err(format!(
                "{}: baseline has unknown status {status:?}",
                baseline_path.display()
            ));
        }
        let baseline_rank = status_rank(status);
        if baseline_rank == 0 {
            continue;
        }
        let package = item.get("package").and_then(|v| v.as_str()).unwrap_or("");
        let version = item.get("version").and_then(|v| v.as_str()).unwrap_or("");
        let property = item.get("property").and_then(|v| v.as_str()).unwrap_or("");
        let method = item.get("method").and_then(|v| v.as_str()).unwrap_or("");
        if package.is_empty() || version.is_empty() || property.is_empty() || method.is_empty() {
            return Err(format!(
                "{}: baseline has a passing item without package, version, property, or method",
                baseline_path.display()
            ));
        }
        baseline_groups
            .entry((package.to_string(), property.to_string(), method.to_string()))
            .or_default()
            .push((version.to_string(), baseline_rank, status.to_string()));
    }
    if baseline_groups.is_empty() {
        return Err(format!(
            "{}: baseline has no passing properties to compare",
            baseline_path.display()
        ));
    }
    let mut regressions = Vec::new();
    for ((package, property, method), entries) in baseline_groups {
        let mut exact_versions: BTreeSet<String> = BTreeSet::new();
        let mut remaining = Vec::new();
        for (version, rank, status) in entries {
            let label = format!("{package}@{version} `{property}` ({method})");
            if let Some(same_instance) = current_by_instance.get(&(package.as_str(), version.as_str()))
            {
                exact_versions.insert(version.clone());
                if let Some(current) = same_instance
                    .iter()
                    .find(|current| current.property == property && current.method == method)
                {
                    let current_status = current.status.as_str();
                    if status_rank(current_status) < rank {
                        regressions.push(format!("{label}: {status} -> {current_status}"));
                    }
                } else if let Some(current) = same_instance
                    .iter()
                    .find(|current| current.property == property)
                {
                    regressions.push(format!(
                        "{label}: {status} -> method changed to {} ({})",
                        current.method,
                        current.status.as_str()
                    ));
                } else {
                    regressions.push(format!("{label}: {status} -> missing"));
                }
            } else {
                remaining.push((version, rank, status, label));
            }
        }
        if remaining.is_empty() {
            continue;
        }
        remaining.sort_by(|a, b| {
            b.1.cmp(&a.1)
                .then_with(|| a.0.cmp(&b.0))
        });
        let package_items = current_by_package.get(package.as_str()).cloned().unwrap_or_default();
        let mut candidates: Vec<&ConsumerProperty> = package_items
            .iter()
            .copied()
            .filter(|current| {
                current.property == property
                    && current.method == method
                    && !exact_versions.contains(&current.version)
            })
            .collect();
        candidates.sort_by(|a, b| {
            status_rank(b.status.as_str())
                .cmp(&status_rank(a.status.as_str()))
                .then_with(|| a.version.cmp(&b.version))
        });
        for (index, (_, rank, status, label)) in remaining.into_iter().enumerate() {
            if let Some(current) = candidates.get(index) {
                let current_status = current.status.as_str();
                if status_rank(current_status) < rank {
                    regressions.push(format!(
                        "{label}: {status} -> {current_status} on {}",
                        current.version
                    ));
                }
            } else {
                let alternative = package_items.iter().find(|current| {
                    current.property == property && !exact_versions.contains(&current.version)
                });
                if let Some(current) = alternative {
                    regressions.push(format!(
                        "{label}: {status} -> method changed to {} ({}) on {}",
                        current.method,
                        current.status.as_str(),
                        current.version
                    ));
                } else {
                    regressions.push(format!(
                        "{label}: {status} -> missing after version change"
                    ));
                }
            }
        }
    }
    Ok(regressions)
}

pub fn check_locked(
    flags: &HashMap<String, String>,
    switches: &[String],
) -> Result<(), String> {
    let lockfile = if let Some(path) = flags.get("lockfile") {
        PathBuf::from(path)
    } else if let Some(manifest) = flags.get("manifest-path") {
        let path = PathBuf::from(manifest);
        if path.is_dir() {
            path.join("Cargo.lock")
        } else {
            path.with_file_name("Cargo.lock")
        }
    } else {
        std::env::current_dir()
            .map_err(|e| e.to_string())?
            .join("Cargo.lock")
    };
    let default_registry_url = format!(
        "https://raw.githubusercontent.com/ndokutovich/definitely-proved/dp-v{}/index.json",
        env!("CARGO_PKG_VERSION")
    );
    let (registry, index_text, registry_root): (PathBuf, String, Option<PathBuf>) =
        if let Some(path) = flags.get("registry") {
            if path.starts_with("http://") || path.starts_with("https://") {
                (PathBuf::from(path), fetch_text(path)?, None)
            } else {
                let path = PathBuf::from(path);
                let path = if path.is_dir() { path.join("index.json") } else { path };
                let text = fs::read_to_string(&path)
                    .map_err(|e| format!("read {}: {e}", path.display()))?;
                let root = Some(
                    path.parent()
                        .map(|p| {
                            if p.as_os_str().is_empty() {
                                PathBuf::from(".")
                            } else {
                                p.to_path_buf()
                            }
                        })
                        .unwrap_or_else(|| PathBuf::from(".")),
                );
                (path, text, root)
            }
        } else if Path::new("index.json").is_file() {
            let path = PathBuf::from("index.json");
            let text = fs::read_to_string(&path).map_err(|e| e.to_string())?;
            let root = Some(PathBuf::from("."));
            (path, text, root)
        } else if crate::util::project_root().join("index.json").is_file() {
            let path = crate::util::project_root().join("index.json");
            let text = fs::read_to_string(&path).map_err(|e| e.to_string())?;
            let root = path.parent().map(Path::to_path_buf);
            (path, text, root)
        } else {
            let text = fetch_text(&default_registry_url)?;
            (PathBuf::from(&default_registry_url), text, None)
        };

    let lock_text = fs::read_to_string(&lockfile)
        .map_err(|e| format!("read {}: {e}", lockfile.display()))?;
    let locked = parse_cargo_lock(&lock_text)?;
    let index: Value = serde_json::from_str(&index_text)
        .map_err(|e| format!("{}: {e}", registry.display()))?;
    let mode = if let Some(mode) = flags.get("mode") {
        match mode.as_str() {
            "attested" | "local" | "replay" => mode.clone(),
            other => return Err(format!("unknown --mode {other}; expected attested|local|replay")),
        }
    } else if switches.iter().any(|s| s == "--replay") {
        "replay".to_string()
    } else if switches.iter().any(|s| s == "--local") {
        "local".to_string()
    } else {
        "attested".to_string()
    };
    let rattle_dir = flags.get("rattle-dir").map(PathBuf::from);
    if mode == "replay" && rattle_dir.is_none() {
        return Err("--mode replay requires --rattle-dir".into());
    }
    let items = match mode.as_str() {
        "attested" => evaluate(&locked, &index)?,
        _ => {
            let Some(root) = registry_root.as_deref() else {
                return Err(format!(
                    "--mode {mode} requires a local --registry <index.json>; remote registries only support attested mode"
                ));
            };
            evaluate_local(&locked, &index, root, &mode, rattle_dir.as_deref())?
        }
    };

    let policy = failure_policy(flags, switches)?;
    let regression_mode = switches.iter().any(|s| s == "--fail-on-regression");
    let baseline_path = if regression_mode {
        let path = flags
            .get("baseline")
            .map(PathBuf::from)
            .unwrap_or_else(|| PathBuf::from(".dp-baseline.json"));
        if !path.is_file() && !flags.contains_key("baseline") {
            return Err(
                "--fail-on-regression requires --baseline <FILE> (or an existing .dp-baseline.json)".into(),
            );
        }
        Some(path)
    } else {
        None
    };
    let regressions = if let Some(path) = &baseline_path {
        baseline_regressions(path, &items)?
    } else {
        Vec::new()
    };

    if switches.iter().any(|s| s == "--json") {
        let mut report = render_json(&lockfile, &registry, &items);
        if let Some(object) = report.as_object_mut() {
            object.insert(
                "policy".into(),
                json!({
                    "fail_on": policy.iter().map(|status| status.as_str()).collect::<Vec<_>>(),
                    "fail_on_regression": regression_mode,
                    "baseline": baseline_path.as_ref().map(|path| path.display().to_string()),
                }),
            );
            if regression_mode {
                object.insert("regressions".into(), json!(regressions));
            }
        }
        println!("{}", serde_json::to_string_pretty(&report).unwrap());
    } else {
        print!(
            "{}",
            render_human_with_unchecked(
                &lockfile,
                &registry,
                &items,
                switches.iter().any(|s| s == "--all")
            )
        );
        if !regressions.is_empty() {
            println!("\nRegressions against baseline:");
            for regression in &regressions {
                println!("  {regression}");
            }
        }
        if items.iter().any(|item| item.status == EvidenceStatus::Stale)
            && !policy.contains(&EvidenceStatus::Stale)
        {
            eprintln!(
                "note: STALE properties are non-blocking by default; use --strict or --fail-on stale to fail on them."
            );
        }
    }

    let blocking_statuses: Vec<&str> = policy
        .iter()
        .filter(|status| items.iter().any(|item| item.status == **status))
        .map(|status| status.as_str())
        .collect();
    let mut problems = Vec::new();
    if !blocking_statuses.is_empty() {
        problems.push(format!(
            "blocking properties ({})",
            blocking_statuses.join(", ")
        ));
    }
    if regression_mode && !regressions.is_empty() {
        problems.push(format!(
            "{} regression(s) against baseline {}",
            regressions.len(),
            baseline_path
                .as_ref()
                .map(|path| path.display().to_string())
                .unwrap_or_default()
        ));
    }
    if !problems.is_empty() {
        Err(format!(
            "dependency verification found {}",
            problems.join("; ")
        ))
    } else {
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const LOCK: &str = r#"
version = 4

[[package]]
name = "demo"
version = "0.1.0"

[[package]]
name = "rounded-div"
version = "0.1.4"
source = "registry+https://github.com/rust-lang/crates.io-index"
checksum = "11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3"
"#;

    fn index(version: &str, checksum: &str) -> Value {
        json!({
            "schema": "definitely-proved.index.v1",
            "contracts": [{
                "crate": "rounded-div",
                "version": version,
                "pin": {"crate_sha256": checksum},
                "contract": {"meaning": "nearest rounding"},
                "scope": {"note": "u32, 1 <= divisor <= 2^31"},
                "evidence": {"rattle": {"original_status": "accepted"}}
            }]
        })
    }

    #[test]
    fn parses_dependency_packages() {
        let packages = parse_cargo_lock(LOCK).unwrap();
        assert_eq!(packages.len(), 2);
        assert_eq!(packages[0].name, "demo");
        assert_eq!(packages[1].name, "rounded-div");
        assert_eq!(packages[1].version, "0.1.4");
        assert_eq!(
            packages[1].checksum.as_deref(),
            Some("11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3")
        );
    }

    #[test]
    fn classifies_proved_unchecked_and_stale() {
        let locked = parse_cargo_lock(LOCK).unwrap();
        let good = index(
            "0.1.4",
            "11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3",
        );
        let items = evaluate(&locked, &good).unwrap();
        assert_eq!(items.len(), 2);
        assert_eq!(items[0].package, "demo");
        assert_eq!(items[0].status, EvidenceStatus::Unchecked);
        assert_eq!(items[1].package, "rounded-div");
        assert_eq!(items[1].status, EvidenceStatus::Proved);
        assert_eq!(items[1].method, "rattle");

        let wrong_version = index(
            "0.1.3",
            "11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3",
        );
        let items = evaluate(&locked, &wrong_version).unwrap();
        assert_eq!(items[1].status, EvidenceStatus::Stale);
        assert!(items[1].detail.contains("no contract for version 0.1.4"));

        let wrong_checksum = index("0.1.4", "0000000000000000000000000000000000000000000000000000000000000000");
        let items = evaluate(&locked, &wrong_checksum).unwrap();
        assert_eq!(items[1].status, EvidenceStatus::Stale);
        assert!(items[1].detail.contains("checksum mismatch"));
    }

    #[test]
    fn unconfirmed_identity_never_becomes_proved() {
        let entry = json!({
            "schema": "definitely-proved.index.v1",
            "contracts": [{
                "crate": "rounded-div",
                "version": "0.1.4",
                "pin": {"crate_sha256": "11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3"},
                "contract": {"meaning": "rounded"},
                "scope": {"note": "scope"},
                "evidence": {"rattle": {"original_status": "accepted"}}
            }]
        });
        let missing_checksum = parse_cargo_lock(
            "version = 4\n\n[[package]]\nname = \"rounded-div\"\nversion = \"0.1.4\"\nsource = \"registry+https://github.com/rust-lang/crates.io-index\"\n",
        )
        .unwrap();
        let items = evaluate(&missing_checksum, &entry).unwrap();
        assert_eq!(items[0].status, EvidenceStatus::Unchecked);
        assert!(items[0].detail.contains("no package checksum"));
        assert_ne!(items[0].status, EvidenceStatus::Proved);

        let git_source = parse_cargo_lock(
            "version = 4\n\n[[package]]\nname = \"rounded-div\"\nversion = \"0.1.4\"\nsource = \"git+https://example.com/rounded-div\"\nchecksum = \"11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3\"\n",
        )
        .unwrap();
        let items = evaluate(&git_source, &entry).unwrap();
        assert_eq!(items[0].status, EvidenceStatus::Unchecked);
        assert!(items[0].detail.contains("source identity unconfirmed"));
        assert_ne!(items[0].status, EvidenceStatus::Proved);
    }

    #[test]
    fn classifies_kani_model_checked() {
        let lock = "version = 4\n\n[[package]]\nname = \"ipnet\"\nversion = \"2.12.3\"\nsource = \"registry+https://github.com/rust-lang/crates.io-index\"\nchecksum = \"007d6e6b91097094791302ccc6cd0588e0700ddac5c6829035bcd71eff4dc433\"\n";
        let locked = parse_cargo_lock(lock).unwrap();
        let index = json!({
            "schema": "definitely-proved.index.v1",
            "contracts": [{
                "crate": "ipnet",
                "version": "2.12.3",
                "pin": {"crate_sha256": "007d6e6b91097094791302ccc6cd0588e0700ddac5c6829035bcd71eff4dc433"},
                "contract": {"meaning": "IPv4 containment"},
                "scope": {"note": "IPv4 only"},
                "properties": [
                    {"id": "addr", "meaning": "address containment", "harness": "h_addr"},
                    {"id": "net", "meaning": "network containment", "harness": "h_net"}
                ],
                "evidence": {"kani": {"status": "verified", "evidence_status": "model_checked", "harnesses": [
                    {"name": "h_addr", "status": "verified"},
                    {"name": "h_net", "status": "failed"}
                ]}}
            }]
        });
        let items = evaluate(&locked, &index).unwrap();
        assert_eq!(items.len(), 2);
        assert_eq!(items[0].status, EvidenceStatus::ModelChecked);
        assert_eq!(items[0].method, "kani");
        assert_eq!(items[0].property, "address containment");
        assert_eq!(items[1].status, EvidenceStatus::Failed);
        assert_eq!(items[1].method, "kani");
        assert_eq!(items[1].property, "network containment");
    }

    fn kani_lock() -> Vec<LockedPackage> {
        parse_cargo_lock(
            "version = 4\n\n[[package]]\nname = \"ipnet\"\nversion = \"2.12.3\"\nsource = \"registry+https://github.com/rust-lang/crates.io-index\"\nchecksum = \"007d6e6b91097094791302ccc6cd0588e0700ddac5c6829035bcd71eff4dc433\"\n",
        )
        .unwrap()
    }

    fn kani_index(evidence: Value) -> Value {
        json!({
            "schema": "definitely-proved.index.v1",
            "contracts": [{
                "crate": "ipnet",
                "version": "2.12.3",
                "package": "contracts/ipnet-2.12.3",
                "pin": {"crate_sha256": "007d6e6b91097094791302ccc6cd0588e0700ddac5c6829035bcd71eff4dc433"},
                "contract": {"meaning": "IPv4 containment"},
                "scope": {"note": "IPv4 only"},
                "properties": [
                    {"id": "addr", "meaning": "address containment", "harness": "h_addr"}
                ],
                "evidence": evidence
            }]
        })
    }

    fn kani_evidence(harness_status: &str) -> Value {
        json!({
            "kani": {
                "status": "verified",
                "evidence_status": "model_checked",
                "harnesses": [{"name": "h_addr", "status": harness_status}]
            }
        })
    }

    fn empty_registry_root(prefix: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!(
            "{prefix}-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn stale_kani_evidence_does_not_override_stale_status() {
        let mut evidence = kani_evidence("verified");
        evidence["stale"] = json!(true);
        evidence["stale_reason"] = json!("source pin changed");
        let index = kani_index(evidence);
        let items = evaluate(&kani_lock(), &index).unwrap();
        assert_eq!(items.len(), 1);
        assert_eq!(items[0].status, EvidenceStatus::Stale);
        assert_ne!(items[0].status, EvidenceStatus::ModelChecked);
        assert_eq!(items[0].method, "none");
        assert!(items[0].detail.contains("source pin changed"));
    }

    #[test]
    fn local_kani_setup_error_does_not_use_registry_harness() {
        let root = empty_registry_root("dp-local-kani-error");
        let package = root.join("contracts").join("ipnet-2.12.3");
        fs::create_dir_all(&package).unwrap();
        fs::write(package.join("contract.json"), r#"{"adapter":"kani"}"#).unwrap();
        let index = kani_index(kani_evidence("verified"));
        let items = evaluate_local(&kani_lock(), &index, &root, "local", None).unwrap();
        assert_eq!(items.len(), 1);
        assert_eq!(items[0].status, EvidenceStatus::ToolError);
        assert_ne!(items[0].status, EvidenceStatus::ModelChecked);
        assert_eq!(items[0].verification_mode, "local");
        assert_eq!(items[0].method, "kani");
        assert!(items[0].detail.contains("local Kani setup error"));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn missing_local_package_does_not_use_registry_harness() {
        let root = empty_registry_root("dp-local-kani-missing");
        let index = kani_index(kani_evidence("verified"));
        let items = evaluate_local(&kani_lock(), &index, &root, "local", None).unwrap();
        assert_eq!(items.len(), 1);
        assert_eq!(items[0].status, EvidenceStatus::Unchecked);
        assert_ne!(items[0].status, EvidenceStatus::ModelChecked);
        assert_eq!(items[0].verification_mode, "local");
        assert_eq!(items[0].method, "none");
        assert!(items[0].detail.contains("local verification unavailable"));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn missing_registry_harness_is_unchecked() {
        let mut evidence = kani_evidence("verified");
        evidence["kani"]["harnesses"] = json!([{"name": "other_harness", "status": "verified"}]);
        let index = kani_index(evidence);
        let items = evaluate(&kani_lock(), &index).unwrap();
        assert_eq!(items.len(), 1);
        assert_eq!(items[0].status, EvidenceStatus::Unchecked);
        assert_ne!(items[0].status, EvidenceStatus::ModelChecked);
        assert_eq!(items[0].method, "kani");
        assert_eq!(items[0].verification_mode, "attested");
        assert!(items[0].detail.contains("h_addr"));
        assert!(items[0].detail.contains("missing from registry Kani evidence"));
    }

    #[test]
    fn missing_local_harness_is_unchecked() {
        let index = kani_index(kani_evidence("verified"));
        let entry = &index["contracts"][0];
        let report = json!({
            "status": "verified",
            "harnesses": [{"name": "other_harness", "status": "verified"}]
        });
        let locked = kani_lock();
        let mut results = Vec::new();
        push_contract_properties(
            &mut results,
            &locked[0],
            entry,
            EvidenceStatus::ModelChecked,
            "kani",
            "local",
            "local Kani result: verified",
            Some(&report),
        );
        assert_eq!(results.len(), 1);
        assert_eq!(results[0].status, EvidenceStatus::Unchecked);
        assert_ne!(results[0].status, EvidenceStatus::ModelChecked);
        assert_eq!(results[0].method, "kani");
        assert_eq!(results[0].verification_mode, "local");
        assert!(results[0].detail.contains("h_addr"));
        assert!(results[0].detail.contains("missing from local Kani report"));
    }

    #[test]
    fn stale_known_failure_does_not_override_stale_status() {
        let mut evidence = kani_evidence("verified");
        evidence["stale"] = json!(true);
        evidence["stale_reason"] = json!("source pin changed");
        let mut index = kani_index(evidence);
        index["contracts"][0]["properties"][0]["known_failure"] = json!(true);
        index["contracts"][0]["properties"][0]["detail"] = json!("recorded counterexample");
        let items = evaluate(&kani_lock(), &index).unwrap();
        assert_eq!(items[0].status, EvidenceStatus::Stale);
        assert_eq!(items[0].method, "none");
        assert!(items[0].detail.contains("source pin changed"));
    }

    #[test]
    fn renderers_keep_method_and_scope() {
        let locked = parse_cargo_lock(LOCK).unwrap();
        let items = evaluate(
            &locked,
            &index(
                "0.1.4",
                "11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3",
            ),
        )
        .unwrap();
        let human = render_human_with_unchecked(Path::new("Cargo.lock"), Path::new("index.json"), &items, false);
        assert!(human.contains("PROVED"));
        assert!(human.contains("[rattle; attested]"));
        assert!(human.contains("scope: u32"));
        assert!(!human.contains("demo 0.1.0"));
        assert!(human.contains("dependencies without contracts hidden"));
        let json = render_json(Path::new("Cargo.lock"), Path::new("index.json"), &items);
        assert_eq!(json["items"][1]["method"], "rattle");
        assert_eq!(json["items"][1]["status"], "proved");
    }

    fn prop(
        package: &str,
        version: &str,
        property: &str,
        status: EvidenceStatus,
        method: &str,
    ) -> ConsumerProperty {
        ConsumerProperty {
            package: package.into(),
            version: version.into(),
            property: property.into(),
            status,
            method: method.into(),
            verification_mode: "attested".into(),
            scope: None,
            detail: String::new(),
            witness: None,
        }
    }

    fn write_baseline(name: &str, items: Value) -> PathBuf {
        let path = std::env::temp_dir().join(format!(
            "dp-baseline-{name}-{}-{}.json",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        fs::write(
            &path,
            serde_json::to_string(&json!({
                "schema": "definitely-proved.consumer-report.v1",
                "items": items
            }))
            .unwrap(),
        )
        .unwrap();
        path
    }

    #[test]
    fn regression_detects_downgrades_method_changes_and_missing_properties() {
        let baseline = write_baseline(
            "downgrade",
            json!([
                {"package": "demo", "version": "1.0.0", "property": "P", "status": "proved", "method": "rattle"},
                {"package": "demo", "version": "1.0.0", "property": "Q", "status": "model_checked", "method": "kani"},
                {"package": "demo", "version": "1.0.0", "property": "R", "status": "proved", "method": "rattle"},
                {"package": "demo", "version": "1.0.0", "property": "S", "status": "proved", "method": "rattle"}
            ]),
        );
        let current = vec![
            prop("demo", "1.0.0", "P", EvidenceStatus::Tested, "rattle"),
            prop("demo", "1.0.0", "Q", EvidenceStatus::Unchecked, "kani"),
            prop("demo", "1.0.0", "R", EvidenceStatus::Proved, "kani"),
            prop("demo", "1.0.0", "other", EvidenceStatus::Proved, "rattle"),
        ];
        let regressions = baseline_regressions(&baseline, &current).unwrap();
        assert_eq!(regressions.len(), 4, "{regressions:?}");
        assert!(regressions.iter().any(|r| r.contains("P") && r.contains("proved -> tested")));
        assert!(regressions.iter().any(|r| r.contains("Q") && r.contains("model_checked -> unchecked")));
        assert!(regressions.iter().any(|r| r.contains("R") && r.contains("method changed to kani")));
        assert!(regressions.iter().any(|r| r.contains("S") && r.contains("missing")));
        let _ = fs::remove_file(baseline);
    }

    #[test]
    fn regression_handles_version_upgrade_and_multiple_versions_independently() {
        let upgrade_baseline = write_baseline(
            "upgrade",
            json!([
                {"package": "demo", "version": "1.0.0", "property": "P", "status": "proved", "method": "rattle"}
            ]),
        );
        let upgraded = vec![prop("demo", "1.1.0", "P", EvidenceStatus::Proved, "rattle")];
        assert!(baseline_regressions(&upgrade_baseline, &upgraded).unwrap().is_empty());
        let _ = fs::remove_file(upgrade_baseline);

        let multi_baseline = write_baseline(
            "multi-version",
            json!([
                {"package": "demo", "version": "1.0.0", "property": "P", "status": "proved", "method": "rattle"},
                {"package": "demo", "version": "2.0.0", "property": "P", "status": "proved", "method": "rattle"}
            ]),
        );
        let multi_current = vec![
            prop("demo", "1.0.0", "P", EvidenceStatus::Tested, "rattle"),
            prop("demo", "2.0.0", "P", EvidenceStatus::Proved, "rattle"),
        ];
        let regressions = baseline_regressions(&multi_baseline, &multi_current).unwrap();
        assert_eq!(regressions.len(), 1, "{regressions:?}");
        assert!(regressions[0].contains("demo@1.0.0"));
        assert!(regressions[0].contains("proved -> tested"));
        let _ = fs::remove_file(multi_baseline);

        let update_baseline = write_baseline(
            "update-one",
            json!([
                {"package": "demo", "version": "1.0.0", "property": "P", "status": "proved", "method": "rattle"},
                {"package": "demo", "version": "2.0.0", "property": "P", "status": "proved", "method": "rattle"}
            ]),
        );
        let kept = prop("demo", "2.0.0", "P", EvidenceStatus::Proved, "rattle");
        let updated = prop("demo", "1.1.0", "P", EvidenceStatus::Stale, "rattle");
        for current in [vec![kept.clone(), updated.clone()], vec![updated.clone(), kept.clone()]] {
            let regressions = baseline_regressions(&update_baseline, &current).unwrap();
            assert_eq!(regressions.len(), 1, "{regressions:?}");
            assert!(regressions[0].contains("demo@1.0.0"));
            assert!(regressions[0].contains("proved -> stale on 1.1.0"));
        }
        let _ = fs::remove_file(update_baseline);

        let mixed_baseline = write_baseline(
            "mixed-ranks",
            json!([
                {"package": "demo", "version": "1.0.0", "property": "P", "status": "tested", "method": "rattle"},
                {"package": "demo", "version": "2.0.0", "property": "P", "status": "proved", "method": "rattle"}
            ]),
        );
        let low = prop("demo", "1.1.0", "P", EvidenceStatus::Tested, "rattle");
        let high = prop("demo", "2.1.0", "P", EvidenceStatus::Proved, "rattle");
        for current in [vec![low.clone(), high.clone()], vec![high.clone(), low.clone()]] {
            let regressions = baseline_regressions(&mixed_baseline, &current).unwrap();
            assert!(regressions.is_empty(), "{regressions:?}");
        }
        let _ = fs::remove_file(mixed_baseline);
    }

    #[test]
    fn unknown_baseline_status_is_rejected() {
        let baseline = write_baseline(
            "unknown-status",
            json!([
                {"package": "demo", "version": "1.0.0", "property": "P", "status": "proved", "method": "rattle"},
                {"package": "demo", "version": "1.0.0", "property": "Q", "status": "mystery", "method": "rattle"}
            ]),
        );
        let error = baseline_regressions(&baseline, &[]).unwrap_err();
        assert!(error.contains("unknown status"), "{error}");
        let _ = fs::remove_file(baseline);
    }

    #[test]
    fn empty_or_malformed_baselines_are_rejected() {
        let empty = write_baseline("empty", json!([]));
        let error = baseline_regressions(&empty, &[]).unwrap_err();
        assert!(error.contains("no items"), "{error}");
        let _ = fs::remove_file(empty);

        let no_passing = write_baseline(
            "no-passing",
            json!([{"package": "demo", "version": "1.0.0", "property": "P", "status": "stale", "method": "rattle"}]),
        );
        let error = baseline_regressions(&no_passing, &[]).unwrap_err();
        assert!(error.contains("no passing properties"), "{error}");
        let _ = fs::remove_file(no_passing);

        let missing_field = write_baseline(
            "missing-field",
            json!([{"package": "demo", "property": "P", "status": "proved", "method": "rattle"}]),
        );
        let error = baseline_regressions(&missing_field, &[]).unwrap_err();
        assert!(error.contains("without package, version, property, or method"), "{error}");
        let _ = fs::remove_file(missing_field);

        let malformed = std::env::temp_dir().join(format!("dp-baseline-malformed-{}.json", std::process::id()));
        fs::write(&malformed, "{not json").unwrap();
        assert!(baseline_regressions(&malformed, &[]).is_err());
        let _ = fs::remove_file(malformed);
    }
}
