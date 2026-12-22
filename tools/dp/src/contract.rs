use crate::ast::{compile_function, parse_function};
use crate::util::{
    is_hex64, read_text, sha256_bytes, sha256_file, toml_field, write_text, project_root,
};
use serde_json::{json, Map, Value};
use std::fs;
use std::path::{Path, PathBuf};

pub fn validate_contract(contract: &Value) -> Result<(), String> {
    let fail = |msg: &str| format!("contract.json: {msg}");
    let schema = contract.get("schema").and_then(|v| v.as_str()).unwrap_or("");
    if schema != "definitely-proved.contract.v1" {
        return Err(fail(&format!("unsupported schema {:?}", contract.get("schema"))));
    }
    for key in ["crate", "version", "license", "archive", "manifest", "source", "symbol"] {
        if contract.get(key).and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
            return Err(fail(&format!("{key} must be a non-empty string")));
        }
    }
    for key in ["crate_sha256", "source_sha256"] {
        if !contract.get(key).and_then(|v| v.as_str()).map(is_hex64).unwrap_or(false) {
            return Err(fail(&format!("{key} must be 64 lowercase hex")));
        }
    }
    let files = contract
        .get("files")
        .and_then(|v| v.as_object())
        .ok_or_else(|| fail("files must be an object"))?;
    for (file, digest) in files {
        if !digest.as_str().map(is_hex64).unwrap_or(false) {
            return Err(fail(&format!("files[{file}] must be 64 lowercase hex")));
        }
    }
    let scope = contract
        .get("scope")
        .and_then(|v| v.as_object())
        .ok_or_else(|| fail("scope must be an object"))?;
    let kind = scope.get("kind").and_then(|v| v.as_str()).unwrap_or("");
    if kind != "function" && kind != "crate" {
        return Err(fail("scope.kind must be function or crate"));
    }
    if scope.get("symbol").and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
        return Err(fail("scope.symbol is required"));
    }
    if let Some(inst) = scope.get("instantiation") {
        if !inst.is_object() {
            return Err(fail("scope.instantiation must be an object"));
        }
    }
    if !scope.get("whole_crate").and_then(|v| v.as_bool()).is_some() {
        return Err(fail("scope.whole_crate must be boolean"));
    }
    let contract_obj = contract
        .get("contract")
        .and_then(|v| v.as_object())
        .ok_or_else(|| fail("contract must be an object"))?;
    if contract_obj.get("ensures").and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
        return Err(fail("contract.ensures is required"));
    }
    if let Some(req) = contract_obj.get("requires") {
        if !req.is_string() {
            return Err(fail("contract.requires must be a string"));
        }
    }
    if let Some(functions) = contract.get("functions") {
        let items = functions
            .as_array()
            .ok_or_else(|| fail("functions must be an array"))?;
        let mut seen = std::collections::HashSet::new();
        if let Some(primary) = contract.get("symbol").and_then(|v| v.as_str()) {
            seen.insert(primary.to_string());
        }
        for item in items {
            for key in ["symbol", "ensures", "meaning"] {
                if item.get(key).and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
                    return Err(fail(&format!("functions[].{key} must be a non-empty string")));
                }
            }
            let symbol = item["symbol"].as_str().unwrap();
            if !seen.insert(symbol.to_string()) {
                return Err(fail(&format!("duplicate function symbol {symbol}")));
            }
        }
    }
    if let Some(native) = contract.get("native_tests") {
        let obj = native
            .as_object()
            .ok_or_else(|| fail("native_tests must be an object"))?;
        if obj.get("kind").and_then(|v| v.as_str()) != Some("auxiliary") {
            return Err(fail("native_tests.kind must be \"auxiliary\""));
        }
        if obj.get("lock_file").and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
            return Err(fail("native_tests.lock_file must be a non-empty string"));
        }
        if !obj.get("lock_sha256").and_then(|v| v.as_str()).map(is_hex64).unwrap_or(false) {
            return Err(fail("native_tests.lock_sha256 must be 64 lowercase hex"));
        }
    }
    if contract.get("adapter").and_then(|v| v.as_str()) == Some("kani") {
        let obj = contract
            .get("kani")
            .and_then(|v| v.as_object())
            .ok_or_else(|| fail("kani must be an object for adapter \"kani\""))?;
        let manifest = obj
            .get("manifest_path")
            .and_then(|v| v.as_str())
            .filter(|s| !s.is_empty())
            .ok_or_else(|| fail("kani.manifest_path must be a non-empty string"))?;
        if Path::new(manifest).is_absolute()
            || Path::new(manifest).components().any(|c| c.as_os_str() == "..")
        {
            return Err(fail("kani.manifest_path must be relative and inside the package"));
        }
        let harnesses = obj
            .get("harnesses")
            .and_then(|v| v.as_array())
            .ok_or_else(|| fail("kani.harnesses must be a non-empty array"))?;
        if harnesses.is_empty()
            || harnesses
                .iter()
                .any(|h| h.as_str().map(|s| s.is_empty()).unwrap_or(true))
        {
            return Err(fail("kani.harnesses must contain non-empty strings"));
        }
    }
    if let Some(properties) = contract.get("properties") {
        let items = properties
            .as_array()
            .ok_or_else(|| fail("properties must be an array"))?;
        for item in items {
            for key in ["id", "meaning"] {
                if item.get(key).and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
                    return Err(fail(&format!("properties[].{key} must be a non-empty string")));
                }
            }
            if let Some(harness) = item.get("harness") {
                if harness.as_str().map(|s| s.is_empty()).unwrap_or(true) {
                    return Err(fail("properties[].harness must be a non-empty string"));
                }
            }
        }
    }
    if let Some(known) = contract.get("known_failures") {
        let items = known
            .as_array()
            .ok_or_else(|| fail("known_failures must be an array"))?;
        for item in items {
            for key in ["id", "property", "detail"] {
                if item.get(key).and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
                    return Err(fail(&format!("known_failures[].{key} must be a non-empty string")));
                }
            }
            if !item.get("witness").map(|v| v.is_object()).unwrap_or(false) {
                return Err(fail("known_failures[].witness must be an object"));
            }
        }
    }
    if let Some(loop_cfg) = contract.get("loop_adapter") {
        let obj = loop_cfg
            .as_object()
            .ok_or_else(|| fail("loop_adapter must be an object"))?;
        if obj.get("kind").and_then(|v| v.as_str()) != Some("while") {
            return Err(fail("loop_adapter.kind must be \"while\""));
        }
        for key in ["variable", "measure", "invariant_file"] {
            if obj.get(key).and_then(|v| v.as_str()).map(|s| s.is_empty()).unwrap_or(true) {
                return Err(fail(&format!("loop_adapter.{key} must be a non-empty string")));
            }
        }
        if let Some(names) = obj.get("invariant_names") {
            let items = names
                .as_array()
                .ok_or_else(|| fail("loop_adapter.invariant_names must be an array"))?;
            let variable = obj["variable"].as_str().unwrap();
            for required in [format!("loop-{variable}"), format!("loop-{variable}-measure")] {
                if !items.iter().any(|v| v.as_str() == Some(required.as_str())) {
                    return Err(fail(&format!("loop_adapter.invariant_names must include {required}")));
                }
            }
        }
    }
    let adaptation = contract
        .get("adaptation")
        .and_then(|v| v.as_object())
        .ok_or_else(|| fail("adaptation must be an object"))?;
    let rules = adaptation
        .get("rules")
        .and_then(|v| v.as_array())
        .ok_or_else(|| fail("adaptation.rules must be a non-empty array"))?;
    if rules.is_empty() {
        return Err(fail("adaptation.rules must be a non-empty array"));
    }
    Ok(())
}

