use crate::ast::{compile_function, parse_function, Condition, Expr, FunctionAst, Operand};
use crate::ast_audit::generate_ast_mutants;
use crate::rattle::{
    build_index, compiler_info, copy_dir_excluding, output_of, run_bazel, run_bazel_binary,
    verify_package,
};
use crate::util::{read_text, sha256_file, write_text};
use serde_json::{json, Value};
use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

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

fn copy_tree_all(src: &Path, dst: &Path) -> Result<(), String> {
    fs::create_dir_all(dst).map_err(|e| e.to_string())?;
    for entry in fs::read_dir(src).map_err(|e| e.to_string())?.flatten() {
        let from = entry.path();
        let to = dst.join(entry.file_name());
        if from.is_dir() {
            copy_tree_all(&from, &to)?;
        } else {
            fs::copy(&from, &to).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

fn write_variant_package(
    dir: &Path,
    target: &str,
    rt: &str,
    specs: Option<&Path>,
    proofs: &[&Path],
) -> Result<(), String> {
    if dir.exists() {
        fs::remove_dir_all(dir).map_err(|e| e.to_string())?;
    }
    fs::create_dir_all(dir.join("src")).map_err(|e| e.to_string())?;
    write_text(
        &dir.join("BUILD.bazel"),
        &format!(
            "load(\"//bazel:rules.bzl\", \"rattle_library\")\n\nrattle_library(\n    name = \"{target}\",\n    deps = [\"//library/std\"],\n)\n"
        ),
    )?;
    write_text(&dir.join("src").join("lib.rt"), rt)?;
    if let Some(specs_file) = specs {
        fs::create_dir_all(dir.join("specs")).map_err(|e| e.to_string())?;
        fs::copy(specs_file, dir.join("specs").join("Lib.antt")).map_err(|e| e.to_string())?;
    }
    for proof in proofs {
        let file_name = proof.file_name().and_then(|n| n.to_str()).unwrap_or("Lib.antt");
        fs::create_dir_all(dir.join("proofs")).map_err(|e| e.to_string())?;
        fs::copy(proof, dir.join("proofs").join(file_name)).map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn cargo_test(source_dir: &Path, label: &str) -> Value {
    let tmp = unique_tmp("dp-native");
    let crate_dir = tmp.join("crate");
    let _ = copy_tree_all(source_dir, &crate_dir);
    let output = Command::new("cargo")
        .args([
            "test",
            "--offline",
            "--manifest-path",
            &crate_dir.join("Cargo.toml").to_string_lossy(),
        ])
        .env("CARGO_TARGET_DIR", tmp.join("target"))
        .output();
    let _ = fs::remove_dir_all(&tmp);
    match output {
        Ok(output) => {
            let text = output_of(&output);
            let summaries: Vec<String> = text
                .lines()
                .filter(|l| l.starts_with("test result:"))
                .map(|l| l.to_string())
                .collect();
            let status = if output.status.success() { "passed" } else { "failed" };
            json!({
                "tool":"cargo test --offline","toolchain":null,"source":label,"status":status,
                "exit_code":output.status.code(),"summaries":summaries,
                "note":"Native tests exercise the unmodified Rust crate only; body mutants exist as separate Rattle .rt variants."
            })
        }
        Err(error) => json!({
            "tool":"cargo test --offline","source":label,"status":"tool_error","exit_code":Value::Null,
            "summaries":[],"note":error.to_string()
        }),
    }
}

fn summarize_rattle(entries: &[(String, Value)]) -> Value {
    let count_status = |s: &str| entries.iter().filter(|(_, v)| v["status"] == s).count();
    let count_category = |c: &str| entries.iter().filter(|(_, v)| v["category"] == c).count();
    json!({
        "variants_total":entries.len(),
        "accepted":count_status("accepted"),
        "rejected":count_status("rejected"),
        "proof_failures":count_category("proof_failure"),
        "build_or_tool_errors":count_category("build_or_tool_error"),
        "tool_errors":count_category("tool_error")
    })
}

fn mutation_results(
    js_rows: &[Value],
    variants: &[(String, String)],
    results: &[(String, Value)],
) -> Vec<Value> {
    variants
        .iter()
        .enumerate()
        .map(|(index, (id, code))| {
            let row = js_rows
                .iter()
                .find(|row| row["code"] == *code)
                .or_else(|| js_rows.get(index))
                .cloned()
                .unwrap_or(Value::Null);
            let result = results
                .iter()
                .find(|(variant_id, _)| variant_id == id)
                .map(|(_, v)| v.clone())
                .unwrap_or(Value::Null);
            json!({
                "id":id,
                "code":code,
                "witness":{
                    "difference":row.pointer("/difference").cloned().unwrap_or(Value::Null),
                    "contract_violation":row.pointer("/rejected").cloned().unwrap_or(Value::Null)
                },
                "bounded_enumeration":{
                    "status":row.get("status").cloned().unwrap_or(Value::Null),
                    "difference":row.pointer("/difference").cloned().unwrap_or(Value::Null),
                    "rejected":row.pointer("/rejected").cloned().unwrap_or(Value::Null)
                },
                "rattle":{
                    "status":result["status"].clone(),
                    "category":result["category"].clone(),
                    "exit_code":result["exit_code"].clone(),
                    "label":result["label"].clone(),
                    "rt":format!("out/variants/{id}.rt"),
                    "diagnostics":result["diagnostics"].clone()
                }
            })
        })
        .collect()
}

fn bounded_summary(report: &Value, report_path: &str, domain: &str, mutants_total: usize) -> Value {
    let rows = report["rows"].as_array().cloned().unwrap_or_default();
    json!({
        "tool":"bounded-enumeration",
        "report":report_path,
        "cases":report["cases"],
        "mutants_total":mutants_total,
        "killed":rows.iter().filter(|r| r["status"]=="killed").count(),
        "survived":rows.iter().filter(|r| r["status"]=="survived").count(),
        "equivalent":rows.iter().filter(|r| r["status"]=="equivalent").count(),
        "baseline_failure":report.get("failure").cloned().unwrap_or(Value::Null),
        "domain":domain
    })
}

fn write_report(dir: &Path, checkout_target: &Path, report: &Value) -> Result<(), String> {
    let text = serde_json::to_string_pretty(report).unwrap() + "\n";
    write_text(&dir.join("out").join("rattle.json"), &text)?;
    write_text(&checkout_target.join("out").join("rattle.json"), &text)?;
    Ok(())
}

fn install(root: &Path, rattle_dir: &Path, relative: &str) -> Result<PathBuf, String> {
    let src = root.join(relative);
    let dst = rattle_dir.join(relative);
    copy_dir_excluding(&src, &dst, &["tools", "out", "target", "Cargo.lock", "node_modules"])?;
    Ok(dst)
}

pub fn check_clamp(root: &Path, rattle_dir: &Path) -> Result<(), String> {
    let contract_dir = root.join("contracts").join("clamp");
    let checkout_dir = install(root, rattle_dir, "contracts/clamp")?;
    let contract: Value = serde_json::from_str(&read_text(&contract_dir.join("contract.json"))?)
        .map_err(|e| e.to_string())?;
    let source = read_text(&contract_dir.join("upstream").join("clamp-0.1.0").join("src").join("lib.rs"))?;
    let ast = parse_function(&source, "clamp")?;
    let variants_ast: Vec<(String, String, Expr)> = vec![
        ("zero".into(), "0".into(), Expr::Number(0)),
        ("low".into(), "low".into(), Expr::Ident("low".into())),
        ("value".into(), "value".into(), Expr::Ident("value".into())),
        ("high".into(), "high".into(), Expr::Ident("high".into())),
        (
            "min-value-high".into(),
            "min(value, high)".into(),
            Expr::If {
                cond: Condition {
                    left: Operand::Ident("value".into()),
                    op: "<".into(),
                    right: Operand::Ident("high".into()),
                },
                then: Box::new(Expr::Ident("value".into())),
                otherwise: Some(Box::new(Expr::Ident("high".into()))),
            },
        ),
        (
            "max-value-low".into(),
            "max(value, low)".into(),
            Expr::If {
                cond: Condition {
                    left: Operand::Ident("value".into()),
                    op: ">".into(),
                    right: Operand::Ident("low".into()),
                },
                then: Box::new(Expr::Ident("value".into())),
                otherwise: Some(Box::new(Expr::Ident("low".into()))),
            },
        ),
    ];
    let variants_dir = contract_dir.join("out").join("variants");
    fs::create_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    let compile_variant = |body: Expr| -> Result<String, String> {
        let mutated = FunctionAst { body, ..ast.clone() };
        compile_function(&mutated, &contract)
    };
    let original_rt = compile_variant(ast.body.clone())?;
    write_text(&variants_dir.join("original.rt"), &original_rt)?;
    let pkg_root = rattle_dir.join("proofslop").join("clamp");
    if pkg_root.exists() {
        fs::remove_dir_all(&pkg_root).map_err(|e| e.to_string())?;
    }
    let specs = contract_dir.join("specs").join("Lib.antt");
    let proofs = contract_dir.join("proofs").join("Lib.antt");
    let mut entries: Vec<(String, String)> = vec![("original".into(), original_rt.clone())];
    for (id, _, body) in &variants_ast {
        let rt = compile_variant(body.clone())?;
        write_text(&variants_dir.join(format!("{id}.rt")), &rt)?;
        entries.push((id.clone(), rt));
    }
    let mut results: Vec<(String, Value)> = Vec::new();
    for (index, (id, rt)) in entries.iter().enumerate() {
        let target = format!("clamp_{}", id.replace('-', "_"));
        let dir = pkg_root.join(id);
        let original_rt = index == 0;
        if original_rt {
            write_variant_package(&dir, &target, rt, Some(&specs), &[&proofs])?;
        } else {
            write_variant_package(&dir, &target, rt, Some(&specs), &[&proofs])?;
        }
        let label = format!("//proofslop/clamp/{id}:{target}");
        let mut result = run_bazel(rattle_dir, &label);
        result["label"] = Value::String(label);
        println!("rattle {id} {} {}", result["status"].as_str().unwrap_or(""), result["category"].as_str().unwrap_or(""));
        results.push((id.clone(), result));
    }
    let proofslop: Value = serde_json::from_str(&read_text(&contract_dir.join("out").join("clamp.proofslop.json"))?)
        .map_err(|e| e.to_string())?;
    let rows = proofslop["rows"].as_array().cloned().unwrap_or_default();
    let variants_pairs: Vec<(String, String)> = variants_ast
        .iter()
        .map(|(id, code, _)| (id.clone(), code.clone()))
        .collect();
    let mutations = mutation_results(&rows, &variants_pairs, &results);
    let original = &results[0].1;
    let report = json!({
        "schema":"definitely-proved.verification.v1",
        "contract":{
            "crate":contract["crate"],"version":contract["version"],"license":contract["license"],
            "symbol":contract["symbol"],"source":contract["source"],"source_sha256":contract["source_sha256"],
            "crate_sha256":contract["crate_sha256"],"scope":contract["scope"],
            "requires":contract["contract"]["requires"],"ensures":contract["contract"]["ensures"],
            "adaptation":contract["adaptation"]
        },
        "compiler":compiler_info(rattle_dir),
        "trust_boundaries":[
            "Source-port: the Rust function is adapted to Rattle by the restricted AST parser; Rattle frontend lowering to MIR is trusted.",
            "Only clamp<T: PartialOrd> instantiated at T=u32 is covered; other instantiations and the PartialOrd bound are not verified.",
            "debug_assert!(low < high) is dropped; contract requires low <= high and describes release behavior.",
            "Rattle proofs are about MIR; the verified backend and the x86/Linux model assumptions apply.",
            "build/rattle links AnTT and is itself unverified; bootstrap self-host equality is recorded in compiler.bootstrap."
        ],
        "assumptions":[
            "Inputs are u32 with low <= high; no overflow occurs in the body.",
            "Specs.clamp is the AnTT definition in specs/Lib.antt: value clamped to [low, high].",
            "Concrete difference witnesses come from the bounded finite-domain enumeration; Rattle rejection is a universal proof failure under the contract."
        ],
        "native_tests":cargo_test(&contract_dir.join("upstream").join("clamp-0.1.0"),"upstream/clamp-0.1.0 (unmodified copy)"),
        "bounded_enumeration":bounded_summary(&proofslop,"out/clamp.proofslop.json","0 <= low <= high <= 3, 0 <= value <= 4 (50 triples)",6),
        "rattle_check":{
            "tool":"bazel + build/rattle",
            "original":{
                "status":original["status"],"category":original["category"],
                "label":"//proofslop/clamp/original:clamp_original","rt":"out/variants/original.rt",
                "diagnostics":original["diagnostics"]
            },
            "summary":summarize_rattle(&results)
        },
        "mutation_results":mutations
    });
    println!("rattle_check {}", report["rattle_check"]["summary"]);
    write_report(&contract_dir, &checkout_dir, &report)
}

fn resume_template(body: &str) -> String {
    format!(
        "#[total]\npub fn experience(days: u32, agents: u32) -> u32\n    requires {{ (0 < days) × (days ≤ 5) × (0 < agents) × (agents ≤ 1000) }}\n    ensures {{ result ≡ days * agents }}\n{{\n    {body}\n}}\n"
    )
}

pub fn check_resume(root: &Path, rattle_dir: &Path) -> Result<(), String> {
    let contract_dir = root.join("contracts").join("resume");
    let checkout_dir = install(root, rattle_dir, "contracts/resume")?;
    let original_rt = read_text(&contract_dir.join("src").join("lib.rt"))?;
    let variants: Vec<(&str, &str, &str)> = vec![
        ("zero", "0", "0"),
        ("days", "days", "days"),
        ("agents", "agents", "agents"),
        ("sum", "days + agents", "days + agents"),
        ("max", "max(days, agents)", "if days > agents {\n        days\n    } else {\n        agents\n    }"),
        ("u32-max", "u32::MAX", "4294967295"),
    ];
    let variants_dir = contract_dir.join("out").join("variants");
    fs::create_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    write_text(&variants_dir.join("original.rt"), &original_rt)?;
    let pkg_root = rattle_dir.join("proofslop").join("resume");
    if pkg_root.exists() {
        fs::remove_dir_all(&pkg_root).map_err(|e| e.to_string())?;
    }
    let proof_auto = contract_dir.join("proofs").join("Lib.antt");
    let mut entries: Vec<(String, String)> = vec![("original".into(), original_rt.clone())];
    for (id, _, body) in &variants {
        let rt = resume_template(body);
        write_text(&variants_dir.join(format!("{id}.rt")), &rt)?;
        entries.push((id.to_string(), rt));
    }
    let mut results: Vec<(String, Value)> = Vec::new();
    for (id, rt) in &entries {
        let target = format!("experience_{}", id.replace('-', "_"));
        let dir = pkg_root.join(id);
        write_variant_package(&dir, &target, rt, None, &[&proof_auto])?;
        let label = format!("//proofslop/resume/{id}:{target}");
        let mut result = run_bazel(rattle_dir, &label);
        result["label"] = Value::String(label);
        println!("rattle {id} {} {}", result["status"].as_str().unwrap_or(""), result["category"].as_str().unwrap_or(""));
        results.push((id.clone(), result));
    }
    let positive = run_bazel(rattle_dir, "//contracts/resume/app:resume_app");
    let (stdout, exit_code) = if positive["status"] == "accepted" {
        run_bazel_binary(rattle_dir, "bazel-bin/contracts/resume/app/resume_app")
    } else {
        (String::new(), -1)
    };
    let mut positive = positive;
    positive["stdout"] = Value::String(stdout.clone());
    positive["stdout_exit_code"] = json!(exit_code);
    let negative = {
        let neg_dir = checkout_dir.join("app_neg");
        let _ = fs::remove_dir_all(&neg_dir);
        fs::create_dir_all(neg_dir.join("src")).map_err(|e| e.to_string())?;
        fs::create_dir_all(neg_dir.join("proofs")).map_err(|e| e.to_string())?;
        fs::copy(checkout_dir.join("app").join("BUILD.bazel"), neg_dir.join("BUILD.bazel")).map_err(|e| e.to_string())?;
        let main_rt = read_text(&checkout_dir.join("app").join("src").join("main.rt"))?
            .replace("result ≡ 1826", "result ≡ 1827");
        write_text(&neg_dir.join("src").join("main.rt"), &main_rt)?;
        fs::copy(checkout_dir.join("app").join("proofs").join("Lib.antt"), neg_dir.join("proofs").join("Lib.antt")).map_err(|e| e.to_string())?;
        let mut result = run_bazel(rattle_dir, "//contracts/resume/app_neg:resume_app");
        result["change"] = Value::String("ensures { result ≡ 1827 } instead of 1826".into());
        let _ = fs::remove_dir_all(&neg_dir);
        result
    };
    let proofslop: Value = serde_json::from_str(&read_text(&contract_dir.join("out").join("product.proofslop.json"))?)
        .map_err(|e| e.to_string())?;
    let rows = proofslop["rows"].as_array().cloned().unwrap_or_default();
    let variant_pairs: Vec<(String, String)> = variants
        .iter()
        .map(|(id, code, _)| (id.to_string(), code.to_string()))
        .collect();
    let mutations = mutation_results(&rows, &variant_pairs, &results);
    let report = json!({
        "schema":"definitely-proved.resume-rattle.v2",
        "source":{
            "path":"source/resume.rs",
            "sha256":sha256_file(&contract_dir.join("source").join("resume.rs"))?,
            "rattle_rt":"src/lib.rt",
            "rattle_rt_sha256":sha256_file(&contract_dir.join("src").join("lib.rt"))?
        },
        "contract":{
            "policy":"product","symbol":"experience",
            "requires":"(0 < days) × (days ≤ 5) × (0 < agents) × (agents ≤ 1000)",
            "ensures":"result ≡ days * agents","limits":[5,1000],
            "meaning":"Agent-days = days × parallel agents; this is aggregate work, not personal tenure"
        },
        "compiler":compiler_info(rattle_dir),
        "trust_boundaries":[
            "Source-port: examples/resume.rs is adapted to Rattle by the restricted parser; Rattle frontend lowering to MIR is trusted.",
            "Contract is checked only on the stated domain 1<=days<=5 and 1<=agents<=1000; outside it there are no guarantees.",
            "The proof is about MIR; verified backend and x86/Linux model assumptions apply.",
            "build/rattle links AnTT and is itself unverified; bootstrap self-host equality is recorded in compiler.bootstrap."
        ],
        "assumptions":[
            "A year is 365 days and every agent works the whole interval (parody certificate).",
            "days * agents stays below 2^32 on the stated domain (max 5000).",
            "The product formula gives agent-days; it does not prove personal tenure.",
            "Concrete difference witnesses come from the bounded finite-domain enumeration; Rattle rejection is a universal proof failure under the contract."
        ],
        "native_tests":{"tool":"cargo test --offline","status":"not_applicable","note":"resume.rs is a two-line example without tests; native Rust test coverage is recorded in dp-demo/out/rattle.json."},
        "bounded_enumeration":bounded_summary(&proofslop,"out/product.proofslop.json","days 1..=5, agents 1..=1000 (5000 pairs)",6),
        "rattle_check":{
            "tool":"bazel + build/rattle","positive":positive,"negative":negative,
            "summary":{
                "positive":positive["status"],"negative":negative["status"],"negative_category":negative["category"],
                "variants_total":results.len(),
                "accepted":results.iter().filter(|(_,v)| v["status"]=="accepted").count(),
                "rejected":results.iter().filter(|(_,v)| v["status"]=="rejected").count(),
                "proof_failures":results.iter().filter(|(_,v)| v["category"]=="proof_failure").count(),
                "build_or_tool_errors":results.iter().filter(|(_,v)| v["category"]=="build_or_tool_error").count(),
                "tool_errors":results.iter().filter(|(_,v)| v["category"]=="tool_error").count()
            }
        },
        "mutation_results":mutations
    });
    println!("resume positive {} {}", positive["status"], positive["category"]);
    println!("resume negative {} {}", negative["status"], negative["category"]);
    write_report(&contract_dir, &checkout_dir, &report)?;
    if positive["status"] != "accepted" || stdout != "Agent-days: 1826" || negative["status"] != "rejected" {
        return Err("resume check failed".into());
    }
    Ok(())
}

fn sum_template(body: &str) -> String {
    format!(
        "#[total]\npub fn combine(first: u32, second: u32) -> u32\n    requires {{ (0 < first) × (first ≤ 1000) × (0 < second) × (second ≤ 1000) }}\n    ensures {{ result ≡ first + second }}\n{{\n    {body}\n}}\n"
    )
}

pub fn check_dp_demo(root: &Path, rattle_dir: &Path) -> Result<(), String> {
    let contract_dir = root.join("dp-demo");
    let checkout_dir = install(root, rattle_dir, "dp-demo")?;
    let original_rt = read_text(&contract_dir.join("bridge").join("src").join("lib.rt"))?;
    let variants: Vec<(&str, &str, &str)> = vec![
        ("zero", "0", "0"),
        ("first", "first", "first"),
        ("second", "second", "second"),
        ("product", "first * second", "first * second"),
        ("max", "max(first, second)", "if first > second {\n        first\n    } else {\n        second\n    }"),
        ("u32-max", "u32::MAX", "4294967295"),
    ];
    let variants_dir = contract_dir.join("out").join("variants");
    fs::create_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    write_text(&variants_dir.join("original.rt"), &original_rt)?;
    let pkg_root = rattle_dir.join("proofslop").join("dp-demo");
    if pkg_root.exists() {
        fs::remove_dir_all(&pkg_root).map_err(|e| e.to_string())?;
    }
    let proof_auto = contract_dir.join("bridge").join("proofs").join("Lib.antt");
    let mut entries: Vec<(String, String)> = vec![("original".into(), original_rt.clone())];
    for (id, _, body) in &variants {
        let rt = sum_template(body);
        write_text(&variants_dir.join(format!("{id}.rt")), &rt)?;
        entries.push((id.to_string(), rt));
    }
    let mut results: Vec<(String, Value)> = Vec::new();
    for (id, rt) in &entries {
        let target = format!("combine_{}", id.replace('-', "_"));
        let dir = pkg_root.join(id);
        write_variant_package(&dir, &target, rt, None, &[&proof_auto])?;
        let label = format!("//proofslop/dp-demo/{id}:{target}");
        let mut result = run_bazel(rattle_dir, &label);
        result["label"] = Value::String(label);
        println!("rattle {id} {} {}", result["status"].as_str().unwrap_or(""), result["category"].as_str().unwrap_or(""));
        results.push((id.clone(), result));
    }
    let mut positive = run_bazel(rattle_dir, "//dp-demo/app:resume");
    let (stdout, exit_code) = if positive["status"] == "accepted" {
        run_bazel_binary(rattle_dir, "bazel-bin/dp-demo/app/resume")
    } else {
        (String::new(), -1)
    };
    positive["stdout"] = Value::String(stdout.clone());
    positive["stdout_exit_code"] = json!(exit_code);
    let negative = {
        let neg_dir = checkout_dir.join("app_neg");
        let _ = fs::remove_dir_all(&neg_dir);
        fs::create_dir_all(neg_dir.join("src")).map_err(|e| e.to_string())?;
        fs::create_dir_all(neg_dir.join("proofs")).map_err(|e| e.to_string())?;
        fs::copy(checkout_dir.join("app").join("BUILD.bazel"), neg_dir.join("BUILD.bazel")).map_err(|e| e.to_string())?;
        let main_rt = read_text(&checkout_dir.join("app").join("src").join("main.rt"))?
            .replace("result ≡ 1826", "result ≡ 1827");
        write_text(&neg_dir.join("src").join("main.rt"), &main_rt)?;
        fs::copy(checkout_dir.join("app").join("proofs").join("Lib.antt"), neg_dir.join("proofs").join("Lib.antt")).map_err(|e| e.to_string())?;
        let mut result = run_bazel(rattle_dir, "//dp-demo/app_neg:resume");
        result["change"] = Value::String("ensures { result ≡ 1827 } instead of 1826".into());
        let _ = fs::remove_dir_all(&neg_dir);
        result
    };
    let proofslop: Value = serde_json::from_str(&read_text(&contract_dir.join("out").join("sum.proofslop.json"))?)
        .map_err(|e| e.to_string())?;
    let rows = proofslop["rows"].as_array().cloned().unwrap_or_default();
    let variant_pairs: Vec<(String, String)> = variants
        .iter()
        .map(|(id, code, _)| (id.to_string(), code.to_string()))
        .collect();
    let mutations = mutation_results(&rows, &variant_pairs, &results);
    let report = json!({
        "schema":"definitely-proved.dp-demo-rattle.v2",
        "source":{
            "path":"rust/agent-days/src/lib.rs",
            "sha256":sha256_file(&contract_dir.join("rust").join("agent-days").join("src").join("lib.rs"))?,
            "rattle_rt":"bridge/src/lib.rt",
            "rattle_rt_sha256":sha256_file(&contract_dir.join("bridge").join("src").join("lib.rt"))?
        },
        "contract":{
            "policy":"sum","symbol":"combine",
            "requires":"(0 < first) × (first ≤ 1000) × (0 < second) × (second ≤ 1000)",
            "ensures":"result ≡ first + second","limits":[1000,1000],
            "meaning":"Agent-days for two days: combine(913, 913) = 1826; this is aggregate work, not personal tenure"
        },
        "compiler":compiler_info(rattle_dir),
        "trust_boundaries":[
            "Source-port: agent_days/src/lib.rs is adapted to Rattle by the restricted parser; Rattle frontend lowering to MIR is trusted.",
            "Contract is checked only on the stated domain 1<=first<=1000 and 1<=second<=1000; outside it there are no guarantees.",
            "The proof is about MIR; verified backend and x86/Linux model assumptions apply.",
            "build/rattle links AnTT and is itself unverified; bootstrap self-host equality is recorded in compiler.bootstrap."
        ],
        "assumptions":[
            "Inputs are u32 within 1..=1000 so first + second stays below 2^32 (max 2000).",
            "Proofs of overflow_add-result and returns are closed by the stock auto tactic in proofs/Lib.antt.",
            "Concrete difference witnesses come from the bounded finite-domain enumeration; Rattle rejection is a universal proof failure under the contract."
        ],
        "native_tests":cargo_test(&contract_dir.join("rust").join("agent-days"),"dp-demo/rust/agent-days (unmodified Cargo copy)"),
        "bounded_enumeration":bounded_summary(&proofslop,"out/sum.proofslop.json","first 1..=1000, second 1..=1000 (1,000,000 pairs)",6),
        "rattle_check":{
            "tool":"bazel + build/rattle","positive":positive,"negative":negative,
            "summary":{
                "positive":positive["status"],"negative":negative["status"],"negative_category":negative["category"],
                "variants_total":results.len(),
                "accepted":results.iter().filter(|(_,v)| v["status"]=="accepted").count(),
                "rejected":results.iter().filter(|(_,v)| v["status"]=="rejected").count(),
                "proof_failures":results.iter().filter(|(_,v)| v["category"]=="proof_failure").count(),
                "build_or_tool_errors":results.iter().filter(|(_,v)| v["category"]=="build_or_tool_error").count(),
                "tool_errors":results.iter().filter(|(_,v)| v["category"]=="tool_error").count()
            }
        },
        "mutation_results":mutations
    });
    println!("dp-demo positive {} {}", positive["status"], positive["category"]);
    println!("dp-demo negative {} {}", negative["status"], negative["category"]);
    write_report(&contract_dir, &checkout_dir, &report)?;
    if positive["status"] != "accepted" || stdout != "Agent-days: 1826" || negative["status"] != "rejected" {
        return Err("dp-demo check failed".into());
    }
    Ok(())
}

pub fn check_integer_sqrt(root: &Path, rattle_dir: &Path) -> Result<(), String> {
    let contract_dir = root.join("contracts").join("integer-sqrt");
    let checkout_dir = install(root, rattle_dir, "contracts/integer-sqrt")?;
    let original = read_text(&contract_dir.join("src").join("lib.rt"))?;
    let variants: Vec<(&str, &str, &str, &str)> = vec![
        ("zero", "zero", "if rest >= 2 * q + 1 { q + 1 } else { q }", "0"),
        ("value", "value", "if rest >= 2 * q + 1 { q + 1 } else { q }", "value"),
        ("off-by-one-low", "off-by-one-low", "if rest >= 2 * q + 1 { q + 1 } else { q }", "if rest >= 2 * q + 1 { q + 1 } else if q > 0 { q - 1 } else { 0 }"),
        ("off-by-one-high", "off-by-one-high", "if rest >= 2 * q + 1 { q + 1 } else { q }", "if rest >= 2 * q + 1 { q + 2 } else { q + 1 }"),
        ("gt-condition", "gt-condition", "if rest >= bit * (2 * q + 1) {", "if rest > bit * (2 * q + 1) {"),
        ("bad-q-step", "bad-q-step", "q = 2 * q + 2;", "q = 2 * q + 1;"),
        ("bit-halving", "bit-halving", "bit = bit / 4;", "bit = bit / 2;"),
        ("swap-final", "swap-final", "if rest >= 2 * q + 1 { q + 1 } else { q }", "if rest >= 2 * q + 1 { q } else { q + 1 }"),
    ];
    let variants_dir = contract_dir.join("out").join("variants");
    fs::create_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    let pkg_root = rattle_dir.join("proofslop").join("integer-sqrt");
    if pkg_root.exists() {
        fs::remove_dir_all(&pkg_root).map_err(|e| e.to_string())?;
    }
    let invariants = read_text(&contract_dir.join("proofs").join("Invariants.antt"))?;
    let lib_proof = contract_dir.join("proofs").join("Lib.antt");
    let mut results: Vec<(String, Value)> = Vec::new();
    for (id, _code, from, to) in &variants {
        if !original.contains(from) {
            return Err(format!("variant {id}: pattern not found"));
        }
        let rt = original.replace(from, to);
        write_text(&variants_dir.join(format!("{id}.rt")), &rt)?;
        let target = format!("isqrt_{}", id.replace('-', "_"));
        let dir = pkg_root.join(id);
        if dir.exists() {
            fs::remove_dir_all(&dir).map_err(|e| e.to_string())?;
        }
        fs::create_dir_all(dir.join("src")).map_err(|e| e.to_string())?;
        fs::create_dir_all(dir.join("proofs")).map_err(|e| e.to_string())?;
        write_text(
            &dir.join("BUILD.bazel"),
            &format!("load(\"//bazel:rules.bzl\", \"rattle_library\")\n\nrattle_library(\n    name = \"{target}\",\n    deps = [\"//library/std\"],\n)\n"),
        )?;
        write_text(&dir.join("src").join("lib.rt"), &rt)?;
        fs::copy(&lib_proof, dir.join("proofs").join("Lib.antt")).map_err(|e| e.to_string())?;
        let renamed = invariants.replace("Rattle.isqrt.", &format!("Rattle.{target}."));
        write_text(&dir.join("proofs").join("Invariants.antt"), &renamed)?;
        let label = format!("//proofslop/integer-sqrt/{id}:{target}");
        let mut result = run_bazel(rattle_dir, &label);
        result["label"] = Value::String(label);
        println!("rattle {id} {} {}", result["status"].as_str().unwrap_or(""), result["category"].as_str().unwrap_or(""));
        results.push((id.to_string(), result));
    }
    let mut build = run_bazel(rattle_dir, "//contracts/integer-sqrt:isqrt");
    let mut app_build = run_bazel(rattle_dir, "//contracts/integer-sqrt/app:isqrt_app");
    let (stdout, exit_code) = if app_build["status"] == "accepted" {
        run_bazel_binary(rattle_dir, "bazel-bin/contracts/integer-sqrt/app/isqrt_app")
    } else {
        (String::new(), -1)
    };
    app_build["stdout"] = Value::String(stdout.clone());
    app_build["exit_code"] = json!(exit_code);
    build["target"] = Value::String("//contracts/integer-sqrt:isqrt".into());
    app_build["target"] = Value::String("//contracts/integer-sqrt/app:isqrt_app".into());
    let proofslop: Value = serde_json::from_str(&read_text(&contract_dir.join("out").join("integer-sqrt.proofslop.json"))?)
        .map_err(|e| e.to_string())?;
    let rows = proofslop["rows"].as_array().cloned().unwrap_or_default();
    let variant_pairs: Vec<(String, String)> = variants
        .iter()
        .map(|(id, code, _, _)| (id.to_string(), code.to_string()))
        .collect();
    let mutations = mutation_results(&rows, &variant_pairs, &results);
    let report = json!({
        "schema":"definitely-proved.integer-sqrt-rattle.v1",
        "contract":{
            "crate":"integer-sqrt","version":"0.1.5","license":"Apache-2.0/MIT",
            "symbol":"IntegerSquareRoot::integer_sqrt","instantiation":"Self = u32",
            "source":"upstream/integer-sqrt-0.1.5/src/lib.rs",
            "source_sha256":"c050ace5e20b354ed771efe06e169ea89057556fc5b422e180c37b0b38848012",
            "crate_sha256":"276ec31bcb4a9ee45f58bec6f9ec700ae4cf4f4f8f2fa7e06cb406bd5ffdd770",
            "requires":"","ensures":"result * result ≤ value × value < (result + 1) * (result + 1)",
            "scope":"function IntegerSquareRoot::integer_sqrt at Self=u32, all u32 inputs",
            "adaptation":"source-port with algebraic normalization (see contract.json)"
        },
        "compiler":compiler_info(rattle_dir),
        "trust_boundaries":[
            "Source-port with documented algebraic normalization: original (result, bit) loop is rewritten to the equivalent q = result/(2*bit) form; equivalence of the normalizations is trusted, while the adapted program is fully checked by Rattle.",
            "Only Self=u32 is covered; signed types and other widths are not verified.",
            "Loop invariant in proofs/Invariants.antt records value = rest + q^2*bit, rest < (4q+4)*bit and the sixteen powers of four; overflow and return goals are discharged by auto.",
            "Proofs are about MIR; verified backend, x86/Linux model, trusted frontend and linked AnTT apply."
        ],
        "assumptions":[
            "Value < 2^32 from the u32 range; intermediate products stay below 2^32 on the invariant.",
            "bit starts at 4^15; extra iterations above the highest power of four <= value are no-ops with q = 0.",
            "Concrete difference witnesses come from the bounded finite-domain enumeration; Rattle rejection is a universal proof failure under the contract."
        ],
        "native_tests":{"tool":"cargo test --offline","status":"not_run","note":"Upstream tests depend on num-traits, which is not vendored; native tests of this crate are not part of the local offline check."},
        "bounded_enumeration":bounded_summary(&proofslop,"out/integer-sqrt.proofslop.json","0..=256 plus squares, boundaries and large u32 values (274 inputs)",8),
        "rattle_check":{
            "tool":"bazel + build/rattle","library":build,"app":app_build,
            "summary":{
                "variants_total":results.len(),
                "accepted":results.iter().filter(|(_,v)| v["status"]=="accepted").count(),
                "rejected":results.iter().filter(|(_,v)| v["status"]=="rejected").count(),
                "proof_failures":results.iter().filter(|(_,v)| v["category"]=="proof_failure").count(),
                "build_or_tool_errors":results.iter().filter(|(_,v)| v["category"]=="build_or_tool_error").count(),
                "tool_errors":results.iter().filter(|(_,v)| v["category"]=="tool_error").count()
            }
        },
        "mutation_results":mutations
    });
    println!("integer-sqrt build {} {} app {} {}", build["status"], build["category"], app_build["status"], app_build["category"]);
    write_report(&contract_dir, &checkout_dir, &report)?;
    if build["status"] != "accepted" || app_build["status"] != "accepted" || stdout != "isqrt: 0 1 3 10 65535" || report["rattle_check"]["summary"]["proof_failures"] != results.len() {
        return Err("integer-sqrt check failed".into());
    }
    Ok(())
}

pub fn check_checked_int_cast(root: &Path, rattle_dir: &Path) -> Result<(), String> {
    let contract_dir = root.join("contracts").join("checked-int-cast");
    let checkout_dir = install(root, rattle_dir, "contracts/checked-int-cast")?;
    let original = read_text(&contract_dir.join("src").join("lib.rt"))?;
    let body = "    if value > 255 {\n        None\n    } else {\n        Some(value as u8)\n    }";
    let variants: Vec<(&str, &str, &str, &str)> = vec![
        ("always-none", "always-none", body, "    None"),
        ("always-some", "always-some", body, "    Some(value as u8)"),
        ("threshold-254", "threshold-254", "if value > 255 {", "if value > 254 {"),
        ("threshold-256", "threshold-256", "if value > 255 {", "if value > 256 {"),
        ("wrong-value", "wrong-value", "Some(value as u8)", "Some(0)"),
        ("off-by-one-low", "off-by-one-low", "Some(value as u8)", "Some((value + 1) as u8)"),
    ];
    let variants_dir = contract_dir.join("out").join("variants");
    fs::create_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    let pkg_root = rattle_dir.join("proofslop").join("checked-int-cast");
    if pkg_root.exists() {
        fs::remove_dir_all(&pkg_root).map_err(|e| e.to_string())?;
    }
    let specs = contract_dir.join("specs").join("Lib.antt");
    let lib_proof = contract_dir.join("proofs").join("Lib.antt");
    let mut results: Vec<(String, Value)> = Vec::new();
    for (id, _code, from, to) in &variants {
        if !original.contains(from) {
            return Err(format!("variant {id}: pattern not found"));
        }
        let rt = original.replace(from, to);
        write_text(&variants_dir.join(format!("{id}.rt")), &rt)?;
        let target = format!("checked_int_cast_{}", id.replace('-', "_"));
        let dir = pkg_root.join(id);
        write_variant_package(&dir, &target, &rt, Some(&specs), &[&lib_proof])?;
        let label = format!("//proofslop/checked-int-cast/{id}:{target}");
        let mut result = run_bazel(rattle_dir, &label);
        result["label"] = Value::String(label);
        println!("rattle {id} {} {}", result["status"].as_str().unwrap_or(""), result["category"].as_str().unwrap_or(""));
        results.push((id.to_string(), result));
    }
    let mut build = run_bazel(rattle_dir, "//contracts/checked-int-cast:checked_int_cast");
    let mut app_build = run_bazel(rattle_dir, "//contracts/checked-int-cast/app:checked_int_cast_app");
    let (stdout, exit_code) = if app_build["status"] == "accepted" {
        run_bazel_binary(rattle_dir, "bazel-bin/contracts/checked-int-cast/app/checked_int_cast_app")
    } else {
        (String::new(), -1)
    };
    app_build["stdout"] = Value::String(stdout.clone());
    app_build["exit_code"] = json!(exit_code);
    build["target"] = Value::String("//contracts/checked-int-cast:checked_int_cast".into());
    app_build["target"] = Value::String("//contracts/checked-int-cast/app:checked_int_cast_app".into());
    let proofslop: Value = serde_json::from_str(&read_text(&contract_dir.join("out").join("checked-int-cast.proofslop.json"))?)
        .map_err(|e| e.to_string())?;
    let rows = proofslop["rows"].as_array().cloned().unwrap_or_default();
    let variant_pairs: Vec<(String, String)> = variants
        .iter()
        .map(|(id, code, _, _)| (id.to_string(), code.to_string()))
        .collect();
    let mutations = mutation_results(&rows, &variant_pairs, &results);
    let report = json!({
        "schema":"definitely-proved.checked-int-cast-rattle.v1",
        "contract":{
            "crate":"checked_int_cast","version":"1.0.0","license":"MIT",
            "symbol":"CheckedIntCast::as_u8_checked","instantiation":"Self = u32",
            "source":"upstream/checked_int_cast-1.0.0/src/lib.rs",
            "source_sha256":"7870c0c7498b3151b8a2f76c39030974d4cfdda6ff66842f6d00857a45cc8eda",
            "crate_sha256":"17cc5e6b5ab06331c33589842070416baa137e8b0eb912b008cfd4a78ada7919",
            "requires":"","ensures":"result ≡ specs.as_u8 value",
            "scope":"function CheckedIntCast::as_u8_checked at Self=u32, all u32 inputs",
            "adaptation":"macro specialization u32 -> u8 (see contract.json)"
        },
        "compiler":compiler_info(rattle_dir),
        "trust_boundaries":[
            "Source-port with macro specialization: as_u8_checked for u32 -> u8 is instantiated from impl_unsigned_as_any!; the f64 range comparison is constant true for u32 -> u8 and folded by hand.",
            "Only Self=u32 to Option<u8> is covered; other integer pairs, signed conversions and trait objects are not verified.",
            "Specs.as_u8 is the AnTT definition in specs/Lib.antt; Option is compared as an Option natural.",
            "Proofs are about MIR; verified backend, x86/Linux model, trusted frontend and linked AnTT apply."
        ],
        "assumptions":[
            "u32 values above 255 return None; values 0..=255 return Some(value) without narrowing loss.",
            "The `value as u8` cast is proved safe only under the branch guard value <= 255.",
            "Concrete difference witnesses come from the bounded finite-domain enumeration; Rattle rejection is a universal proof failure under the contract."
        ],
        "native_tests":{"tool":"cargo test --offline","status":"not_run","note":"Upstream crate has no test target; offline native tests are not applicable."},
        "bounded_enumeration":bounded_summary(&proofslop,"out/checked-int-cast.proofslop.json","0..=300 plus 511/512/1000/65535/65536/4294967295 (307 inputs)",6),
        "rattle_check":{
            "tool":"bazel + build/rattle","library":build,"app":app_build,
            "summary":{
                "variants_total":results.len(),
                "accepted":results.iter().filter(|(_,v)| v["status"]=="accepted").count(),
                "rejected":results.iter().filter(|(_,v)| v["status"]=="rejected").count(),
                "proof_failures":results.iter().filter(|(_,v)| v["category"]=="proof_failure").count(),
                "build_or_tool_errors":results.iter().filter(|(_,v)| v["category"]=="build_or_tool_error").count(),
                "tool_errors":results.iter().filter(|(_,v)| v["category"]=="tool_error").count()
            }
        },
        "mutation_results":mutations
    });
    println!("checked-int-cast build {} {} app {} {}", build["status"], build["category"], app_build["status"], app_build["category"]);
    write_report(&contract_dir, &checkout_dir, &report)?;
    if build["status"] != "accepted" || app_build["status"] != "accepted" || stdout != "checked-int-cast: 42 true" || report["rattle_check"]["summary"]["proof_failures"] != results.len() {
        return Err("checked-int-cast check failed".into());
    }
    Ok(())
}

fn http_call(method: &str, url: &str, body: Option<&str>) -> (u16, String) {
    let request = if method == "POST" {
        ureq::post(url).set("Content-Type", "application/x-www-form-urlencoded")
    } else {
        ureq::get(url)
    };
    let request = request.set("Connection", "close");
    let result = match body {
        Some(body) => request.send_string(body),
        None => request.call(),
    };
    match result {
        Ok(response) => {
            let status = response.status() as u16;
            let mut text = String::new();
            let _ = response.into_reader().read_to_string(&mut text);
            (status, text)
        }
        Err(ureq::Error::Status(status, response)) => {
            let mut text = String::new();
            let _ = response.into_reader().read_to_string(&mut text);
            (status, text)
        }
        Err(error) => (0, error.to_string()),
    }
}

pub fn check_rest_demo(root: &Path, rattle_dir: &Path) -> Result<(), String> {
    let demo_dir = root.join("rest-demo");
    let checkout_dir = install(root, rattle_dir, "rest-demo")?;
    install(root, rattle_dir, "dp-demo")?;
    install(root, rattle_dir, "contracts/clamp")?;
    install(root, rattle_dir, "contracts/resume")?;
    let build = run_bazel(rattle_dir, "//rest-demo/server:server");
    if build["status"] != "accepted" {
        return Err(format!("rest-demo build failed: {}", build["diagnostics"]));
    }
    let neg_dir = checkout_dir.join("api-neg");
    let _ = fs::remove_dir_all(&neg_dir);
    copy_tree_all(&checkout_dir.join("api"), &neg_dir)?;
    let neg_build = read_text(&neg_dir.join("BUILD.bazel"))?.replace("name = \"api\"", "name = \"api_neg\"");
    write_text(&neg_dir.join("BUILD.bazel"), &neg_build)?;
    let neg_lib = read_text(&neg_dir.join("src").join("lib.rt"))?
        .replace("ensures { result ≡ days * agents }", "ensures { result ≡ days }");
    write_text(&neg_dir.join("src").join("lib.rt"), &neg_lib)?;
    let negative = run_bazel(rattle_dir, "//rest-demo/api-neg:api_neg");
    let _ = fs::remove_dir_all(&neg_dir);
    println!("negative {} {}", negative["status"], negative["category"]);

    let server_path = rattle_dir.join("bazel-bin").join("rest-demo").join("server").join("server");
    let mut child = Command::new(&server_path)
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|e| format!("spawn server: {e}"))?;
    let deadline = Instant::now() + Duration::from_secs(15);
    let mut ready = false;
    while Instant::now() < deadline {
        if std::net::TcpStream::connect_timeout(&"127.0.0.1:8097".parse().unwrap(), Duration::from_millis(200)).is_ok() {
            ready = true;
            break;
        }
        std::thread::sleep(Duration::from_millis(100));
    }
    if !ready {
        let _ = child.kill();
        return Err("server did not start".into());
    }
    let cases: Vec<(&str, &str, &str, Option<&str>, u16, &str)> = vec![
        ("health", "GET", "/health", None, 200, "ok"),
        ("agent-days", "GET", "/agent-days?days=2&agents=913", None, 200, "1826"),
        ("agent-days-max", "GET", "/agent-days?days=5&agents=1000", None, 200, "5000"),
        ("agent-days-bad-days", "GET", "/agent-days?days=0&agents=913", None, 400, "days in 1..=5 and agents in 1..=1000"),
        ("agent-days-bad-agents", "GET", "/agent-days?days=2&agents=1001", None, 400, "days in 1..=5 and agents in 1..=1000"),
        ("sum", "GET", "/sum?first=913&second=913", None, 200, "1826"),
        ("sum-missing", "GET", "/sum?first=913", None, 400, "first and second in 1..=1000"),
        ("clamp-low", "POST", "/clamp", Some("low=1&value=0&high=10"), 200, "1"),
        ("clamp-middle", "POST", "/clamp", Some("low=1&value=5&high=10"), 200, "5"),
        ("clamp-high", "POST", "/clamp", Some("low=1&value=20&high=10"), 200, "10"),
        ("clamp-bad-bounds", "POST", "/clamp", Some("low=2&value=20&high=1"), 400, "low must be <= high"),
        ("clamp-missing", "POST", "/clamp", Some("low=1&value=5"), 400, "expected low, value, high"),
        ("not-found", "GET", "/missing", None, 404, "not found"),
        ("wrong-method", "POST", "/sum?first=1&second=2", Some(""), 404, "not found"),
    ];
    let mut results = Vec::new();
    let mut passed = 0usize;
    for (name, method, path, body, status, expected_body) in &cases {
        let url = format!("http://127.0.0.1:8097{path}");
        let (actual_status, actual_body) = http_call(method, &url, *body);
        let ok = actual_status == *status && actual_body == *expected_body;
        if ok { passed += 1; }
        println!("case {name} {} {:?}", if ok { "PASS" } else { "FAIL" }, (actual_status, &actual_body));
        results.push(json!({
            "name":name,
            "request":{"method":method,"path":path,"body":body},
            "expected":{"status":status,"body":expected_body},
            "actual":{"status":actual_status,"body":actual_body},
            "passed":ok
        }));
    }
    let _ = child.kill();
    let _ = child.wait();
    let all_passed = passed == cases.len() && build["status"] == "accepted" && negative["status"] == "rejected" && negative["category"] == "proof_failure";
    let report = json!({
        "schema":"definitely-proved.rest-demo-e2e.v1",
        "compiler":compiler_info(rattle_dir),
        "build":{"target":"//rest-demo/server:server","status":build["status"],"category":build["category"],"exit_code":build["exit_code"]},
        "negative_contract":{
            "target":"//rest-demo/api-neg:api_neg",
            "change":"agent_days ensures result ≡ days instead of result ≡ days * agents",
            "status":negative["status"],"category":negative["category"],"diagnostics":negative["diagnostics"]
        },
        "contracts_used":[
            "//contracts/resume:experience (experience ≡ days * agents, domain 1..=5 x 1..=1000)",
            "//contracts/clamp:clamp (clamp<T> at T=u32, requires low <= high)",
            "//dp-demo/bridge:agent_days (combine ≡ first + second, domain 1..=1000 x 1..=1000)"
        ],
        "server":{"address":"127.0.0.1:8097","listening":true},
        "cases":results,
        "summary":{"cases_total":cases.len(),"passed":passed,"failed":cases.len()-passed,"all_passed":all_passed},
        "trust_boundaries":[
            "HTTP/1.1 parsing, socket IO and response formatting live in #![dialect(Rust)]; Rattle proves memory safety of the whole binary, not HTTP RFC compliance.",
            "Business logic is in rest-demo/api with requires/ensures and calls verified external contracts; caller range guards are proved by the Rattle prover.",
            "std has no functional contracts for net/IO; x86/Linux model, trusted frontend and linked AnTT apply.",
            "build/rattle itself is unverified; bootstrap self-host equality is recorded in compiler.bootstrap."
        ],
        "assumptions":[
            "Requests fit in a single 4096-byte read and use plain HTTP/1.1 with Content-Length bodies; no TLS, keep-alive or chunked encoding.",
            "The server handles one request per connection and serves sequentially on loopback 127.0.0.1:8097.",
            "Domain bounds are enforced by explicit guards in the dialect layer before calls into verified functions."
        ]
    });
    let text = serde_json::to_string_pretty(&report).unwrap() + "\n";
    write_text(&demo_dir.join("out").join("e2e.json"), &text)?;
    write_text(&checkout_dir.join("out").join("e2e.json"), &text)?;
    println!("summary {}", report["summary"]);
    if !all_passed {
        return Err("rest-demo check failed".into());
    }
    Ok(())
}

pub fn check_ast_contract(root: &Path, package_arg: &str, rattle_dir: &Path) -> Result<(), String> {
    let trimmed = package_arg.trim_end_matches('/');
    let (package_name, relative) = if trimmed.starts_with("contracts/") {
        let name = Path::new(trimmed)
            .file_name()
            .and_then(|n| n.to_str())
            .ok_or_else(|| format!("bad package path: {package_arg}"))?
            .to_string();
        (name, trimmed.to_string())
    } else {
        (trimmed.to_string(), format!("contracts/{}", trimmed))
    };
    let contract_dir = root.join(&relative);
    let contract: Value = serde_json::from_str(&read_text(&contract_dir.join("contract.json"))?)
        .map_err(|e| e.to_string())?;
    let source_path = contract_dir.join(
        contract["source"]
            .as_str()
            .ok_or_else(|| "contract.json: source is missing".to_string())?,
    );
    let source = read_text(&source_path)?;
    let symbol = contract["symbol"]
        .as_str()
        .ok_or_else(|| "contract.json: symbol is missing".to_string())?;
    let ast = parse_function(&source, symbol)?;

    let proofslop_path = contract_dir.join("out").join(format!("{package_name}.proofslop.json"));
    if !proofslop_path.is_file() {
        return Err(format!(
            "missing contracts/{package_name}/out/{package_name}.proofslop.json; run dp generate {relative}"
        ));
    }
    let proofslop: Value = serde_json::from_str(&read_text(&proofslop_path)?)
        .map_err(|e| e.to_string())?;
    if proofslop["sha256"].as_str() != contract["source_sha256"].as_str() {
        return Err(format!(
            "bounded report for {package_name} is stale relative to contract.json source_sha256; run dp generate {relative}"
        ));
    }
    let rows = proofslop["rows"].as_array().cloned().unwrap_or_default();
    let mutants = generate_ast_mutants(&ast, &contract);
    if mutants.is_empty() {
        return Err(format!("no mutants generated for {package_name}"));
    }
    for mutant in &mutants {
        if !rows.iter().any(|row| row["code"] == mutant.code.as_str()) {
            return Err(format!(
                "bounded report for {package_name} lacks mutant {}; run dp generate {relative}",
                mutant.id
            ));
        }
    }

    let checkout_dir = install(root, rattle_dir, &relative)?;
    let variants_dir = contract_dir.join("out").join("variants");
    if variants_dir.exists() {
        fs::remove_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    }
    fs::create_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    let original_rt = compile_function(&ast, &contract)?;
    write_text(&variants_dir.join("original.rt"), &original_rt)?;
    let mut entries: Vec<(String, String)> = vec![("original".into(), original_rt)];
    for mutant in &mutants {
        let mutated = FunctionAst {
            body: mutant.body.clone(),
            ..ast.clone()
        };
        let rt = compile_function(&mutated, &contract)?;
        write_text(&variants_dir.join(format!("{}.rt", mutant.id)), &rt)?;
        entries.push((mutant.id.clone(), rt));
    }

    let specs_path = contract_dir.join("specs").join("Lib.antt");
    let specs_opt = if specs_path.is_file() {
        Some(specs_path)
    } else {
        None
    };
    let mut proof_paths: Vec<PathBuf> = Vec::new();
    let proofs_dir = contract_dir.join("proofs");
    if proofs_dir.is_dir() {
        for entry in fs::read_dir(&proofs_dir)
            .map_err(|e| e.to_string())?
            .flatten()
        {
            let path = entry.path();
            if path.extension().and_then(|e| e.to_str()) == Some("antt") {
                proof_paths.push(path);
            }
        }
        proof_paths.sort();
    }
    let proof_refs: Vec<&Path> = proof_paths.iter().map(|p| p.as_path()).collect();

    let pkg_root = rattle_dir.join("proofslop").join(&package_name);
    if pkg_root.exists() {
        fs::remove_dir_all(&pkg_root).map_err(|e| e.to_string())?;
    }
    let target_base = package_name.replace('-', "_");
    let mut results: Vec<(String, Value)> = Vec::new();
    for (id, rt) in &entries {
        let target = format!("{target_base}_{}", id.replace('-', "_"));
        let dir = pkg_root.join(id);
        write_variant_package(&dir, &target, rt, specs_opt.as_deref(), &proof_refs)?;
        let label = format!("//proofslop/{package_name}/{id}:{target}");
        let mut result = run_bazel(rattle_dir, &label);
        result["label"] = Value::String(label);
        println!(
            "rattle {id} {} {}",
            result["status"].as_str().unwrap_or(""),
            result["category"].as_str().unwrap_or("")
        );
        results.push((id.clone(), result));
    }
    let original = &results[0].1;
    if original["status"] != "accepted" || original["category"] != "theorem_verified" {
        return Err(format!(
            "original contract for {package_name} was {} / {}",
            original["status"], original["category"]
        ));
    }

    let variant_pairs: Vec<(String, String)> = mutants
        .iter()
        .map(|m| (m.id.clone(), m.code.clone()))
        .collect();
    let deletions = mutation_results(&rows, &variant_pairs, &results);
    for (index, item) in deletions.iter().enumerate() {
        let bounded = rows[index]["status"].as_str().unwrap_or("");
        let rattle_status = item.pointer("/rattle/status").and_then(|v| v.as_str()).unwrap_or("");
        let rattle_category = item
            .pointer("/rattle/category")
            .and_then(|v| v.as_str())
            .unwrap_or("");
        if bounded == "killed" {
            if rattle_status != "rejected" || rattle_category != "proof_failure" {
                return Err(format!(
                    "mutant {}: bounded killed but Rattle is {} / {}",
                    item["id"], rattle_status, rattle_category
                ));
            }
        } else if rattle_status != "accepted" || rattle_category != "theorem_verified" {
            return Err(format!(
                "mutant {}: bounded {} but Rattle is {} / {}",
                item["id"], bounded, rattle_status, rattle_category
            ));
        }
    }

    let manifest_rel = contract["manifest"].as_str().unwrap_or("");
    let manifest_path = contract_dir.join(manifest_rel);
    let crate_root = manifest_path
        .parent()
        .map(|p| p.to_path_buf())
        .unwrap_or_else(|| contract_dir.clone());
    let native_label = format!(
        "upstream/{} (unmodified copy)",
        crate_root
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("crate")
    );
    let native_tests = if crate_root.join("Cargo.toml").is_file() {
        let manifest_text = read_text(&crate_root.join("Cargo.toml")).unwrap_or_default();
        let msrv = crate::util::toml_field(&manifest_text, "rust-version");
        let too_new = msrv
            .as_deref()
            .map(|v| version_parts(v) > (1, 93, 1))
            .unwrap_or(false);
        if too_new {
            json!({
                "tool":"cargo test --offline","source":native_label,"status":"not_run","exit_code":Value::Null,
                "summaries":[],"note":format!("Upstream manifest requires rust-version {}, newer than pinned toolchain 1.93.1; auxiliary native tests are not run automatically.", msrv.unwrap_or_default())
            })
        } else {
            cargo_test(&crate_root, &native_label)
        }
    } else {
        json!({
            "tool":"cargo test --offline","source":native_label,"status":"not_run","exit_code":Value::Null,
            "summaries":[],"note":"No upstream Cargo.toml next to the manifest."
        })
    };
    let domain_values: Vec<u64> = proofslop["domain_values"]
        .as_array()
        .map(|items| {
            items
                .iter()
                .filter_map(|v| v.as_u64())
                .collect::<Vec<u64>>()
        })
        .unwrap_or_default();
    let domain_desc = format!(
        "{:?} per parameter ({} valid cases)",
        domain_values, proofslop["cases"]
    );
    let scope_note = contract
        .pointer("/scope/note")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    let ensures = contract
        .pointer("/contract/ensures")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    let report = json!({
        "schema":"definitely-proved.verification.v1",
        "contract":{
            "crate":contract["crate"],"version":contract["version"],"license":contract["license"],
            "symbol":contract["symbol"],"source":contract["source"],"source_sha256":contract["source_sha256"],
            "crate_sha256":contract["crate_sha256"],"scope":contract["scope"],
            "requires":contract["contract"]["requires"],"ensures":contract["contract"]["ensures"],
            "adaptation":contract["adaptation"]
        },
        "compiler":compiler_info(rattle_dir),
        "trust_boundaries":[
            "Source-port: the Rust function is adapted to Rattle by the restricted AST parser; Rattle frontend lowering to MIR is trusted.",
            format!("Scope: {scope_note}"),
            "Rattle proofs are about MIR; the verified backend and the x86/Linux model assumptions apply.",
            "build/rattle links AnTT and is itself unverified; bootstrap self-host equality is recorded in compiler.bootstrap."
        ],
        "assumptions":[
            format!("Inputs are u32 satisfying contract.requires; the bounded domain is finite and only provides concrete witnesses."),
            format!("The contract formula was chosen by a human: {ensures}."),
            "Concrete difference witnesses come from the bounded finite-domain enumeration; Rattle rejection is a universal proof failure under the contract."
        ],
        "native_tests":native_tests,
        "bounded_enumeration":bounded_summary(&proofslop,&format!("out/{package_name}.proofslop.json"),&domain_desc,mutants.len()),
        "rattle_check":{
            "tool":"bazel + build/rattle",
            "original":{
                "status":original["status"],"category":original["category"],
                "label":results[0].1["label"],"rt":"out/variants/original.rt",
                "diagnostics":original["diagnostics"]
            },
            "summary":summarize_rattle(&results)
        },
        "mutation_results":deletions
    });
    println!("rattle_check {}", report["rattle_check"]["summary"]);
    write_report(&contract_dir, &checkout_dir, &report)
}

fn version_parts(version: &str) -> (u32, u32, u32) {
    let mut parts = version
        .split('.')
        .map(|p| p.trim_start_matches('^').split('-').next().unwrap_or("0").parse::<u32>().unwrap_or(0));
    (parts.next().unwrap_or(0), parts.next().unwrap_or(0), parts.next().unwrap_or(0))
}

pub fn check_checked_ops(root: &Path, rattle_dir: &Path) -> Result<(), String> {
    let contract_dir = root.join("contracts").join("checked-ops");
    let checkout_dir = install(root, rattle_dir, "contracts/checked-ops")?;
    let contract: Value = serde_json::from_str(&read_text(&contract_dir.join("contract.json"))?)
        .map_err(|e| e.to_string())?;
    let functions = crate::checked_ops::functions(&contract)?;
    let original_rt = read_text(&contract_dir.join("src").join("lib.rt"))?;
    let compiled_original = crate::checked_ops::compile_library(&functions, &[])?;
    if original_rt != compiled_original {
        return Err("contracts/checked-ops/src/lib.rt is out of date; run dp generate contracts/checked-ops".into());
    }
    let mut variants: Vec<(String, String)> = Vec::new();
    for (symbol, _) in &functions {
        for suffix in crate::checked_ops::mutant_suffixes(symbol)? {
            let id = format!("{symbol}-{suffix}");
            let body = crate::checked_ops::mutant_body(symbol, suffix)?;
            let rt = crate::checked_ops::compile_library(
                &functions,
                &[(symbol.as_str(), body.as_str())],
            )?;
            variants.push((id, rt));
        }
    }
    let variants_dir = contract_dir.join("out").join("variants");
    if variants_dir.exists() {
        fs::remove_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    }
    fs::create_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    write_text(&variants_dir.join("original.rt"), &original_rt)?;
    for (id, rt) in &variants {
        write_text(&variants_dir.join(format!("{id}.rt")), rt)?;
    }
    let pkg_root = rattle_dir.join("proofslop").join("checked-ops");
    if pkg_root.exists() {
        fs::remove_dir_all(&pkg_root).map_err(|e| e.to_string())?;
    }
    let specs = contract_dir.join("specs").join("Lib.antt");
    let lib_proof = contract_dir.join("proofs").join("Lib.antt");
    let mut results: Vec<(String, Value)> = Vec::new();
    for (id, rt) in &variants {
        let target = format!("checked_ops_{}", id.replace('-', "_"));
        let dir = pkg_root.join(id);
        write_variant_package(&dir, &target, rt, Some(&specs), &[&lib_proof])?;
        let label = format!("//proofslop/checked-ops/{id}:{target}");
        let mut result = run_bazel(rattle_dir, &label);
        result["label"] = Value::String(label);
        println!(
            "rattle {id} {} {}",
            result["status"].as_str().unwrap_or(""),
            result["category"].as_str().unwrap_or("")
        );
        results.push((id.clone(), result));
    }
    let mut build = run_bazel(rattle_dir, "//contracts/checked-ops:checked_ops");
    let mut app_build = run_bazel(rattle_dir, "//contracts/checked-ops/app:checked_ops_app");
    let (stdout, exit_code) = if app_build["status"] == "accepted" {
        run_bazel_binary(rattle_dir, "bazel-bin/contracts/checked-ops/app/checked_ops_app")
    } else {
        (String::new(), -1)
    };
    app_build["stdout"] = Value::String(stdout.clone());
    app_build["exit_code"] = json!(exit_code);
    build["target"] = Value::String("//contracts/checked-ops:checked_ops".into());
    app_build["target"] = Value::String("//contracts/checked-ops/app:checked_ops_app".into());
    let proofslop: Value = serde_json::from_str(
        &read_text(&contract_dir.join("out").join("checked-ops.proofslop.json"))?,
    )
    .map_err(|e| e.to_string())?;
    let rows = proofslop["rows"].as_array().cloned().unwrap_or_default();
    let variant_pairs: Vec<(String, String)> = variants
        .iter()
        .map(|(id, _)| (id.clone(), id.clone()))
        .collect();
    let mutations = mutation_results(&rows, &variant_pairs, &results);
    let symbols: Vec<String> = functions.iter().map(|(s, _)| s.clone()).collect();
    let report = json!({
        "schema":"definitely-proved.checked-ops-rattle.v1",
        "contract":{
            "crate":contract["crate"],"version":contract["version"],"license":contract["license"],
            "symbol":contract["symbol"],"symbols":symbols,
            "source":contract["source"],"source_sha256":contract["source_sha256"],
            "crate_sha256":contract["crate_sha256"],"scope":contract["scope"],
            "requires":contract["contract"]["requires"],"ensures":contract["contract"]["ensures"],
            "functions":contract.get("functions").cloned().unwrap_or(json!([])),
            "adaptation":contract["adaptation"]
        },
        "compiler":compiler_info(rattle_dir),
        "trust_boundaries":[
            "Source-port: checked_ops generic helpers are instantiated at T=u32; the macro-free adaptation replaces ? and checked_add/sub/mul/div/rem with explicit Option matches and u32 overflow/zero guards.",
            "Only add, sub, mul, div and rem for Option<u32> are covered; the checked_ops! macro, other T, and signed types are not verified.",
            "Specs.add/sub/mul/div/rem are the AnTT definitions in specs/Lib.antt; Option values are compared as Option ℕ.",
            "Proofs are about MIR; verified backend, x86/Linux model, trusted frontend and linked AnTT apply."
        ],
        "assumptions":[
            "For Some(x), Some(y), add/sub/mul/div/rem return Some of the matching u32 result when it fits/divisor is non-zero, and None otherwise; any None input yields None.",
            "Overflow guards prevent u32 arithmetic overflow on guarded paths, and division/remainder guard y == 0.",
            "Concrete difference witnesses come from the bounded finite-domain enumeration; Rattle rejection is a universal proof failure under the contract."
        ],
        "native_tests":{
            "tool":"cargo test --locked","status":"auxiliary",
            "lock_file":contract.pointer("/native_tests/lock_file").cloned().unwrap_or(Value::Null),
            "lock_sha256":contract.pointer("/native_tests/lock_sha256").cloned().unwrap_or(Value::Null),
            "report":"out/native-tests.json","kind":"auxiliary",
            "note":"Auxiliary empirical evidence about the unmodified upstream crate, run separately with pinned Cargo.lock (dp native-tests checked-ops); not part of the Rattle proof."
        },
        "bounded_enumeration":bounded_summary(&proofslop,"out/checked-ops.proofslop.json","Option<u32> values: None plus 19 boundary values (20×20 = 400 pairs per helper; 5 helpers)",variants.len()),
        "rattle_check":{
            "tool":"bazel + build/rattle","library":build,"app":app_build,
            "summary":{
                "variants_total":results.len(),
                "accepted":results.iter().filter(|(_,v)| v["status"]=="accepted").count(),
                "rejected":results.iter().filter(|(_,v)| v["status"]=="rejected").count(),
                "proof_failures":results.iter().filter(|(_,v)| v["category"]=="proof_failure").count(),
                "build_or_tool_errors":results.iter().filter(|(_,v)| v["category"]=="build_or_tool_error").count(),
                "tool_errors":results.iter().filter(|(_,v)| v["category"]=="tool_error").count()
            }
        },
        "mutation_results":mutations
    });
    println!("checked-ops build {} {} app {} {}", build["status"], build["category"], app_build["status"], app_build["category"]);
    write_report(&contract_dir, &checkout_dir, &report)?;
    if build["status"] != "accepted"
        || app_build["status"] != "accepted"
        || stdout != "checked-ops: 5 true 5 42 4 1"
        || report["rattle_check"]["summary"]["proof_failures"] != results.len()
    {
        return Err("checked-ops check failed".into());
    }
    Ok(())
}

pub fn check_use_arithmetic_port(root: &Path, rattle_dir: &Path) -> Result<(), String> {
    let relative = "ports/use-arithmetic";
    let package_dir = root.join(relative);
    let checkout_dir = install(root, rattle_dir, relative)?;
    let mut build = run_bazel(rattle_dir, "//ports/use-arithmetic:use_arithmetic");
    let mut app_build = run_bazel(rattle_dir, "//ports/use-arithmetic/app:use_arithmetic_app");
    let (stdout, exit_code) = if app_build["status"] == "accepted" {
        run_bazel_binary(rattle_dir, "bazel-bin/ports/use-arithmetic/app/use_arithmetic_app")
    } else {
        (String::new(), -1)
    };
    let expected = "use-arithmetic: true true true 0 1 255 0 255 127 0 255 144 -128 true false true true true 6 0 30 true 42 -3 -2 2 -3 -2 -2 true";
    app_build["stdout"] = Value::String(stdout.clone());
    app_build["exit_code"] = json!(exit_code);
    build["target"] = Value::String("//ports/use-arithmetic:use_arithmetic".into());
    app_build["target"] = Value::String("//ports/use-arithmetic/app:use_arithmetic_app".into());
    let report = json!({
        "schema":"definitely-proved.port-verification.v1",
        "package":relative,
        "upstream":{
            "crate":"use-arithmetic","version":"0.0.6",
            "archive":"contracts/use-arithmetic/upstream/use-arithmetic-0.0.6.crate",
            "crate_sha256":"ff4fd7c19d02edb632eb4cbffb27a5f190166e86b648dadea1b570abef1a1708"
        },
        "scope":"Whole public API: checked/saturating/wrapping add/sub/mul for u8,u16,u32,u64,u128,usize,i8,i16,i32,i64,i128,isize; is_divisible_by, checked_is_divisible_by, is_even, is_odd; gcd, checked_lcm, lcm; div_floor, div_ceil, mod_floor, checked_div_floor, checked_div_ceil, checked_mod_floor for i64.",
        "compiler":compiler_info(rattle_dir),
        "trust_boundaries":[
            "Source-port: the pinned use-arithmetic source is compiled by Rattle in #![dialect(Rust)] modules with contracts and ghost trait specs added; bodies are preserved except 4 upstream panic tests adapted for the new requires clauses.",
            "Primitive types are modeled as ℕ (unsigned) and ℤ (signed); usize/isize proofs use Rattle's usize_bits target width.",
            "Rattle proofs are about MIR; verified backend, x86/Linux model, trusted frontend and linked AnTT apply.",
            "build/rattle links AnTT and is itself unverified."
        ],
        "assumptions":[
            "Checked/saturating/wrapping wrappers call the corresponding Rattle std primitive operations whose contracts are trusted.",
            "The gcd step invariant uses native.Gcd lemmas (gcd_step and gcd_zero).",
            "The app exercises every public function family on concrete inputs and must print the exact expected result line."
        ],
        "build":build,
        "app":app_build,
        "expected_stdout":expected,
        "stdout":stdout,
        "exit_code":exit_code
    });
    let text = serde_json::to_string_pretty(&report).unwrap() + "\n";
    write_text(&package_dir.join("out").join("port.json"), &text)?;
    write_text(&checkout_dir.join("out").join("port.json"), &text)?;
    println!("use-arithmetic-port build {} {} app {} {}", build["status"], build["category"], app_build["status"], app_build["category"]);
    if build["status"] != "accepted" || app_build["status"] != "accepted" || exit_code != 0 || stdout.trim() != expected {
        return Err("use-arithmetic port check failed".into());
    }
    Ok(())
}

fn audit_rounded_div_rows_ok(report: &Value) -> bool {
    report
        .get("rows")
        .and_then(|v| v.as_array())
        .map(|rows| rows.iter().all(|row| row["status"] == "killed"))
        .unwrap_or(false)
}

pub fn check_rounded_div(root: &Path, rattle_dir: &Path) -> Result<(), String> {
    let contract_dir = root.join("contracts").join("rounded-div");
    let checkout_dir = install(root, rattle_dir, "contracts/rounded-div")?;
    let contract: Value = serde_json::from_str(&read_text(&contract_dir.join("contract.json"))?)
        .map_err(|e| e.to_string())?;
    let requires = contract
        .pointer("/contract/requires")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    let ensures = contract
        .pointer("/contract/ensures")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    let template = |body: &str| -> String {
        format!(
            "#[total]\npub fn rounded_div_u32(dividend: u32, divisor: u32) -> u32\n    requires {{ {requires} }}\n    ensures {{ {ensures} }}\n{{\n{body}\n}}\n"
        )
    };
    let original_body = "    let quotient = dividend / divisor;\n    let remainder = dividend % divisor;\n    if remainder * 2 >= divisor {\n        quotient + 1\n    } else {\n        quotient\n    }";
    let variants: Vec<(&str, String)> = vec![
        ("always-zero", "    0".to_string()),
        ("floor-only", "    dividend / divisor".to_string()),
        (
            "ceil-only",
            "    if dividend % divisor == 0 {\n        dividend / divisor\n    } else {\n        dividend / divisor + 1\n    }".to_string(),
        ),
        ("tie-down", original_body.replace("remainder * 2 >= divisor", "remainder * 2 > divisor")),
        ("threshold-wrong", original_body.replace("remainder * 2 >= divisor", "remainder * 2 + 1 >= divisor")),
        ("wrong-increment", "    dividend / divisor + 1".to_string()),
    ];
    let variants_dir = contract_dir.join("out").join("variants");
    if variants_dir.exists() {
        fs::remove_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    }
    fs::create_dir_all(&variants_dir).map_err(|e| e.to_string())?;
    let original_rt = template(original_body);
    write_text(&variants_dir.join("original.rt"), &original_rt)?;
    let pkg_root = rattle_dir.join("proofslop").join("rounded-div");
    if pkg_root.exists() {
        fs::remove_dir_all(&pkg_root).map_err(|e| e.to_string())?;
    }
    let specs = contract_dir.join("specs").join("Lib.antt");
    let lib_proof = contract_dir.join("proofs").join("Lib.antt");
    let mut results: Vec<(String, Value)> = Vec::new();
    for (id, body) in &variants {
        let rt = template(body);
        write_text(&variants_dir.join(format!("{id}.rt")), &rt)?;
        let target = format!("rounded_div_{}", id.replace('-', "_"));
        let dir = pkg_root.join(id);
        write_variant_package(&dir, &target, &rt, Some(&specs), &[&lib_proof])?;
        let label = format!("//proofslop/rounded-div/{id}:{target}");
        let mut result = run_bazel(rattle_dir, &label);
        result["label"] = Value::String(label);
        println!(
            "rattle {id} {} {}",
            result["status"].as_str().unwrap_or(""),
            result["category"].as_str().unwrap_or("")
        );
        results.push(((*id).to_string(), result));
    }
    let mut build = run_bazel(rattle_dir, "//contracts/rounded-div:rounded_div");
    let mut app_build = run_bazel(rattle_dir, "//contracts/rounded-div/app:rounded_div_app");
    let (stdout, exit_code) = if app_build["status"] == "accepted" {
        run_bazel_binary(rattle_dir, "bazel-bin/contracts/rounded-div/app/rounded_div_app")
    } else {
        (String::new(), -1)
    };
    app_build["stdout"] = Value::String(stdout.clone());
    app_build["exit_code"] = json!(exit_code);
    build["target"] = Value::String("//contracts/rounded-div:rounded_div".into());
    app_build["target"] = Value::String("//contracts/rounded-div/app:rounded_div_app".into());
    let proofslop: Value = serde_json::from_str(
        &read_text(&contract_dir.join("out").join("rounded-div.proofslop.json"))?,
    )
    .map_err(|e| e.to_string())?;
    if !audit_rounded_div_rows_ok(&proofslop) {
        return Err("rounded-div bounded report has non-killed mutants".into());
    }
    let rows = proofslop["rows"].as_array().cloned().unwrap_or_default();
    let variant_pairs: Vec<(String, String)> = variants
        .iter()
        .map(|(id, _)| ((*id).to_string(), (*id).to_string()))
        .collect();
    let mutations = mutation_results(&rows, &variant_pairs, &results);
    let report = json!({
        "schema":"definitely-proved.rounded-div-rattle.v1",
        "contract":{
            "crate":contract["crate"],"version":contract["version"],"license":contract["license"],
            "symbol":contract["symbol"],"source":contract["source"],"source_sha256":contract["source_sha256"],
            "crate_sha256":contract["crate_sha256"],"scope":contract["scope"],
            "requires":contract["contract"]["requires"],"ensures":contract["contract"]["ensures"],
            "adaptation":contract["adaptation"]
        },
        "compiler":compiler_info(rattle_dir),
        "trust_boundaries":[
            "Source-port: unsigned_div_fn macro expanded for rounded_div_u32; the boolean shift expression is normalized to if remainder * 2 >= divisor under the precondition divisor <= 2^31.",
            "Only rounded_div_u32 for u32 dividends and 0 < divisor <= 2^31 is covered; signed variants, other widths, the RoundedDiv trait, and divisor > 2^31 are not verified.",
            "Specs.rounded_div_u32 is the AnTT definition in specs/Lib.antt.",
            "Proofs are about MIR; verified backend, x86/Linux model, trusted frontend and linked AnTT apply."
        ],
        "assumptions":[
            "For 0 < divisor <= 2^31, quotient + (2*remainder >= divisor) is exact nearest rounding with ties away from zero and cannot overflow u32.",
            "divisor > 2^31 is outside scope because upstream remainder << 1 truncates.",
            "Concrete difference witnesses come from the bounded finite-domain enumeration; Rattle rejection is a universal proof failure under the contract."
        ],
        "native_tests":{
            "tool":"cargo test --locked","status":"auxiliary",
            "lock_file":contract.pointer("/native_tests/lock_file").cloned().unwrap_or(Value::Null),
            "lock_sha256":contract.pointer("/native_tests/lock_sha256").cloned().unwrap_or(Value::Null),
            "report":"out/native-tests.json","kind":"auxiliary",
            "note":"Auxiliary empirical evidence about the unmodified upstream crate, run separately with pinned Cargo.lock (dp native-tests rounded-div); not part of the Rattle proof."
        },
        "bounded_enumeration":bounded_summary(&proofslop,"out/rounded-div.proofslop.json","u32 dividends and divisors in 1..=2^31 (finite boundary domain)",6),
        "rattle_check":{
            "tool":"bazel + build/rattle","library":build,"app":app_build,
            "summary":{
                "variants_total":results.len(),
                "accepted":results.iter().filter(|(_,v)| v["status"]=="accepted").count(),
                "rejected":results.iter().filter(|(_,v)| v["status"]=="rejected").count(),
                "proof_failures":results.iter().filter(|(_,v)| v["category"]=="proof_failure").count(),
                "build_or_tool_errors":results.iter().filter(|(_,v)| v["category"]=="build_or_tool_error").count(),
                "tool_errors":results.iter().filter(|(_,v)| v["category"]=="tool_error").count()
            }
        },
        "mutation_results":mutations
    });
    println!("rounded-div build {} {} app {} {}", build["status"], build["category"], app_build["status"], app_build["category"]);
    write_report(&contract_dir, &checkout_dir, &report)?;
    if build["status"] != "accepted"
        || app_build["status"] != "accepted"
        || stdout != "rounded-div: 15 15 14 2"
        || report["rattle_check"]["summary"]["proof_failures"] != results.len()
    {
        return Err("rounded-div check failed".into());
    }
    Ok(())
}

pub fn check_all(root: &Path, rattle_dir: &Path) -> Result<(), String> {
    check_clamp(root, rattle_dir)?;
    check_resume(root, rattle_dir)?;
    check_dp_demo(root, rattle_dir)?;
    check_integer_sqrt(root, rattle_dir)?;
    check_checked_int_cast(root, rattle_dir)?;
    check_checked_ops(root, rattle_dir)?;
    check_rest_demo(root, rattle_dir)?;
    check_use_arithmetic_port(root, rattle_dir)?;
    check_rounded_div(root, rattle_dir)?;
    let mut ast_packages: Vec<String> = Vec::new();
    if let Ok(entries) = fs::read_dir(root.join("contracts")) {
        for entry in entries.flatten() {
            let dir = entry.path();
            let Ok(raw) = fs::read_to_string(dir.join("contract.json")) else { continue };
            let Ok(contract) = serde_json::from_str::<Value>(&raw) else { continue };
            if contract.get("adapter").and_then(|v| v.as_str()) == Some("ast") {
                if let Some(name) = entry.file_name().to_str() {
                    if name != "clamp" {
                        ast_packages.push(name.to_string());
                    }
                }
            }
        }
    }
    ast_packages.sort();
    for name in ast_packages {
        check_ast_contract(root, &name, rattle_dir)?;
    }
    for package in [
        "contracts/clamp",
        "contracts/integer-sqrt",
        "contracts/checked-int-cast",
        "contracts/partial-min-max",
        "contracts/checked-ops",
        "contracts/use-arithmetic",
        "contracts/rounded-div",
        "contracts/rounded-div-0.1.5",
        "rattle-libs/rattle-money",
        "rattle-libs/rattle-allocation",
        "rattle-libs/rattle-budget",
    ] {
        verify_package(package, rattle_dir, None)?;
    }
    build_index(true)?;
    Ok(())
}
