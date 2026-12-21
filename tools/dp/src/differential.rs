use crate::ast::parse_function;
use crate::contract::verify_contract;
use crate::util::{project_root, read_text, sha256_bytes, write_text};
use serde_json::{json, Value};
use std::fs;
use std::path::PathBuf;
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

fn package_relative(package_arg: &str) -> String {
    let trimmed = package_arg.trim_end_matches('/');
    if trimmed.starts_with("contracts/") {
        trimmed.to_string()
    } else {
        format!("contracts/{trimmed}")
    }
}

fn resolve_param_type(ty: &str, contract: &Value) -> String {
    if let Some(mapped) = contract
        .pointer("/scope/instantiation")
        .and_then(|v| v.as_object())
        .and_then(|m| m.get(ty))
        .and_then(|v| v.as_str())
    {
        return mapped.to_string();
    }
    ty.to_string()
}

fn is_numeric(ty: &str) -> bool {
    ["u8", "u16", "u32", "u64"].contains(&ty)
}

fn enumerate_inputs(values: &[u64], arity: usize) -> Result<Vec<Vec<u64>>, String> {
    let total = values.len().checked_pow(arity as u32).unwrap_or(usize::MAX);
    if total > 100_000 {
        return Err(format!("differential domain too large: {total} inputs"));
    }
    let mut inputs: Vec<Vec<u64>> = vec![Vec::new()];
    for _ in 0..arity {
        let mut next = Vec::new();
        for prefix in &inputs {
            for value in values {
                let mut row = prefix.clone();
                row.push(*value);
                next.push(row);
            }
        }
        inputs = next;
    }
    Ok(inputs)
}

fn format_call_result(return_type: &str, call: &str) -> Result<String, String> {
    if let Some(inner) = return_type.strip_prefix("Option<").and_then(|s| s.strip_suffix('>')) {
        if inner == "bool" || is_numeric(inner) {
            return Ok(format!(
                "    match {call} {{\n        Some(value) => println!(\"Some({{}})\", value),\n        None => println!(\"None\"),\n    }}"
            ));
        }
        return Err(format!("differential does not support Option<{inner}> formatting"));
    }
    if return_type == "bool" || is_numeric(return_type) {
        return Ok(format!("    println!(\"{{}}\", {call});"));
    }
    Err(format!("differential does not support return type {return_type}"))
}