pub fn verify_contract(dir: &Path) -> Result<Value, String> {
    let contract_path = dir.join("contract.json");
    let raw = read_text(&contract_path)?;
    let contract: Value = serde_json::from_str(&raw).map_err(|e| format!("contract.json: {e}"))?;
    validate_contract(&contract)?;
    let get = |key: &str| contract.get(key).and_then(|v| v.as_str()).unwrap();
    let archive = dir.join(get("archive"));
    let digest = sha256_file(&archive)?;
    if digest != get("crate_sha256") {
        return Err(format!(
            "crate archive sha256 mismatch: expected {}, got {digest}",
            get("crate_sha256")
        ));
    }
    let source = dir.join(get("source"));
    let source_digest = sha256_file(&source)?;
    if source_digest != get("source_sha256") {
        return Err(format!(
            "source sha256 mismatch: expected {}, got {source_digest}",
            get("source_sha256")
        ));
    }
    let manifest = dir.join(get("manifest"));
    let manifest_dir = manifest.parent().unwrap_or(dir);
    if let Some(files) = contract.get("files").and_then(|v| v.as_object()) {
        for (file, expected) in files {
            let actual = sha256_file(&manifest_dir.join(file))?;
            let expected = expected.as_str().unwrap_or("");
            if actual != expected {
                return Err(format!("{file} sha256 mismatch: expected {expected}, got {actual}"));
            }
        }
    }
    if let Some(native) = contract.get("native_tests") {
        if let (Some(lock_rel), Some(lock_sha)) = (
            native.get("lock_file").and_then(|v| v.as_str()),
            native.get("lock_sha256").and_then(|v| v.as_str()),
        ) {
            let lock_path = dir.join(lock_rel);
            let actual = sha256_file(&lock_path)?;
            if actual != lock_sha {
                return Err(format!(
                    "native_tests lock sha256 mismatch: expected {lock_sha}, got {actual}"
                ));
            }
        }
    }
    if let Some(loop_cfg) = contract.get("loop_adapter") {
        let variable = loop_cfg["variable"].as_str().unwrap_or("");
        let invariant_file = loop_cfg["invariant_file"].as_str().unwrap_or("");
        let path = dir.join(invariant_file);
        let text = read_text(&path)?;
        for required in [format!("loop-{variable}"), format!("loop-{variable}-measure")] {
            if !text.contains(&required) {
                return Err(format!(
                    "loop_adapter invariant file {} is missing {required}",
                    path.display()
                ));
            }
        }
    }
    let manifest_text = read_text(&manifest)?;
    for (key, expected) in [
        ("name", get("crate")),
        ("version", get("version")),
        ("license", get("license")),
    ] {
        let actual = toml_field(&manifest_text, key).unwrap_or_default();
        if actual != expected {
            return Err(format!("manifest {key} mismatch: expected {expected}, got {actual}"));
        }
    }
    Ok(contract)
}

