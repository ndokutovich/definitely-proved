use serde_json::{json, Map, Value};
use std::collections::HashSet;

pub const MAX_U32: u64 = 4294967295;

fn replace_once(text: &str, from: &str, to: &str) -> Result<String, String> {
    if !text.contains(from) {
        return Err(format!("checked-ops template: pattern not found: {from:?}"));
    }
    Ok(text.replacen(from, to, 1))
}

fn original_body(symbol: &str) -> Result<&'static str, String> {
    match symbol {
        "add" => Ok("    match a {\n        Some(x) => match b {\n            Some(y) => if x > 4294967295 - y {\n                None\n            } else {\n                Some(x + y)\n            },\n            None => None,\n        },\n        None => None,\n    }"),
        "sub" => Ok("    match a {\n        Some(x) => match b {\n            Some(y) => if x < y {\n                None\n            } else {\n                Some(x - y)\n            },\n            None => None,\n        },\n        None => None,\n    }"),
        "mul" => Ok("    match a {\n        Some(x) => match b {\n            Some(y) => if y == 0 {\n                Some(0)\n            } else if x > 4294967295 / y {\n                None\n            } else {\n                Some(x * y)\n            },\n            None => None,\n        },\n        None => None,\n    }"),
        "div" => Ok("    match a {\n        Some(x) => match b {\n            Some(y) => if y == 0 {\n                None\n            } else {\n                Some(x / y)\n            },\n            None => None,\n        },\n        None => None,\n    }"),
        "rem" => Ok("    match a {\n        Some(x) => match b {\n            Some(y) => if y == 0 {\n                None\n            } else {\n                Some(x % y)\n            },\n            None => None,\n        },\n        None => None,\n    }"),
        other => Err(format!("Unsupported checked-ops helper: {other}")),
    }
}

pub fn functions(contract: &Value) -> Result<Vec<(String, String)>, String> {
    let symbol = contract["symbol"]
        .as_str()
        .ok_or_else(|| "contract.json: symbol is missing".to_string())?;
    let ensures = contract
        .pointer("/contract/ensures")
        .and_then(|v| v.as_str())
        .ok_or_else(|| "contract.json: contract.ensures is missing".to_string())?;
    let mut result = vec![(symbol.to_string(), ensures.to_string())];
    let mut seen: HashSet<String> = [symbol.to_string()].into_iter().collect();
    if let Some(extra) = contract.get("functions") {
        let items = extra
            .as_array()
            .ok_or_else(|| "contract.json: functions must be an array".to_string())?;
        for item in items {
            let sym = item
                .get("symbol")
                .and_then(|v| v.as_str())
                .filter(|s| !s.is_empty())
                .ok_or_else(|| "contract.json: functions[].symbol must be a non-empty string".to_string())?;
            let ens = item
                .get("ensures")
                .and_then(|v| v.as_str())
                .filter(|s| !s.is_empty())
                .ok_or_else(|| "contract.json: functions[].ensures must be a non-empty string".to_string())?;
            original_body(sym)?;
            if !seen.insert(sym.to_string()) {
                return Err(format!("contract.json: duplicate function {sym}"));
            }
            result.push((sym.to_string(), ens.to_string()));
        }
    }
    Ok(result)
}

pub fn compile_library(
    functions: &[(String, String)],
    overrides: &[(&str, &str)],
) -> Result<String, String> {
    let mut parts = Vec::new();
    for (symbol, ensures) in functions {
        let body = if let Some((_, body)) = overrides.iter().find(|(sym, _)| *sym == symbol) {
            (*body).to_string()
        } else {
            original_body(symbol)?.to_string()
        };
        parts.push(format!(
            "#[total]\npub fn {symbol}(a: Option<u32>, b: Option<u32>) -> Option<u32>\n    ensures {{ {ensures} }}\n{{\n{body}\n}}\n"
        ));
    }
    Ok(parts.join("\n"))
}

pub fn mutant_suffixes(symbol: &str) -> Result<Vec<&'static str>, String> {
    let specific: &[&str] = match symbol {
        "add" => &["unchecked-add", "threshold-ge", "wrong-value"],
        "sub" => &["unchecked-sub", "threshold-le", "wrong-value"],
        "mul" => &["unchecked-mul", "threshold-low", "wrong-value"],
        "div" => &["threshold-le", "wrong-value", "zero-branch-some"],
        "rem" => &["threshold-le", "wrong-value", "zero-branch-some"],
        other => return Err(format!("Unsupported checked-ops helper: {other}")),
    };
    let mut out = vec!["always-none", "none-outer-some", "none-inner-some"];
    out.extend_from_slice(specific);
    Ok(out)
}

