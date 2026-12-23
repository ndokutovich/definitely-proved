use crate::util::read_text;
use serde_json::{json, Value};
use std::collections::BTreeSet;
use std::path::{Path, PathBuf};

fn load_index(path: &Path) -> Result<Value, String> {
    let text = if path.is_file() {
        read_text(path)?
    } else if path.is_dir() {
        read_text(&path.join("index.json"))?
    } else {
        return Err(format!("registry index not found: {}", path.display()));
    };
    serde_json::from_str(&text).map_err(|e| format!("{}: {e}", path.display()))
}

pub fn compute_coverage(index: &Value) -> Result<Value, String> {
    let contracts = index
        .get("contracts")
        .and_then(|v| v.as_array())
        .ok_or_else(|| "index.json: contracts array is missing".to_string())?;
    let mut crate_names = BTreeSet::new();
    let mut compatible_crate_names = BTreeSet::new();
    let mut compatible_packages = 0u64;
    let mut kani_only_packages = 0u64;
    let mut total_properties = 0u64;
    let mut positive_properties = 0u64;
    let mut compatible_properties = 0u64;
    let mut formal_positive_properties = 0u64;
    let mut formal_packages = 0u64;
    let mut formal_crates = BTreeSet::new();
    let mut level_met = [0u64; 7];

    for entry in contracts {
        let name = entry
            .get("crate")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();
        crate_names.insert(name.clone());
        let compatible = entry.get("rattle_compatible").and_then(|v| v.as_bool())
            == Some(true)
            || entry.get("rattle").and_then(|v| v.as_object()).is_some();
        if compatible {
            compatible_packages += 1;
            compatible_crate_names.insert(name.clone());
        } else {
            kani_only_packages += 1;
        }
        let properties = entry
            .get("properties")
            .and_then(|v| v.as_array())
            .cloned()
            .unwrap_or_default();
        let positive: Vec<&Value> = properties
            .iter()
            .filter(|p| p.get("known_failure").and_then(|v| v.as_bool()) != Some(true))
            .collect();
        total_properties += properties.len() as u64;
        positive_properties += positive.len() as u64;
        if compatible {
            compatible_properties += positive.len() as u64;
        }
        let levels = entry.get("support_levels").and_then(|v| v.as_object());
        for i in 0..=6 {
            let key = format!("L{i}");
            if levels
                .and_then(|m| m.get(&key))
                .and_then(|v| v.get("met"))
                .and_then(|v| v.as_bool())
                == Some(true)
            {
                level_met[i] += 1;
            }
        }
        let formal = levels
            .and_then(|m| m.get("L4"))
            .and_then(|v| v.get("met"))
            .and_then(|v| v.as_bool())
            == Some(true);
        if formal {
            formal_packages += 1;
            formal_crates.insert(name);
            formal_positive_properties += positive.len() as u64;
        }
    }

    let mut levels = serde_json::Map::new();
    for (i, count) in level_met.iter().enumerate() {
        levels.insert(
            format!("L{i}"),
            json!({"met": count, "total": contracts.len()}),
        );
    }

    Ok(json!({
        "schema": "definitely-proved.coverage.v1",
        "inventory": {
            "packages": contracts.len(),
            "unique_crates": crate_names.len(),
            "properties": total_properties,
            "positive_properties": positive_properties
        },
        "verification_coverage": {
            "description": "Registry packages with formal L4 evidence and their declared positive properties.",
            "formal_packages": formal_packages,
            "formal_unique_crates": formal_crates.len(),
            "positive_properties_total": positive_properties,
            "positive_properties_formally_verified": formal_positive_properties
        },
        "rattle_compatibility": {
            "description": "Packages usable as Rattle libraries (Rattle-compatible), independent of Kani-only verification.",
            "compatible_packages": compatible_packages,
            "compatible_unique_crates": compatible_crate_names.len(),
            "compatible_positive_properties": compatible_properties,
            "kani_only_packages": kani_only_packages
        },
        "support_levels": levels
    }))
}

fn resolve_index_path(flag: Option<&String>) -> PathBuf {
    if let Some(path) = flag {
        return PathBuf::from(path);
    }
    if Path::new("index.json").is_file() {
        return PathBuf::from("index.json");
    }
    if let Ok(root) = std::env::var("DP_REPO_ROOT") {
        let candidate = PathBuf::from(root).join("index.json");
        if candidate.is_file() {
            return candidate;
        }
    }
    PathBuf::from("index.json")
}

pub fn cmd_coverage(args: &[String]) -> Result<(), String> {
    let (_, flags, switches) = crate::parse_flags(args);
    let path = resolve_index_path(flags.get("registry"));
    let index = load_index(&path)?;
    let report = compute_coverage(&index)?;
    if switches.iter().any(|s| s == "--json") {
        println!(
            "{}",
            serde_json::to_string_pretty(&report).map_err(|e| e.to_string())?
        );
    } else {
        println!("Definitely Proved registry coverage");
        println!(
            "inventory: {} packages, {} unique crates, {} properties ({} positive)",
            report["inventory"]["packages"],
            report["inventory"]["unique_crates"],
            report["inventory"]["properties"],
            report["inventory"]["positive_properties"]
        );
        println!(
            "verification coverage: {} formal packages / {} formal crates, {} of {} positive properties",
            report["verification_coverage"]["formal_packages"],
            report["verification_coverage"]["formal_unique_crates"],
            report["verification_coverage"]["positive_properties_formally_verified"],
            report["verification_coverage"]["positive_properties_total"]
        );
        println!(
            "rattle compatibility: {} compatible packages / {} unique crates, {} compatible positive properties, {} Kani-only packages",
            report["rattle_compatibility"]["compatible_packages"],
            report["rattle_compatibility"]["compatible_unique_crates"],
            report["rattle_compatibility"]["compatible_positive_properties"],
            report["rattle_compatibility"]["kani_only_packages"]
        );
        for level in ["L0", "L1", "L2", "L3", "L4", "L5", "L6"] {
            println!(
                "  {level}: {}/{} met",
                report["support_levels"][level]["met"],
                report["support_levels"][level]["total"]
            );
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn coverage_separates_metrics_and_levels() {
        let index = json!({
            "contracts": [
                {
                    "crate": "rattle-lib",
                    "version": "1.0.0",
                    "rattle_compatible": true,
                    "properties": [{"id": "p1"}, {"id": "p2"}],
                    "support_levels": {
                        "L0": {"met": true}, "L1": {"met": true}, "L2": {"met": true},
                        "L3": {"met": false}, "L4": {"met": true}, "L5": {"met": true}, "L6": {"met": false}
                    }
                },
                {
                    "crate": "kani-lib",
                    "version": "1.0.0",
                    "rattle_compatible": false,
                    "properties": [{"id": "k1"}],
                    "support_levels": {
                        "L0": {"met": true}, "L1": {"met": true}, "L2": {"met": true},
                        "L3": {"met": false}, "L4": {"met": true}, "L5": {"met": false}, "L6": {"met": true}
                    }
                }
            ]
        });
        let report = compute_coverage(&index).unwrap();
        assert_eq!(report["inventory"]["packages"], 2);
        assert_eq!(report["verification_coverage"]["formal_packages"], 2);
        assert_eq!(report["rattle_compatibility"]["compatible_packages"], 1);
        assert_eq!(report["rattle_compatibility"]["kani_only_packages"], 1);
        assert_eq!(report["support_levels"]["L4"]["met"], 2);
        assert_eq!(report["support_levels"]["L5"]["met"], 1);
    }
}