fn mark_stale(dir: &Path, reason: &str) -> Vec<String> {
    let mut marked = Vec::new();
    let out = dir.join("out");
    if let Ok(entries) = fs::read_dir(&out) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().and_then(|e| e.to_str()) != Some("json") {
                continue;
            }
            let name = path.file_name().and_then(|n| n.to_str()).unwrap_or("");
            if name == "ui.json" {
                continue;
            }
            if let Ok(raw) = fs::read_to_string(&path) {
                if let Ok(mut report) = serde_json::from_str::<Value>(&raw) {
                    if let Some(obj) = report.as_object_mut() {
                        obj.insert("stale".into(), Value::Bool(true));
                        obj.insert("stale_reason".into(), Value::String(reason.into()));
                        let _ = write_text(&path, &(serde_json::to_string_pretty(&report).unwrap() + "\n"));
                        marked.push(name.to_string());
                    }
                }
            }
        }
    }
    marked
}

fn audit_clamp() -> Value {
    let codes = ["0", "low", "value", "high", "min(value, high)", "max(value, low)"];
    let mut rows: Vec<Map<String, Value>> = codes
        .iter()
        .map(|code| {
            let mut row = Map::new();
            row.insert("code".into(), Value::String((*code).into()));
            row
        })
        .collect();
    let run = |mode: usize, low: u64, value: u64, high: u64| -> u64 {
        match mode {
            0 => 0,
            1 => low,
            2 => value,
            3 => high,
            4 => value.min(high),
            5 => value.max(low),
            _ => value.max(low).min(high),
        }
    };
    let accept = |low: u64, value: u64, high: u64, result: u64| -> bool {
        result == value.max(low).min(high)
    };
    let mut cases = 0u64;
    for low in 0..=3u64 {
        for high in low..=3u64 {
            for value in 0..=4u64 {
                cases += 1;
                let expected = accept(low, value, high, run(6, low, value, high)) as u64;
                let _ = expected;
                let original = value.max(low).min(high);
                for mode in 0..6usize {
                    let result = run(mode, low, value, high);
                    let row = &mut rows[mode];
                    if result != original && !row.contains_key("difference") {
                        row.insert(
                            "difference".into(),
                            json!({"inputs":[low,value,high],"original":original,"result":result}),
                        );
                    }
                    if !accept(low, value, high, result) && !row.contains_key("rejected") {
                        row.insert(
                            "rejected".into(),
                            json!({"inputs":[low,value,high],"result":result}),
                        );
                    }
                }
            }
        }
    }
    for row in &mut rows {
        let rejected = row.contains_key("rejected");
        let has_diff = row.contains_key("difference");
        let status = if rejected { "killed" } else if has_diff { "survived" } else { "equivalent" };
        row.insert("status".into(), Value::String(status.into()));
    }
    json!({
        "claim":"result ≡ specs.clamp low value high",
        "cases":cases,
        "rows":rows,
    })
}

fn isqrt_run(value: u64, mode: &str) -> u64 {
    match mode {
        "zero" => return 0,
        "value" => return value,
        _ => {}
    }
    let mut rest = value;
    let mut q = 0u64;
    let mut bit = 1073741824u64;
    if mode == "off-by-one-low" {
        // handled after loop via base run
    }
    while bit > 1 {
        let threshold = bit * (2 * q + 1);
        let taken = if mode == "gt-condition" { rest > threshold } else { rest >= threshold };
        if taken {
            rest -= threshold;
            q = if mode == "bad-q-step" { 2 * q + 1 } else { 2 * q + 2 };
        } else {
            q *= 2;
        }
        bit = if mode == "bit-halving" { bit / 2 } else { bit / 4 };
    }
    match mode {
        "swap-final" => {
            if rest >= 2 * q + 1 { q } else { q + 1 }
        }
        "off-by-one-high" => q + 2,
        "off-by-one-low" => {
            if q > 0 { q - 1 } else { 0 }
        }
        _ => {
            if rest >= 2 * q + 1 { q + 1 } else { q }
        }
    }
}

