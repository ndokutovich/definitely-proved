use crate::contract::verify_contract;
use crate::util::{project_root, write_text};
use serde_json::json;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

fn unique_tmp(prefix: &str) -> PathBuf {
    std::env::temp_dir().join(format!(
        "{prefix}-{}-{}",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0)
    ))
}

fn copy_tree(src: &Path, dst: &Path) -> Result<(), String> {
    fs::create_dir_all(dst).map_err(|e| e.to_string())?;
    for entry in fs::read_dir(src).map_err(|e| e.to_string())?.flatten() {
        let from = entry.path();
        let to = dst.join(entry.file_name());
        if from.is_dir() {
            copy_tree(&from, &to)?;
        } else {
            fs::copy(&from, &to).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

fn normalize_summary(line: &str) -> String {
    match line.find("; finished in ") {
        Some(idx) => line[..idx].to_string(),
        None => line.trim().to_string(),
    }
}

pub fn test_native(package_arg: &str) -> Result<(), String> {
    let root = project_root();
    let trimmed = package_arg.trim_end_matches('/');
    let relative = if trimmed.starts_with("contracts/") {
        trimmed.to_string()
    } else {
        format!("contracts/{trimmed}")
    };
    let dir = root.join(&relative);
    let contract = verify_contract(&dir)?;
    let native = contract
        .get("native_tests")
        .ok_or_else(|| format!("{relative}: contract.json has no native_tests pin"))?;
    if native.get("kind").and_then(|v| v.as_str()) != Some("auxiliary") {
        return Err(format!("{relative}: native_tests.kind must be \"auxiliary\""));
    }
    let lock_rel = native
        .get("lock_file")
        .and_then(|v| v.as_str())
        .ok_or_else(|| format!("{relative}: native_tests.lock_file is missing"))?;
    let lock_sha = native
        .get("lock_sha256")
        .and_then(|v| v.as_str())
        .ok_or_else(|| format!("{relative}: native_tests.lock_sha256 is missing"))?;
    let manifest_rel = contract["manifest"]
        .as_str()
        .ok_or_else(|| format!("{relative}: contract.json manifest is missing"))?;
    let crate_root = dir
        .join(manifest_rel)
        .parent()
        .map(|p| p.to_path_buf())
        .ok_or_else(|| format!("{relative}: bad manifest path"))?;

    let tmp = unique_tmp("dp-native-tests");
    let crate_copy = tmp.join("crate");
    let result = (|| -> Result<(), String> {
        copy_tree(&crate_root, &crate_copy)?;
        fs::copy(dir.join(lock_rel), crate_copy.join("Cargo.lock"))
            .map_err(|e| format!("copy pinned Cargo.lock: {e}"))?;
        let output = Command::new("cargo")
            .args(["test", "--locked"])
            .current_dir(&crate_copy)
            .env("CARGO_TARGET_DIR", tmp.join("target"))
            .output();
        let (status, exit_code, summaries, diagnostics) = match output {
            Ok(output) => {
                let text = format!(
                    "{}{}",
                    String::from_utf8_lossy(&output.stdout),
                    String::from_utf8_lossy(&output.stderr)
                );
                let summaries: Vec<String> = text
                    .lines()
                    .filter(|line| line.starts_with("test result:"))
                    .map(normalize_summary)
                    .collect();
                let status = if output.status.success() { "passed" } else { "failed" };
                let diagnostics = if output.status.success() {
                    String::new()
                } else {
                    text
                };
                (status, output.status.code(), summaries, diagnostics)
            }
            Err(error) => ("tool_error", None, Vec::new(), error.to_string()),
        };
        let report = json!({
            "schema":"definitely-proved.native-tests.v1",
            "package":relative,
            "kind":"auxiliary",
            "note":"Auxiliary empirical evidence about the unmodified upstream crate; not part of the Rattle proof.",
            "tool":"cargo test --locked",
            "lock_file":lock_rel,
            "lock_sha256":lock_sha,
            "dependencies":native.get("dependencies").cloned().unwrap_or(json!({})),
            "status":status,
            "exit_code":exit_code,
            "summaries":summaries,
            "diagnostics":diagnostics
        });
        write_text(
            &dir.join("out").join("native-tests.json"),
            &(serde_json::to_string_pretty(&report).unwrap() + "\n"),
        )?;
        println!(
            "native-tests {} {} (auxiliary, Cargo.lock sha256 {})",
            relative,
            status,
            &lock_sha[..12.min(lock_sha.len())]
        );
        if status == "passed" {
            Ok(())
        } else {
            Err(format!("native tests failed for {relative}"))
        }
    })();
    let _ = fs::remove_dir_all(&tmp);
    result
}
