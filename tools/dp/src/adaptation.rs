use crate::ast::{compile_function, parse_function};
use crate::contract::verify_contract;
use crate::util::{project_root, read_text, sha256_bytes, write_text};
use serde_json::json;
use std::fs;

fn package_relative(package_arg: &str) -> String {
    let trimmed = package_arg.trim_end_matches('/');
    if trimmed.starts_with("contracts/") {
        trimmed.to_string()
    } else {
        format!("contracts/{trimmed}")
    }
}

pub fn verify_adaptation(package_arg: &str) -> Result<(), String> {
    let root = project_root();
    let relative = package_relative(package_arg);
    let dir = root.join(&relative);
    let contract = verify_contract(&dir)?;
    let source_rel = contract["source"].as_str().unwrap_or("");
    let source = read_text(&dir.join(source_rel))?;
    let adapter = contract
        .get("adapter")
        .and_then(|v| v.as_str())
        .unwrap_or_else(|| match contract["crate"].as_str().unwrap_or("") {
            "integer-sqrt" => "integer-sqrt",
            "checked_int_cast" => "checked-int-cast",
            _ => "ast",
        })
        .to_string();
    let rules = contract
        .pointer("/adaptation/rules")
        .and_then(|v| v.as_array())
        .cloned()
        .unwrap_or_default();
    if adapter == "kani" {
        let harnesses = crate::kani::validate_config(&contract, &dir)?;
        let report = json!({
            "schema": "definitely-proved.adaptation.v1",
            "package": relative,
            "adapter": adapter,
            "kind": "kani-direct-harness",
            "source": source_rel,
            "source_sha256": contract["source_sha256"],
            "src_lib_sha256": null,
            "generated_rattle_sha256": null,
            "syntactic_match": null,
            "semantic_status": "direct_harness",
            "adaptation_rules": rules,
            "checks": [
                "Pinned source SHA-256 matches contract.json",
                "Kani harness depends directly on the vendored upstream crate; no Rattle port",
                format!("Harnesses: {}", harnesses.join(", "))
            ],
            "note": "Direct Kani harness on the pinned Rust crate; no source adaptation to Rattle."
        });
        write_text(
            &dir.join("out").join("adaptation.json"),
            &(serde_json::to_string_pretty(&report).unwrap() + "\n"),
        )?;
        println!("adaptation {} {} syntactic_match=null semantic={}", relative, report["adapter"], report["semantic_status"]);
        return Ok(());
    }
    let src_lib_path = dir.join("src").join("lib.rt");
    let src_lib = read_text(&src_lib_path)?;
    let src_lib_sha = sha256_bytes(src_lib.as_bytes());

    let (kind, generated_sha, syntactic_match, semantic_status, checks) = match adapter.as_str() {
        "ast" => {
            let symbol = contract["symbol"]
                .as_str()
                .ok_or_else(|| "contract.json: symbol is missing".to_string())?;
            let ast = parse_function(&source, symbol)?;
            let expected = compile_function(&ast, &contract)?;
            let generated_sha = sha256_bytes(expected.as_bytes());
            let matches = expected == src_lib;
            let mut checks: Vec<String> = vec![
                "Pinned source SHA-256 matches contract.json".into(),
                "Function parsed by restricted AST parser".into(),
                "Rattle source regenerated deterministically from AST + contract".into(),
            ];
            if source.contains(".is_multiple_of(") {
                checks.push("Method call is_multiple_of normalized to `(value % divisor) == 0`".into());
            }
            (
                "syntactic-ast".to_string(),
                Some(generated_sha),
                Some(matches),
                "syntactic_adaptation_only",
                checks,
            )
        }
        "checked-ops" => {
            let functions = crate::checked_ops::functions(&contract)?;
            let expected = crate::checked_ops::compile_library(&functions, &[])?;
            let generated_sha = sha256_bytes(expected.as_bytes());
            let matches = expected == src_lib;
            (
                "template-checked-ops".to_string(),
                Some(generated_sha),
                Some(matches),
                "trusted_option_expansion",
                vec![
                    "Upstream generic helpers instantiated at T=u32".into(),
                    "Template regeneration from contract.json matches src/lib.rt".into(),
                    "Option/?/checked_* expansion and overflow/zero guards remain a trusted normalization".into(),
                ],
            )
        }
        other => {
            let mut checks = vec![
                "Pinned source SHA-256 matches contract.json".into(),
                "Manual source-port normalization recorded in contract.json.adaptation.rules; not mechanically re-proved".into(),
            ];
            if let Some(loop_cfg) = contract.get("loop_adapter") {
                let variable = loop_cfg["variable"].as_str().unwrap_or("");
                let invariant_file = loop_cfg["invariant_file"].as_str().unwrap_or("");
                let text = read_text(&dir.join(invariant_file))?;
                for required in [format!("loop-{variable}"), format!("loop-{variable}-measure")] {
                    if !text.contains(&required) {
                        return Err(format!("{relative}: loop invariant file missing {required}"));
                    }
                }
                if !src_lib.contains(&format!("let mut {variable}")) || !src_lib.contains("while ") {
                    return Err(format!(
                        "{relative}: loop adapter expects `let mut {variable}` and a while loop in src/lib.rt"
                    ));
                }
                checks.push(format!(
                    "Loop adapter kind=while variable={variable} measure={} verified in {invariant_file} and src/lib.rt",
                    loop_cfg["measure"].as_str().unwrap_or("")
                ));
            }
            (
                format!("manual-{other}"),
                None,
                None,
                "trusted_normalization",
                checks,
            )
        }
    };

    let report = json!({
        "schema": "definitely-proved.adaptation.v1",
        "package": relative,
        "adapter": adapter,
        "kind": kind,
        "source": source_rel,
        "source_sha256": contract["source_sha256"],
        "src_lib_sha256": src_lib_sha,
        "generated_rattle_sha256": generated_sha,
        "syntactic_match": syntactic_match,
        "semantic_status": semantic_status,
        "adaptation_rules": rules,
        "checks": checks,
        "note": "Syntactic regeneration proves the checked Rattle source matches the declared adapter output; it does not by itself prove semantic equivalence of manual normalizations."
    });
    write_text(
        &dir.join("out").join("adaptation.json"),
        &(serde_json::to_string_pretty(&report).unwrap() + "\n"),
    )?;
    println!(
        "adaptation {} {} syntactic_match={} semantic={}",
        relative,
        adapter,
        report["syntactic_match"],
        semantic_status
    );
    if syntactic_match == Some(false) {
        return Err(format!("{relative}: src/lib.rt does not match regenerated adapter output"));
    }
    Ok(())
}

pub fn verify_all() -> Result<(), String> {
    let root = project_root();
    let entries = fs::read_dir(root.join("contracts")).map_err(|e| e.to_string())?;
    let mut names: Vec<String> = entries
        .flatten()
        .filter(|e| e.path().join("contract.json").is_file())
        .filter_map(|e| e.file_name().to_str().map(|s| s.to_string()))
        .collect();
    names.sort();
    for name in names {
        verify_adaptation(&name)?;
    }
    Ok(())
}