fn audit_integer_sqrt() -> Value {
    let mut domain: Vec<u64> = (0..=256).collect();
    domain.extend([
        511, 512, 999, 1000, 1023, 1024, 4095, 4096, 10000, 65535, 65536, 65535 * 65535,
        65536 * 65536 - 1, 1073741824, 2147483647, 4294901760, 4294967295,
    ]);
    let modes = [
        "zero",
        "value",
        "off-by-one-low",
        "off-by-one-high",
        "gt-condition",
        "bad-q-step",
        "bit-halving",
        "swap-final",
    ];
    let mut rows: Vec<Map<String, Value>> = modes
        .iter()
        .map(|code| {
            let mut row = Map::new();
            row.insert("code".into(), Value::String((*code).into()));
            row
        })
        .collect();
    let accept = |v: u64, r: u64| r * r <= v && v < (r + 1) * (r + 1);
    for &value in &domain {
        let expected = isqrt_run(value, "base");
        for (index, mode) in modes.iter().enumerate() {
            let result = isqrt_run(value, mode);
            let row = &mut rows[index];
            if result != expected && !row.contains_key("difference") {
                row.insert(
                    "difference".into(),
                    json!({"inputs":[value],"original":expected,"result":result}),
                );
            }
            if !accept(value, result) && !row.contains_key("rejected") {
                row.insert("rejected".into(), json!({"inputs":[value],"result":result}));
            }
        }
    }
    for row in &mut rows {
        let rejected = row.contains_key("rejected");
        let has_diff = row.contains_key("difference");
        let status = if rejected { "killed" } else if has_diff { "survived" } else { "equivalent" };
        row.insert("status".into(), Value::String(status.into()));
    }
    json!({"claim":"result * result ≤ value × value < (result + 1) * (result + 1)","cases":domain.len(),"rows":rows})
}

fn checked_run(value: u64, mode: &str) -> Option<u64> {
    match mode {
        "always-none" => None,
        "always-some" => Some(value % 256),
        "threshold-254" => if value > 254 { None } else { Some(value) },
        "threshold-256" => if value > 256 { None } else { Some(value % 256) },
        "wrong-value" => if value > 255 { None } else { Some(0) },
        "off-by-one-low" => if value > 255 { None } else { Some((value + 1) % 256) },
        _ => if value <= 255 { Some(value) } else { None },
    }
}

fn audit_checked_int_cast() -> Value {
    let mut domain: Vec<u64> = (0..=300).collect();
    domain.extend([511, 512, 1000, 65535, 65536, 4294967295]);
    let modes = [
        "always-none",
        "always-some",
        "threshold-254",
        "threshold-256",
        "wrong-value",
        "off-by-one-low",
    ];
    let mut rows: Vec<Map<String, Value>> = modes
        .iter()
        .map(|code| {
            let mut row = Map::new();
            row.insert("code".into(), Value::String((*code).into()));
            row
        })
        .collect();
    let accept = |value: u64, result: Option<u64>| {
        if value <= 255 { result == Some(value) } else { result.is_none() }
    };
    let opt_json = |v: Option<u64>| match v { Some(n) => json!(n), None => Value::Null };
    for &value in &domain {
        let expected = checked_run(value, "base");
        for (index, mode) in modes.iter().enumerate() {
            let result = checked_run(value, mode);
            let row = &mut rows[index];
            if result != expected && !row.contains_key("difference") {
                row.insert(
                    "difference".into(),
                    json!({"inputs":[value],"original":opt_json(expected),"result":opt_json(result)}),
                );
            }
            if !accept(value, result) && !row.contains_key("rejected") {
                row.insert("rejected".into(), json!({"inputs":[value],"result":opt_json(result)}));
            }
        }
    }
    for row in &mut rows {
        let rejected = row.contains_key("rejected");
        let has_diff = row.contains_key("difference");
        let status = if rejected { "killed" } else if has_diff { "survived" } else { "equivalent" };
        row.insert("status".into(), Value::String(status.into()));
    }
    json!({"claim":"result ≡ specs.as_u8 value","cases":domain.len(),"rows":rows})
}

fn rounded_div_base(dividend: u64, divisor: u64) -> u64 {
    let quotient = dividend / divisor;
    let remainder = dividend % divisor;
    quotient + if remainder * 2 >= divisor { 1 } else { 0 }
}

fn rounded_div_run(dividend: u64, divisor: u64, mode: &str) -> u64 {
    let quotient = dividend / divisor;
    let remainder = dividend % divisor;
    match mode {
        "always-zero" => 0,
        "floor-only" => quotient,
        "ceil-only" => quotient + if remainder == 0 { 0 } else { 1 },
        "tie-down" => quotient + if remainder * 2 > divisor { 1 } else { 0 },
        "threshold-wrong" => quotient + if remainder * 2 + 1 >= divisor { 1 } else { 0 },
        "wrong-increment" => quotient + 1,
        _ => rounded_div_base(dividend, divisor),
    }
}

