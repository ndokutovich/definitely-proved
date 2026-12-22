use crate::evidence::{classify_result, EvidenceMethod, EvidenceStatus};
use serde_json::{json, Value};
use std::collections::HashMap;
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
        let candidates = by_crate.get(package.name.as_str()).cloned().unwrap_or_default();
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
        let exact = candidates
            .iter()
            .find(|entry| entry.get("version").and_then(|v| v.as_str()) == Some(package.version.as_str()));
        let Some(entry) = exact else {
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

        if let (Some(actual), Some(expected)) = (
            package.checksum.as_deref(),
            entry.pointer("/pin/crate_sha256").and_then(|v| v.as_str()),
        ) {
            if actual != expected {
                results.push(ConsumerProperty {
                    package: package.name.clone(),
                    version: package.version.clone(),
                    property: entry
                        .pointer("/contract/meaning")
                        .and_then(|v| v.as_str())
                        .unwrap_or("contract")
                        .to_string(),
                    status: EvidenceStatus::Stale,
                    method: "none".into(),
                    verification_mode: "attested".into(),
                    scope: entry.pointer("/scope/note").and_then(|v| v.as_str()).map(str::to_string),
                    detail: format!(
                        "crate checksum mismatch: Cargo.lock {actual}, contract {expected}; reverification required"
                    ),
                    witness: None,
                });
                continue;
            }
        }

        if entry.pointer("/evidence/stale").and_then(|v| v.as_bool()) == Some(true) {
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property: entry
                    .pointer("/contract/meaning")
                    .and_then(|v| v.as_str())
                    .unwrap_or("contract")
                    .to_string(),
                status: EvidenceStatus::Stale,
                method: "none".into(),
                verification_mode: "attested".into(),
                scope: entry.pointer("/scope/note").and_then(|v| v.as_str()).map(str::to_string),
                detail: format!(
                    "contract evidence marked stale: {}",
                    entry
                        .pointer("/evidence/stale_reason")
                        .and_then(|v| v.as_str())
                        .unwrap_or("source pin changed")
                ),
                witness: None,
            });
            continue;
        }

        if let Some(kani) = entry.pointer("/evidence/kani") {
            let raw = kani
                .get("status")
                .and_then(|v| v.as_str())
                .unwrap_or("not_run");
            let status = classify_result(EvidenceMethod::Kani, raw, None);
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property: entry
                    .pointer("/contract/meaning")
                    .and_then(|v| v.as_str())
                    .unwrap_or("contract")
                    .to_string(),
                status,
                method: "kani".into(),
                verification_mode: "attested".into(),
                scope: entry.pointer("/scope/note").and_then(|v| v.as_str()).map(str::to_string),
                detail: if status == EvidenceStatus::ModelChecked {
                    "harness properties model-checked by Kani".into()
                } else {
                    format!("kani result: {raw}")
                },
                witness: None,
            });
            continue;
        }

        let rattle = entry.pointer("/evidence/rattle");
        if let Some(rattle) = rattle {
            let raw = rattle
                .get("original_status")
                .and_then(|v| v.as_str())
                .unwrap_or("not_run");
            let category = rattle
                .get("original_category")
                .and_then(|v| v.as_str())
                .or_else(|| rattle.get("negative_category").and_then(|v| v.as_str()));
            let status = classify_result(EvidenceMethod::Rattle, raw, category);
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property: entry
                    .pointer("/contract/meaning")
                    .and_then(|v| v.as_str())
                    .unwrap_or("contract")
                    .to_string(),
                status,
                method: "rattle".into(),
                verification_mode: "attested".into(),
                scope: entry.pointer("/scope/note").and_then(|v| v.as_str()).map(str::to_string),
                detail: if status == EvidenceStatus::Proved {
                    "contract proof accepted by Rattle".into()
                } else {
                    format!("rattle result: {raw}")
                },
                witness: None,
            });
            continue;
        }

        results.push(ConsumerProperty {
            package: package.name.clone(),
            version: package.version.clone(),
            property: entry
                .pointer("/contract/meaning")
                .and_then(|v| v.as_str())
                .unwrap_or("contract")
                .to_string(),
            status: EvidenceStatus::Unchecked,
            method: "none".into(),
            verification_mode: "attested".into(),
            scope: entry.pointer("/scope/note").and_then(|v| v.as_str()).map(str::to_string),
            detail: "contract has no recorded verifier result".into(),
            witness: None,
        });
    }
    Ok(results)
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
        let candidates = by_crate.get(package.name.as_str()).cloned().unwrap_or_default();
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
        let exact = candidates
            .iter()
            .find(|entry| entry.get("version").and_then(|v| v.as_str()) == Some(package.version.as_str()));
        let Some(entry) = exact else {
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
        if let (Some(actual), Some(expected)) = (
            package.checksum.as_deref(),
            entry.pointer("/pin/crate_sha256").and_then(|v| v.as_str()),
        ) {
            if actual != expected {
                results.push(ConsumerProperty {
                    package: package.name.clone(),
                    version: package.version.clone(),
                    property: entry
                        .pointer("/contract/meaning")
                        .and_then(|v| v.as_str())
                        .unwrap_or("contract")
                        .to_string(),
                    status: EvidenceStatus::Stale,
                    method: "none".into(),
                    verification_mode: mode.into(),
                    scope: entry.pointer("/scope/note").and_then(|v| v.as_str()).map(str::to_string),
                    detail: format!("crate checksum mismatch: Cargo.lock {actual}, contract {expected}"),
                    witness: None,
                });
                continue;
            }
        }
        let property = entry
            .pointer("/contract/meaning")
            .and_then(|v| v.as_str())
            .unwrap_or("contract")
            .to_string();
        let scope = entry.pointer("/scope/note").and_then(|v| v.as_str()).map(str::to_string);
        let package_rel = entry.get("package").and_then(|v| v.as_str()).unwrap_or("");
        let pkg_dir = registry_root.join(package_rel);
        if package_rel.is_empty() || !pkg_dir.join("contract.json").is_file() {
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property,
                status: EvidenceStatus::Unchecked,
                method: "none".into(),
                verification_mode: mode.into(),
                scope,
                detail: format!("local verification unavailable: contract package directory {package_rel:?} not found under registry root"),
                witness: None,
            });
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
            let (status, detail) = match crate::kani::verify_package_at(&pkg_dir, package_rel) {
                Ok(report) => {
                    let raw = report.get("status").and_then(|v| v.as_str()).unwrap_or("tool_error");
                    (classify_result(EvidenceMethod::Kani, raw, None), format!("local Kani result: {raw}"))
                }
                Err(error) => (EvidenceStatus::ToolError, format!("local Kani setup error: {error}")),
            };
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property,
                status,
                method: "kani".into(),
                verification_mode: "local".into(),
                scope,
                detail,
                witness: None,
            });
            continue;
        }
        let Some(rattle_path) = rattle_dir else {
            if mode == "replay" {
                return Err("--mode replay requires --rattle-dir".into());
            }
            results.push(ConsumerProperty {
                package: package.name.clone(),
                version: package.version.clone(),
                property,
                status: EvidenceStatus::Unchecked,
                method: "rattle".into(),
                verification_mode: "local".into(),
                scope,
                detail: "Rattle proof requires --mode replay --rattle-dir".into(),
                witness: None,
            });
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
        results.push(ConsumerProperty {
            package: package.name.clone(),
            version: package.version.clone(),
            property,
            status,
            method: "rattle".into(),
            verification_mode: "replay".into(),
            scope,
            detail,
            witness: None,
        });
    }
    Ok(results)
}