pub fn mutant_body(symbol: &str, suffix: &str) -> Result<String, String> {
    let orig = original_body(symbol)?;
    match suffix {
        "always-none" => Ok("    None".to_string()),
        "none-outer-some" => replace_once(
            orig,
            "\n        None => None,\n    }",
            "\n        None => Some(0),\n    }",
        ),
        "none-inner-some" => replace_once(
            orig,
            "\n            None => None,",
            "\n            None => Some(x),",
        ),
        _ => match (symbol, suffix) {
            ("add", "unchecked-add") => Ok("    match a {\n        Some(x) => match b {\n            Some(y) => Some(x + y),\n            None => None,\n        },\n        None => None,\n    }".to_string()),
            ("add", "threshold-ge") => replace_once(orig, "x > 4294967295 - y", "x >= 4294967295 - y"),
            ("add", "wrong-value") => replace_once(orig, "Some(x + y)", "Some(x)"),
            ("sub", "unchecked-sub") => Ok("    match a {\n        Some(x) => match b {\n            Some(y) => Some(x - y),\n            None => None,\n        },\n        None => None,\n    }".to_string()),
            ("sub", "threshold-le") => replace_once(orig, "x < y", "x <= y"),
            ("sub", "wrong-value") => replace_once(orig, "Some(x - y)", "Some(y)"),
            ("mul", "unchecked-mul") => Ok("    match a {\n        Some(x) => match b {\n            Some(y) => Some(x * y),\n            None => None,\n        },\n        None => None,\n    }".to_string()),
            ("mul", "threshold-low") => replace_once(orig, "x > 4294967295 / y", "x > 4294967295 / y - 1"),
            ("mul", "wrong-value") => replace_once(orig, "Some(x * y)", "Some(x)"),
            ("div", "threshold-le") => replace_once(orig, "y == 0", "y <= 1"),
            ("div", "wrong-value") => replace_once(orig, "Some(x / y)", "Some(x % y)"),
            ("div", "zero-branch-some") => replace_once(
                orig,
                "            Some(y) => if y == 0 {\n                None",
                "            Some(y) => if y == 0 {\n                Some(0)",
            ),
            ("rem", "threshold-le") => replace_once(orig, "y == 0", "y <= 1"),
            ("rem", "wrong-value") => replace_once(orig, "Some(x % y)", "Some(x / y)"),
            ("rem", "zero-branch-some") => replace_once(
                orig,
                "            Some(y) => if y == 0 {\n                None",
                "            Some(y) => if y == 0 {\n                Some(0)",
            ),
            (sym, suf) => Err(format!("unknown mutant {sym}/{suf}")),
        },
    }
}

fn base_run(symbol: &str, a: Option<u64>, b: Option<u64>) -> Option<u64> {
    match (a, b) {
        (Some(x), Some(y)) => match symbol {
            "add" => {
                if x + y <= MAX_U32 {
                    Some(x + y)
                } else {
                    None
                }
            }
            "sub" => {
                if y <= x {
                    Some(x - y)
                } else {
                    None
                }
            }
            "mul" => {
                let product = (x as u128) * (y as u128);
                if product <= MAX_U32 as u128 {
                    Some(product as u64)
                } else {
                    None
                }
            }
            "div" => {
                if y != 0 {
                    Some(x / y)
                } else {
                    None
                }
            }
            "rem" => {
                if y != 0 {
                    Some(x % y)
                } else {
                    None
                }
            }
            _ => None,
        },
        _ => None,
    }
}