fn audit_rounded_div() -> Value {
    let mut dividends: Vec<u64> = (0..=8).collect();
    dividends.extend([
        9,
        10,
        100,
        255,
        256,
        1000,
        65535,
        65536,
        2147483647,
        2147483648,
        4294967294,
        4294967295,
    ]);
    let divisors = [
        1u64, 2, 3, 4, 5, 6, 7, 8, 9, 10, 100, 255, 256, 1000, 65535, 65536, 2147483647,
        2147483648,
    ];
    let modes = [
        "always-zero",
        "floor-only",
        "ceil-only",
        "tie-down",
        "threshold-wrong",
        "wrong-increment",
    ];
    let mut rows: Vec<Map<String, Value>> = modes
        .iter()
        .map(|code| {
            let mut row = Map::new();
            row.insert("code".into(), Value::String((*code).into()));
            row
        })
        .collect();
    let mut cases = 0u64;
    for dividend in &dividends {
        for divisor in &divisors {
            cases += 1;
            let expected = rounded_div_base(*dividend, *divisor);
            for (index, mode) in modes.iter().enumerate() {
                let result = rounded_div_run(*dividend, *divisor, mode);
                let row = &mut rows[index];
                if result != expected && !row.contains_key("difference") {
                    row.insert(
                        "difference".into(),
                        json!({"inputs":[dividend, divisor],"original":expected,"result":result}),
                    );
                }
                if result != expected && !row.contains_key("rejected") {
                    row.insert(
                        "rejected".into(),
                        json!({"inputs":[dividend, divisor],"result":result}),
                    );
                }
            }
        }
    }
    for row in &mut rows {
        let status = if row.contains_key("rejected") {
            "killed"
        } else if row.contains_key("difference") {
            "survived"
        } else {
            "equivalent"
        };
        row.insert("status".into(), Value::String(status.into()));
    }
    json!({"claim":"result ≡ specs.rounded_div_u32 dividend divisor","cases":cases,"failure":Value::Null,"rows":rows})
}

fn audit_rounded_div_fixed() -> Value {
    let mut dividends: Vec<u64> = (0..=8).collect();
    dividends.extend([
        9,
        10,
        100,
        255,
        256,
        1000,
        65535,
        65536,
        2147483647,
        2147483648,
        4294967294,
        4294967295,
    ]);
    let divisors = [
        1u64, 2, 3, 4, 5, 6, 7, 8, 9, 10, 100, 255, 256, 1000, 65535, 65536, 2147483647,
        2147483648, 2147483649, 4294967294, 4294967295,
    ];
    let modes = [
        "always-zero",
        "floor-only",
        "ceil-only",
        "tie-down",
        "threshold-wrong",
        "wrong-increment",
    ];
    let mut rows: Vec<Map<String, Value>> = modes
        .iter()
        .map(|code| {
            let mut row = Map::new();
            row.insert("code".into(), Value::String((*code).into()));
            row
        })
        .collect();
    let mut cases = 0u64;
    for dividend in &dividends {
        for divisor in &divisors {
            cases += 1;
            let expected = rounded_div_base(*dividend, *divisor);
            for (index, mode) in modes.iter().enumerate() {
                let result = rounded_div_run(*dividend, *divisor, mode);
                let row = &mut rows[index];
                if result != expected && !row.contains_key("difference") {
                    row.insert(
                        "difference".into(),
                        json!({"inputs":[dividend, divisor],"original":expected,"result":result}),
                    );
                }
                if result != expected && !row.contains_key("rejected") {
                    row.insert(
                        "rejected".into(),
                        json!({"inputs":[dividend, divisor],"result":result}),
                    );
                }
            }
        }
    }
    for row in &mut rows {
        let status = if row.contains_key("rejected") {
            "killed"
        } else if row.contains_key("difference") {
            "survived"
        } else {
            "equivalent"
        };
        row.insert("status".into(), Value::String(status.into()));
    }
    json!({"claim":"result ≡ specs.rounded_div_u32 dividend divisor","cases":cases,"failure":Value::Null,"rows":rows})
}

fn report_from_contract(contract: &Value, policy: &str, limits: Value, audit: Value) -> Value {
    let mut report = Map::new();
    report.insert("sha256".into(), contract["source_sha256"].clone());
    report.insert("policy".into(), Value::String(policy.into()));
    report.insert("limits".into(), limits);
    report.insert("backend".into(), Value::String("bounded-enumeration".into()));
    report.insert("rattle".into(), Value::String("unchecked".into()));
    report.insert("scope".into(), contract["scope"].clone());
    report.insert(
        "contract".into(),
        json!({
            "crate":contract["crate"],"version":contract["version"],"license":contract["license"],
            "source_sha256":contract["source_sha256"],"crate_sha256":contract["crate_sha256"]
        }),
    );
    if let Some(obj) = audit.as_object() {
        for (k, v) in obj {
            report.insert(k.clone(), v.clone());
        }
    }
    Value::Object(report)
}

fn check_fragments(source: &str, fragments: &[&str], label: &str) -> Result<(), String> {
    let missing: Vec<&str> = fragments
        .iter()
        .copied()
        .filter(|fragment| !source.contains(fragment))
        .collect();
    if !missing.is_empty() {
        return Err(format!("Unsupported {label} source shape; missing: {}", missing.join(" | ")));
    }
    Ok(())
}