pub fn render_human(lockfile: &Path, registry: &Path, items: &[ConsumerProperty]) -> String {
    let mut out = String::from("Dependency verification report\n");
    out.push_str(&format!("lockfile: {}\n", lockfile.display()));
    out.push_str(&format!("registry: {}\n\n", registry.display()));
    for item in items {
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
    let registry = if let Some(path) = flags.get("registry") {
        let path = PathBuf::from(path);
        if path.is_dir() {
            path.join("index.json")
        } else {
            path
        }
    } else {
        crate::util::project_root().join("index.json")
    };

    let lock_text = fs::read_to_string(&lockfile)
        .map_err(|e| format!("read {}: {e}", lockfile.display()))?;
    let index_text = fs::read_to_string(&registry)
        .map_err(|e| format!("read {}: {e}", registry.display()))?;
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
            let registry_root = registry
                .parent()
                .filter(|p| !p.as_os_str().is_empty())
                .unwrap_or_else(|| Path::new("."));
            evaluate_local(
                &locked,
                &index,
                registry_root,
                &mode,
                rattle_dir.as_deref(),
            )?
        }
    };

    if switches.iter().any(|s| s == "--json") {
        println!(
            "{}",
            serde_json::to_string_pretty(&render_json(&lockfile, &registry, &items)).unwrap()
        );
    } else {
        print!("{}", render_human(&lockfile, &registry, &items));
    }

    let blocking = items.iter().any(|item| {
        matches!(
            item.status,
            EvidenceStatus::Failed
                | EvidenceStatus::Stale
                | EvidenceStatus::BuildError
                | EvidenceStatus::ToolError
        )
    });
    if blocking {
        Err("dependency verification found failed or stale properties".into())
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
                "evidence": {"kani": {"status": "verified", "evidence_status": "model_checked"}}
            }]
        });
        let items = evaluate(&locked, &index).unwrap();
        assert_eq!(items.len(), 1);
        assert_eq!(items[0].status, EvidenceStatus::ModelChecked);
        assert_eq!(items[0].method, "kani");
        assert_eq!(items[0].property, "IPv4 containment");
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
        let human = render_human(Path::new("Cargo.lock"), Path::new("index.json"), &items);
        assert!(human.contains("PROVED"));
        assert!(human.contains("[rattle; attested]"));
        assert!(human.contains("scope: u32"));
        let json = render_json(Path::new("Cargo.lock"), Path::new("index.json"), &items);
        assert_eq!(json["items"][1]["method"], "rattle");
        assert_eq!(json["items"][1]["status"], "proved");
    }
}