pub fn run_differential(package_arg: &str) -> Result<(), String> {
    let root = project_root();
    let relative = package_relative(package_arg);
    let dir = root.join(&relative);
    let contract = verify_contract(&dir)?;
    let adapter = contract
        .get("adapter")
        .and_then(|v| v.as_str())
        .unwrap_or_else(|| match contract["crate"].as_str().unwrap_or("") {
            "integer-sqrt" => "integer-sqrt",
            "checked_int_cast" => "checked-int-cast",
            _ => "ast",
        });
    if adapter != "ast" {
        return Err(format!(
            "{relative}: differential oracle currently supports adapter=ast packages only (got {adapter})"
        ));
    }
    let source_rel = contract["source"].as_str().unwrap_or("");
    let source_path = dir.join(source_rel);
    let source = read_text(&source_path)?;
    let symbol = contract["symbol"].as_str().unwrap_or("");
    let ast = parse_function(&source, symbol)?;
    let params: Vec<(String, String)> = ast
        .params
        .iter()
        .map(|(name, ty)| (name.clone(), resolve_param_type(ty, &contract)))
        .collect();
    for (name, ty) in &params {
        if !is_numeric(ty) {
            return Err(format!(
                "{relative}: differential oracle supports numeric integer parameters; {name}: {ty} is unsupported"
            ));
        }
    }
    let return_type = crate::ast::resolved_return_type(&ast, &contract)?;
    let values = crate::ast_audit::bounded_domain(&ast);
    let inputs = enumerate_inputs(&values, params.len())?;
    let generic_suffix = if ast.generics.is_empty() {
        String::new()
    } else {
        let mut args = Vec::new();
        for generic in &ast.generics {
            let mapped = contract
                .pointer("/scope/instantiation")
                .and_then(|v| v.as_object())
                .and_then(|m| m.get(generic))
                .and_then(|v| v.as_str())
                .ok_or_else(|| format!("missing instantiation for generic {generic}"))?;
            args.push(mapped.to_string());
        }
        format!("::<{}>", args.join(", "))
    };

    let source_for_rust = source_path
        .to_string_lossy()
        .replace('\\', "/")
        .replace('"', "\\\"");
    let mut harness = format!(
        "#[path = \"{source_for_rust}\"]\nmod upstream;\n\nfn main() {{\n"
    );
    let mut expected: Vec<(Vec<u64>, String)> = Vec::new();
    for row in &inputs {
        let args: Vec<String> = row
            .iter()
            .zip(params.iter())
            .map(|(value, (_, ty))| format!("{value}{ty}"))
            .collect();
        let call = format!(
            "upstream::{symbol}{generic_suffix}({})",
            args.join(", ")
        );
        harness.push_str(&format_call_result(&return_type, &call)?);
        harness.push('\n');
        let env: Vec<(String, u64)> = params
            .iter()
            .map(|(name, _)| name.clone())
            .zip(row.iter().copied())
            .collect();
        let adapted = crate::ast_audit::eval_ast_oracle(&ast.body, &env)?;
        expected.push((row.clone(), adapted));
    }
    harness.push_str("}\n");

    let tmp = unique_tmp("dp-differential");
    let result = (|| -> Result<Value, String> {
        fs::create_dir_all(tmp.join("src")).map_err(|e| e.to_string())?;
        write_text(
            &tmp.join("Cargo.toml"),
            "[package]\nname = \"dp-differential-oracle\"\nversion = \"0.0.0\"\nedition = \"2021\"\n",
        )?;
        write_text(&tmp.join("src").join("main.rs"), &harness)?;
        let output = Command::new("cargo")
            .args(["run", "--quiet", "--offline", "--release"])
            .current_dir(&tmp)
            .env("CARGO_TARGET_DIR", tmp.join("target"))
            .output()
            .map_err(|e| format!("run cargo oracle: {e}"))?;
        let stdout = String::from_utf8_lossy(&output.stdout).to_string();
        let stderr = String::from_utf8_lossy(&output.stderr).to_string();
        let lines: Vec<&str> = stdout.lines().filter(|l| !l.trim().is_empty()).collect();
        let mut mismatches = Vec::new();
        if output.status.success() {
            if lines.len() != expected.len() {
                mismatches.push(json!({
                    "error": format!("expected {} output lines, got {}", expected.len(), lines.len())
                }));
            } else {
                for ((row, adapted), upstream) in expected.iter().zip(lines.iter()) {
                    if adapted != upstream {
                        mismatches.push(json!({
                            "inputs": row,
                            "upstream": upstream,
                            "adapted": adapted
                        }));
                    }
                }
            }
        }
        let status = if output.status.success() && mismatches.is_empty() {
            "passed"
        } else {
            "failed"
        };
        let src_lib = read_text(&dir.join("src").join("lib.rt"))?;
        let report = json!({
            "schema": "definitely-proved.differential.v1",
            "package": relative,
            "kind": "auxiliary",
            "note": "Bounded differential oracle between the pinned upstream Rust function (release harness, debug_assert disabled) and the adapted AST semantics; empirical evidence only, not a proof.",
            "tool": "cargo run --offline --release (temporary Rust harness)",
            "source": source_rel,
            "source_sha256": contract["source_sha256"],
            "adapted_src_sha256": sha256_bytes(src_lib.as_bytes()),
            "inputs_total": expected.len(),
            "mismatches": mismatches,
            "status": status,
            "exit_code": output.status.code(),
            "diagnostics": if status == "passed" { String::new() } else { stderr }
        });
        write_text(
            &dir.join("out").join("differential.json"),
            &(serde_json::to_string_pretty(&report).unwrap() + "\n"),
        )?;
        println!(
            "differential {} {} ({} inputs, {} mismatches)",
            relative,
            status,
            report["inputs_total"],
            report["mismatches"].as_array().map(|a| a.len()).unwrap_or(0)
        );
        if status == "passed" {
            Ok(report)
        } else {
            Err(format!("differential oracle failed for {relative}"))
        }
    })();
    let _ = fs::remove_dir_all(&tmp);
    result.map(|_| ())
}

pub fn run_all() -> Result<(), String> {
    let root = project_root();
    let entries = fs::read_dir(root.join("contracts")).map_err(|e| e.to_string())?;
    let mut names: Vec<String> = entries
        .flatten()
        .filter(|e| e.path().join("contract.json").is_file())
        .filter_map(|e| e.file_name().to_str().map(|s| s.to_string()))
        .collect();
    names.sort();
    for name in names {
        let contract: Value =
            serde_json::from_str(&read_text(&root.join("contracts").join(&name).join("contract.json"))?)
                .map_err(|e| e.to_string())?;
        let adapter = contract
            .get("adapter")
            .and_then(|v| v.as_str())
            .unwrap_or_else(|| match contract["crate"].as_str().unwrap_or("") {
                "integer-sqrt" => "integer-sqrt",
                "checked_int_cast" => "checked-int-cast",
                _ => "ast",
            });
        if adapter == "ast" {
            run_differential(&name)?;
        }
    }
    Ok(())
}