pub fn generate_contract(dir: &Path) -> Result<Vec<PathBuf>, String> {
    let contract_raw = read_text(&dir.join("contract.json"))?;
    let contract: Value =
        serde_json::from_str(&contract_raw).map_err(|e| format!("contract.json: {e}"))?;
    validate_contract(&contract)?;
    let source_path = dir.join(contract["source"].as_str().unwrap());
    let source = read_text(&source_path)?;
    let actual_sha = sha256_bytes(source.as_bytes());
    let pinned_sha = contract["source_sha256"].as_str().unwrap();
    if actual_sha != pinned_sha {
        let reason = format!(
            "source sha256 {actual_sha} differs from pinned {pinned_sha}; previous results are stale"
        );
        let marked = mark_stale(dir, &reason);
        return Err(format!(
            "STALE: {}@{}: {reason}{}",
            contract["crate"].as_str().unwrap_or(""),
            contract["version"].as_str().unwrap_or(""),
            if marked.is_empty() { String::new() } else { format!(" (marked {} stale)", marked.join(", ")) }
        ));
    }
    // Verify archive and metadata too.
    verify_contract(dir)?;
    let adapter = contract
        .get("adapter")
        .and_then(|v| v.as_str())
        .map(|s| s.to_string())
        .unwrap_or_else(|| match contract["crate"].as_str().unwrap_or("") {
            "integer-sqrt" => "integer-sqrt".into(),
            "checked_int_cast" => "checked-int-cast".into(),
            "checked_ops" => "checked-ops".into(),
            "rounded-div" => "rounded-div".into(),
            _ => "ast".into(),
        });
    if adapter == "kani" {
        crate::kani::validate_config(&contract, dir)?;
        return Ok(Vec::new());
    }
    let crate_name = contract["crate"].as_str().unwrap();
    let out_dir = dir.join("out");
    fs::create_dir_all(&out_dir).map_err(|e| format!("mkdir out: {e}"))?;
    let (rt, report) = match adapter.as_str() {
        "ast" => {
            let symbol = contract["symbol"].as_str().unwrap();
            let ast = parse_function(&source, symbol)
                .map_err(|e| format!("Unsupported function shape for AST onboarding: {e}"))?;
            let rt = compile_function(&ast, &contract)?;
            let report = if crate_name == "clamp" {
                Some(report_from_contract(&contract, "clamp", json!([3,4,3]), audit_clamp()))
            } else {
                let audit = crate::ast_audit::audit_ast(&ast, &contract, dir)?;
                let limits = audit.get("limits").cloned().unwrap_or(json!([]));
                Some(report_from_contract(&contract, "ast", limits, audit))
            };
            (rt, report)
        }
        "integer-sqrt" => {
            check_fragments(
                &source,
                &[
                    "while bit != T::zero()",
                    "if n >= (result + bit)",
                    "n = n - (result + bit);",
                    "result = result.unsigned_shr(1) + bit;",
                    "result = result.unsigned_shr(1);",
                    "bit = bit.unsigned_shr(2);",
                ],
                "integer-sqrt",
            )?;
            let ensures = contract["contract"]["ensures"].as_str().unwrap_or("");
            let rt = format!(
                "#[total]\npub fn integer_sqrt(value: u32) -> u32\n    ensures {{ {ensures} }}\n{{\n    let mut rest: u32 = value;\n    let mut q: u32 = 0;\n    let mut bit: u32 = 1073741824;\n    while bit > 1 {{\n        if rest >= bit * (2 * q + 1) {{\n            rest -= bit * (2 * q + 1);\n            q = 2 * q + 2;\n        }} else {{\n            q = 2 * q;\n        }}\n        bit = bit / 4;\n    }}\n    if rest >= 2 * q + 1 {{ q + 1 }} else {{ q }}\n}}\n"
            );
            let report = report_from_contract(
                &contract,
                "integer-sqrt",
                json!([0, 4294967295u32]),
                audit_integer_sqrt(),
            );
            (rt, Some(report))
        }
        "checked-int-cast" => {
            check_fragments(
                &source,
                &[
                    "macro_rules! impl_unsigned_as_any",
                    "if $from::MAX as f64 > $to::MAX as f64",
                    "if self > $to::MAX as $from",
                    "return Some(self as $to);",
                ],
                "checked_int_cast",
            )?;
            let ensures = contract["contract"]["ensures"].as_str().unwrap_or("");
            let rt = format!(
                "#[total]\npub fn as_u8_checked(value: u32) -> Option<u8>\n    ensures {{ {ensures} }}\n{{\n    if value > 255 {{\n        None\n    }} else {{\n        Some(value as u8)\n    }}\n}}\n"
            );
            let report = report_from_contract(
                &contract,
                "checked-int-cast",
                json!([0, 4294967295u32]),
                audit_checked_int_cast(),
            );
            (rt, Some(report))
        }
        "checked-ops" => {
            let functions = crate::checked_ops::functions(&contract)?;
            for (symbol, _) in &functions {
                let signature = format!("pub fn {symbol}<T>(a: Option<T>, b: Option<T>) -> Option<T>");
                let body = format!("a?.checked_{symbol}(&b?)");
                check_fragments(&source, &[&signature, &body], "checked_ops")?;
            }
            let rt = crate::checked_ops::compile_library(&functions, &[])?;
            let report = report_from_contract(
                &contract,
                "checked-ops",
                json!([4294967295u32, 4294967295u32]),
                crate::checked_ops::audit(&contract)?,
            );
            (rt, Some(report))
        }
        "rounded-div" => {
            let requires = contract
                .pointer("/contract/requires")
                .and_then(|v| v.as_str())
                .unwrap_or("");
            let ensures = contract
                .pointer("/contract/ensures")
                .and_then(|v| v.as_str())
                .unwrap_or("");
            let fixed = source.contains("remainder > (divisor - 1) / 2");
            let (rt, report) = if fixed {
                check_fragments(
                    &source,
                    &[
                        "unsigned_div_fn!(rounded_div_u32 -> u32);",
                        "let quotient = dividend / divisor;",
                        "let remainder = dividend % divisor;",
                        "quotient + (remainder > (divisor - 1) / 2) as $data",
                    ],
                    "rounded_div_fixed",
                )?;
                let rt = format!(
                    "#[total]\npub fn rounded_div_u32(dividend: u32, divisor: u32) -> u32\n    requires {{ {requires} }}\n    ensures {{ {ensures} }}\n{{\n    let quotient = dividend / divisor;\n    let remainder = dividend % divisor;\n    if remainder > (divisor - 1) / 2 {{\n        quotient + 1\n    }} else {{\n        quotient\n    }}\n}}\n"
                );
                let report = report_from_contract(
                    &contract,
                    "rounded-div-fixed",
                    json!([4294967295u32, 4294967295u32]),
                    audit_rounded_div_fixed(),
                );
                (rt, Some(report))
            } else {
                check_fragments(
                    &source,
                    &[
                        "unsigned_div_fn!(rounded_div_u32 -> u32);",
                        "let quotient = dividend / divisor;",
                        "let remainder = dividend % divisor;",
                        "quotient + (remainder << 1 >= divisor) as $data",
                    ],
                    "rounded_div",
                )?;
                let rt = format!(
                    "#[total]\npub fn rounded_div_u32(dividend: u32, divisor: u32) -> u32\n    requires {{ {requires} }}\n    ensures {{ {ensures} }}\n{{\n    let quotient = dividend / divisor;\n    let remainder = dividend % divisor;\n    if remainder * 2 >= divisor {{\n        quotient + 1\n    }} else {{\n        quotient\n    }}\n}}\n"
                );
                let report = report_from_contract(
                    &contract,
                    "rounded-div",
                    json!([4294967295u32, 2147483648u32]),
                    audit_rounded_div(),
                );
                (rt, Some(report))
            };
            (rt, report)
        }
        other => return Err(format!("Unsupported adapter: {other}")),
    };
    let output_stem = dir.file_name().and_then(|n| n.to_str()).unwrap_or(crate_name);
    let rt_path = out_dir.join(format!("{output_stem}.rt"));
    write_text(&rt_path, &rt)?;
    write_text(&dir.join("src").join("lib.rt"), &rt)?;
    let mut written = vec![rt_path, dir.join("src").join("lib.rt")];
    if let Some(report) = report {
        let report_path = out_dir.join(format!("{output_stem}.proofslop.json"));
        write_text(&report_path, &(serde_json::to_string_pretty(&report).unwrap() + "\n"))?;
        written.push(report_path);
    }
    Ok(written)
}

