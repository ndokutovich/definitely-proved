use crate::contract::verify_contract;
use crate::evidence::{classify_result, EvidenceMethod, EvidenceStatus};
use crate::util::{project_root, read_text, write_text};
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::Instant;

fn package_relative(package_arg: &str) -> String {
    let trimmed = package_arg.trim_end_matches('/');
    if trimmed.starts_with("contracts/") {
        trimmed.to_string()
    } else {
        format!("contracts/{trimmed}")
    }
}

pub fn validate_config(contract: &Value, dir: &Path) -> Result<Vec<String>, String> {
    let fail = |msg: &str| format!("contract.json kani: {msg}");
    let kani = contract
        .get("kani")
        .and_then(|v| v.as_object())
        .ok_or_else(|| fail("object is required for adapter \"kani\""))?;
    let manifest = kani
        .get("manifest_path")
        .and_then(|v| v.as_str())
        .ok_or_else(|| fail("manifest_path must be a non-empty string"))?;
    if manifest.is_empty()
        || Path::new(manifest).is_absolute()
        || Path::new(manifest).components().any(|c| c.as_os_str() == "..")
    {
        return Err(fail("manifest_path must be a relative path inside the package"));
    }
    if !dir.join(manifest).is_file() {
        return Err(fail(&format!("manifest_path does not exist: {manifest}")));
    }
    let harnesses = kani
        .get("harnesses")
        .and_then(|v| v.as_array())
        .ok_or_else(|| fail("harnesses must be a non-empty array"))?;
    if harnesses.is_empty() {
        return Err(fail("harnesses must be a non-empty array"));
    }
    let mut names = Vec::new();
    for harness in harnesses {
        let name = harness
            .as_str()
            .filter(|s| !s.is_empty())
            .ok_or_else(|| fail("harnesses entries must be non-empty strings"))?;
        names.push(name.to_string());
    }
    Ok(names)
}

fn kani_version() -> Option<String> {
    let output = Command::new("cargo").args(["kani", "--version"]).output().ok()?;
    if !output.status.success() {
        return None;
    }
    let text = format!(
        "{}{}",
        String::from_utf8_lossy(&output.stdout),
        String::from_utf8_lossy(&output.stderr)
    );
    let first = text.lines().find(|line| !line.trim().is_empty())?.trim();
    Some(first.to_string())
}

fn diagnostics_summary(text: &str) -> String {
    let mut lines = Vec::new();
    for line in text.lines() {
        let trimmed = line.trim();
        if trimmed.starts_with("VERIFICATION:")
            || trimmed.starts_with("Verification Time:")
            || trimmed.starts_with("Failed Checks:")
            || trimmed.starts_with("SUMMARY:")
            || trimmed.starts_with("error:")
            || trimmed.starts_with("error[")
        {
            let home = format!("/{}/", "home");
            let mnt = format!("/{}/", "mnt");
            lines.push(trimmed.replace(&home, "<home>/").replace(&mnt, "<mnt>/"));
        }
    }
    lines.join("\n")
}

pub fn verify_package_at(dir: &Path, relative: &str) -> Result<Value, String> {
    let contract = verify_contract(dir)?;
    let harnesses = validate_config(&contract, dir)?;
    let manifest_rel = contract
        .pointer("/kani/manifest_path")
        .and_then(|v| v.as_str())
        .unwrap();
    let manifest = dir.join(manifest_rel);
    let harness_dir = manifest.parent().unwrap_or(dir);
    let version = kani_version();

    let mut results = Vec::new();
    let mut aggregate_ok = true;
    for harness in &harnesses {
        let started = Instant::now();
        let output = Command::new("cargo")
            .args(["kani", "--harness", harness])
            .current_dir(harness_dir)
            .output();
        let seconds = started.elapsed().as_secs_f64();
        let (raw, category, exit_code, diagnostics) = match output {
            Ok(output) => {
                let text = format!(
                    "{}{}",
                    String::from_utf8_lossy(&output.stdout),
                    String::from_utf8_lossy(&output.stderr)
                );
                let raw = if text.contains("VERIFICATION:- SUCCESSFUL") {
                    "verified"
                } else if text.contains("VERIFICATION:- FAILED") {
                    "failed"
                } else if output.status.success() {
                    "verified"
                } else if text.contains("error: could not compile") || text.contains("error[E") {
                    "build_error"
                } else {
                    "tool_error"
                };
                (
                    raw,
                    if raw == "failed" { Some("counterexample") } else { None },
                    output.status.code(),
                    diagnostics_summary(&text),
                )
            }
            Err(error) => ("tool_error", None, None, error.to_string()),
        };
        let status = classify_result(EvidenceMethod::Kani, raw, category);
        if status != EvidenceStatus::ModelChecked {
            aggregate_ok = false;
        }
        eprintln!("kani {harness} {} {}", raw, status.as_str());
        results.push(json!({
            "name": harness,
            "status": raw,
            "evidence_status": status.as_str(),
            "exit_code": exit_code,
            "seconds": seconds,
            "diagnostics": diagnostics
        }));
    }

    let status = if aggregate_ok {
        "verified"
    } else if results.iter().any(|r| r["status"] == "failed") {
        "failed"
    } else {
        "tool_error"
    };
    let report = json!({
        "schema": "definitely-proved.kani.v1",
        "adapter": "kani",
        "package": relative,
        "crate": contract["crate"],
        "version": contract["version"],
        "source_sha256": contract["source_sha256"],
        "status": status,
        "evidence_status": if aggregate_ok { "model_checked" } else { "failed" },
        "tool": {
            "kani": version,
            "command": format!("cargo kani --harness <name> (cwd {})", harness_dir.strip_prefix(dir).unwrap_or(harness_dir).display())
        },
        "trust_boundaries": [
            "Kani is a bounded model checker: results depend on harness assertions/assumptions, unwinding bounds and Kani/CBMC tool trust.",
            "Evidence concerns the pinned upstream Rust crate directly, not an adapted Rattle source.",
            "Only the listed harness properties and input bounds are covered; all other functions, inputs, and execution modes are outside this contract."
        ],
        "harnesses": results,
        "stale": false
    });
    write_text(
        &dir.join("out").join("kani.json"),
        &(serde_json::to_string_pretty(&report).unwrap() + "\n"),
    )?;
    Ok(report)
}

pub fn verify_package(package_arg: &str) -> Result<(), String> {
    let root = project_root();
    let relative = package_relative(package_arg);
    let dir = root.join(&relative);
    if !dir.is_dir() {
        return Err(format!("package not found: {relative}"));
    }
    let report = verify_package_at(&dir, &relative)?;
    if report["status"] == "verified" {
        Ok(())
    } else {
        Err(format!("{relative}: Kani verification failed"))
    }
}

#[allow(dead_code)]
pub fn package_dir(package_arg: &str) -> PathBuf {
    project_root().join(package_relative(package_arg))
}

#[allow(dead_code)]
pub fn report_text(package_arg: &str) -> Result<String, String> {
    read_text(&package_dir(package_arg).join("out").join("kani.json"))
}