pub fn run(symbol: &str, a: Option<u64>, b: Option<u64>, mode: &str) -> Option<u64> {
    let base = base_run(symbol, a, b);
    match mode {
        "base" | "" => base,
        "always-none" => None,
        "none-outer-some" => {
            if a.is_none() {
                Some(0)
            } else {
                base
            }
        }
        "none-inner-some" => match (a, b) {
            (Some(x), None) => Some(x),
            _ => base,
        },
        "unchecked-add" if symbol == "add" => match (a, b) {
            (Some(x), Some(y)) => Some(x + y),
            _ => None,
        },
        "threshold-ge" if symbol == "add" => match (a, b) {
            (Some(x), Some(y)) => {
                if x >= MAX_U32 - y {
                    None
                } else {
                    Some(x + y)
                }
            }
            _ => None,
        },
        "wrong-value" if symbol == "add" => match (a, b) {
            (Some(x), Some(y)) => {
                if x > MAX_U32 - y {
                    None
                } else {
                    Some(x)
                }
            }
            _ => None,
        },
        "unchecked-sub" if symbol == "sub" => match (a, b) {
            (Some(x), Some(y)) => Some(x.wrapping_sub(y)),
            _ => None,
        },
        "threshold-le" if symbol == "sub" => match (a, b) {
            (Some(x), Some(y)) => {
                if x <= y {
                    None
                } else {
                    Some(x - y)
                }
            }
            _ => None,
        },
        "wrong-value" if symbol == "sub" => match (a, b) {
            (Some(x), Some(y)) => {
                if x < y {
                    None
                } else {
                    Some(y)
                }
            }
            _ => None,
        },
        "unchecked-mul" if symbol == "mul" => match (a, b) {
            (Some(x), Some(y)) => Some(x * y),
            _ => None,
        },
        "threshold-low" if symbol == "mul" => match (a, b) {
            (Some(x), Some(y)) => {
                if y == 0 {
                    Some(0)
                } else if x > MAX_U32 / y - 1 {
                    None
                } else {
                    Some(x * y)
                }
            }
            _ => None,
        },
        "wrong-value" if symbol == "mul" => match (a, b) {
            (Some(x), Some(y)) => {
                if y == 0 {
                    Some(0)
                } else if x > MAX_U32 / y {
                    None
                } else {
                    Some(x)
                }
            }
            _ => None,
        },
        "threshold-le" if symbol == "div" || symbol == "rem" => match (a, b) {
            (Some(x), Some(y)) => {
                if y <= 1 {
                    None
                } else if symbol == "div" {
                    Some(x / y)
                } else {
                    Some(x % y)
                }
            }
            _ => None,
        },
        "wrong-value" if symbol == "div" => match (a, b) {
            (Some(x), Some(y)) => {
                if y == 0 {
                    None
                } else {
                    Some(x % y)
                }
            }
            _ => None,
        },
        "wrong-value" if symbol == "rem" => match (a, b) {
            (Some(x), Some(y)) => {
                if y == 0 {
                    None
                } else {
                    Some(x / y)
                }
            }
            _ => None,
        },
        "zero-branch-some" if symbol == "div" || symbol == "rem" => match (a, b) {
            (Some(x), Some(y)) => {
                if y == 0 {
                    Some(0)
                } else if symbol == "div" {
                    Some(x / y)
                } else {
                    Some(x % y)
                }
            }
            _ => None,
        },
        _ => base,
    }
}

fn opt_json(v: Option<u64>) -> Value {
    match v {
        Some(n) => json!(n),
        None => Value::Null,
    }
}

pub fn audit(contract: &Value) -> Result<Value, String> {
    let funcs = functions(contract)?;
    let mut values: Vec<Option<u64>> = vec![None];
    for value in [
        0u64,
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        9,
        255,
        256,
        1000,
        858993459,
        1431655765,
        2147483647,
        2147483648,
        4294967293,
        4294967294,
        4294967295,
    ] {
        values.push(Some(value));
    }
    let mut rows: Vec<Map<String, Value>> = Vec::new();
    for (symbol, _) in &funcs {
        for suffix in mutant_suffixes(symbol)? {
            let id = format!("{symbol}-{suffix}");
            let mut row = Map::new();
            row.insert("id".into(), Value::String(id.clone()));
            row.insert("code".into(), Value::String(id));
            rows.push(row);
        }
    }
    let mut cases = 0u64;
    for a in &values {
        for b in &values {
            cases += 1;
            for (symbol, _) in &funcs {
                let expected = base_run(symbol, *a, *b);
                for suffix in mutant_suffixes(symbol)? {
                    let id = format!("{symbol}-{suffix}");
                    let result = run(symbol, *a, *b, suffix);
                    let row = rows
                        .iter_mut()
                        .find(|row| row["code"] == Value::String(id.clone()))
                        .ok_or_else(|| "internal checked-ops row lookup failed".to_string())?;
                    if result != expected && !row.contains_key("difference") {
                        row.insert(
                            "difference".into(),
                            json!({"inputs":[opt_json(*a),opt_json(*b)],"original":opt_json(expected),"result":opt_json(result)}),
                        );
                    }
                    if result != expected && !row.contains_key("rejected") {
                        row.insert(
                            "rejected".into(),
                            json!({"inputs":[opt_json(*a),opt_json(*b)],"result":opt_json(result)}),
                        );
                    }
                }
            }
        }
    }
    for row in &mut rows {
        let rejected = row.contains_key("rejected");
        let has_diff = row.contains_key("difference");
        let status = if rejected {
            "killed"
        } else if has_diff {
            "survived"
        } else {
            "equivalent"
        };
        row.insert("status".into(), Value::String(status.into()));
    }
    Ok(json!({
        "claim": contract.pointer("/contract/ensures").and_then(|v| v.as_str()).unwrap_or(""),
        "cases": cases,
        "failure": Value::Null,
        "rows": rows
    }))
}