fn binary_audit(
    x: &str,
    y: &str,
    claim: &str,
    op: char,
    a: u64,
    b: u64,
    other_op: char,
) -> Value {
    let run = |mode: usize, i: u64, j: u64| -> u64 {
        match mode {
            0 => 0,
            1 => i,
            2 => j,
            3 => if other_op == '*' { i * j } else { i + j },
            4 => i.max(j),
            5 => 4294967295,
            _ => if op == '*' { i * j } else { i + j },
        }
    };
    let codes = [
        "0".to_string(),
        x.to_string(),
        y.to_string(),
        if other_op == '*' { format!("{x} * {y}") } else { format!("{x} + {y}") },
        format!("max({x}, {y})"),
        "u32::MAX".to_string(),
    ];
    let mut rows: Vec<Map<String, Value>> = codes
        .iter()
        .map(|code| {
            let mut row = Map::new();
            row.insert("code".into(), Value::String(code.clone()));
            row
        })
        .collect();
    let accept = |_i: u64, _j: u64, r: u64| r * r <= u64::MAX && r <= u32::MAX as u64;
    // The bounded model accepts exactly the contract equation using u64 arithmetic.
    let valid = |i: u64, j: u64, r: u64| {
        if op == '*' { r == i * j } else { r == i + j }
    };
    let mut cases = 0u64;
    let mut failure = Value::Null;
    for i in 1..=a {
        for j in 1..=b {
            cases += 1;
            let original = run(6, i, j);
            if failure.is_null() && !valid(i, j, original) {
                failure = json!({"inputs":[i,j],"result":original});
            }
            for mode in 0..6usize {
                let result = run(mode, i, j);
                let row = &mut rows[mode];
                if result != original && !row.contains_key("difference") {
                    row.insert(
                        "difference".into(),
                        json!({"inputs":[i,j],"original":original,"result":result}),
                    );
                }
                if !valid(i, j, result) && !row.contains_key("rejected") {
                    row.insert("rejected".into(), json!({"inputs":[i,j],"result":result}));
                }
                let _ = accept(i, j, result);
            }
        }
    }
    if !failure.is_null() {
        return json!({"claim":claim,"cases":cases,"failure":failure,"rows":[]});
    }
    for row in &mut rows {
        let rejected = row.contains_key("rejected");
        let has_diff = row.contains_key("difference");
        let status = if rejected { "killed" } else if has_diff { "survived" } else { "equivalent" };
        row.insert("status".into(), Value::String(status.into()));
    }
    json!({"claim":claim,"cases":cases,"rows":rows})
}

pub fn generate_resume_package(dir: &Path, variant: &str) -> Result<Vec<PathBuf>, String> {
    let (source_path, rt, report_name, claim, a, b, x, y, op, limits) = if variant == "dp-demo" {
        (
            dir.join("rust").join("agent-days").join("src").join("lib.rs"),
            "#[total]\npub fn combine(first: u32, second: u32) -> u32\n    requires { (0 < first) × (first ≤ 1000) × (0 < second) × (second ≤ 1000) }\n    ensures { result ≡ first + second }\n{\n    first + second\n}\n".to_string(),
            "sum".to_string(),
            "result ≡ first + second".to_string(),
            1000u64,
            1000u64,
            "first".to_string(),
            "second".to_string(),
            '+',
            json!([1000,1000]),
        )
    } else {
        (
            dir.join("source").join("resume.rs"),
            "#[total]\npub fn experience(days: u32, agents: u32) -> u32\n    requires { (0 < days) × (days ≤ 5) × (0 < agents) × (agents ≤ 1000) }\n    ensures { result ≡ days * agents }\n{\n    days * agents\n}\n".to_string(),
            "product".to_string(),
            "result ≡ days * agents".to_string(),
            5u64,
            1000u64,
            "days".to_string(),
            "agents".to_string(),
            '*',
            json!([5,1000]),
        )
    };
    let source = read_text(&source_path)?;
    check_fragments(&source, &[if op == '*' { "days * agents" } else { "first + second" }], variant)?;
    let sha = sha256_bytes(source.as_bytes());
    let out_dir = dir.join("out");
    fs::create_dir_all(&out_dir).map_err(|e| format!("mkdir out: {e}"))?;
    let rt_path = out_dir.join(format!("{report_name}.rt"));
    write_text(&rt_path, &rt)?;
    let report_path = out_dir.join(format!("{report_name}.proofslop.json"));
    let mut audit = binary_audit(&x, &y, &claim, op, a, b, if op == '*' { '+' } else { '*' });
    if let Some(obj) = audit.as_object_mut() {
        let mut full = Map::new();
        full.insert("sha256".into(), Value::String(sha));
        full.insert("policy".into(), Value::String(report_name.clone()));
        full.insert("limits".into(), limits);
        full.insert("backend".into(), Value::String("bounded-enumeration".into()));
        full.insert("rattle".into(), Value::String("unchecked".into()));
        for (k, v) in obj.iter() {
            full.insert(k.clone(), v.clone());
        }
        audit = Value::Object(full);
    }
    write_text(&report_path, &(serde_json::to_string_pretty(&audit).unwrap() + "\n"))?;
    let mut written = vec![rt_path.clone(), report_path];
    if variant == "dp-demo" {
        let bridge = dir.join("bridge").join("src").join("lib.rt");
        write_text(&bridge, &rt)?;
        written.push(bridge);
    } else {
        let lib = dir.join("src").join("lib.rt");
        write_text(&lib, &rt)?;
        written.push(lib);
    }
    Ok(written)
}

pub fn generate_package(dir: &Path) -> Result<Vec<PathBuf>, String> {
    if dir.join("contract.json").is_file() {
        return generate_contract(dir);
    }
    if dir.join("rust").join("agent-days").is_dir() {
        return generate_resume_package(dir, "dp-demo");
    }
    if dir.join("source").join("resume.rs").is_file() {
        return generate_resume_package(dir, "resume");
    }
    let _ = project_root();
    Err(format!("Not a recognized package directory: {}", dir.display()))
}
