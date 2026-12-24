use crate::http_get;
use crate::util::{sha256_bytes, write_text};
use flate2::read::GzDecoder;
use serde_json::{json, Value};
use std::collections::BTreeMap;
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AnalyzedFunction {
    pub file: String,
    pub name: String,
    pub category: &'static str,
    pub signature: String,
    pub reasons: Vec<&'static str>,
}

fn strip_comments_and_strings(src: &str) -> String {
    let bytes = src.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0usize;
    while i < bytes.len() {
        if i + 1 < bytes.len() && bytes[i] == b'/' && bytes[i + 1] == b'/' {
            while i < bytes.len() && bytes[i] != b'\n' {
                out.push(b' ');
                i += 1;
            }
            continue;
        }
        if i + 1 < bytes.len() && bytes[i] == b'/' && bytes[i + 1] == b'*' {
            let mut depth = 1usize;
            out.push(b' ');
            out.push(b' ');
            i += 2;
            while i < bytes.len() && depth > 0 {
                if i + 1 < bytes.len() && bytes[i] == b'/' && bytes[i + 1] == b'*' {
                    depth += 1;
                    out.push(b' ');
                    out.push(b' ');
                    i += 2;
                } else if i + 1 < bytes.len() && bytes[i] == b'*' && bytes[i + 1] == b'/' {
                    depth -= 1;
                    out.push(b' ');
                    out.push(b' ');
                    i += 2;
                } else {
                    out.push(if bytes[i] == b'\n' { b'\n' } else { b' ' });
                    i += 1;
                }
            }
            continue;
        }
        if bytes[i] == b'"' {
            out.push(b' ');
            i += 1;
            while i < bytes.len() {
                if bytes[i] == b'\\' {
                    out.push(b' ');
                    i += 1;
                    if i < bytes.len() {
                        out.push(b' ');
                        i += 1;
                    }
                    continue;
                }
                if bytes[i] == b'"' {
                    out.push(b' ');
                    i += 1;
                    break;
                }
                out.push(if bytes[i] == b'\n' { b'\n' } else { b' ' });
                i += 1;
            }
            continue;
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn skip_test_regions(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let bytes = text.as_bytes();
    let mut i = 0usize;
    while i < bytes.len() {
        if text[i..].starts_with("#[cfg(test)]") {
            let mut depth = 0i32;
            let mut j = i + "#[cfg(test)]".len();
            let mut seen_brace = false;
            while j < bytes.len() {
                match bytes[j] {
                    b'{' => {
                        depth += 1;
                        seen_brace = true;
                    }
                    b'}' => {
                        depth -= 1;
                        if seen_brace && depth == 0 {
                            j += 1;
                            break;
                        }
                    }
                    b';' if !seen_brace && depth == 0 => {
                        j += 1;
                        break;
                    }
                    _ => {}
                }
                j += 1;
            }
            for ch in text[i..j].chars() {
                out.push(if ch == '\n' { '\n' } else { ' ' });
            }
            i = j;
            continue;
        }
        let ch = text[i..].chars().next().unwrap();
        out.push(ch);
        i += ch.len_utf8();
    }
    out
}

fn matching_brace(bytes: &[u8], open: usize) -> Option<usize> {
    let mut depth = 0usize;
    for (offset, byte) in bytes[open..].iter().enumerate() {
        match byte {
            b'{' => depth += 1,
            b'}' => {
                if depth == 1 {
                    return Some(open + offset);
                }
                if depth > 0 {
                    depth -= 1;
                }
            }
            _ => {}
        }
    }
    None
}

fn function_category(header: &str, body: &str) -> (&'static str, Vec<&'static str>) {
    let text = format!("{header}\n{body}");
    let mut reasons = Vec::new();
    let lower = text.to_ascii_lowercase();
    let has = |needle: &str| text.contains(needle);
    let has_ci = |needle: &str| lower.contains(needle);

    if has("async ") || has(".await") || has("extern ") || has("macro_rules!") {
        reasons.push("async/extern/macro surface");
        return ("unsupported", reasons);
    }
    if has("unsafe ") || has("*const ") || has("*mut ") || has("transmute") || has("MaybeUninit")
        || has("NonZero") && has("union ")
    {
        reasons.push("unsafe/raw-pointer surface");
        return ("requires_unsafe_models", reasons);
    }

    let signature_only = header.split('{').next().unwrap_or(header);
    let name_pos = header.find("fn ").map(|p| p + 3).unwrap_or(0);
    let rest = &header[name_pos..];
    let name_end = rest
        .find(|c: char| !(c.is_ascii_alphanumeric() || c == '_'))
        .unwrap_or(rest.len());
    let after_name = &rest[name_end..];
    let generic_params = after_name
        .split('(')
        .next()
        .map(|s| s.contains('<'))
        .unwrap_or(false);
    if generic_params
        || signature_only.contains("where ")
        || signature_only.contains("dyn ")
        || signature_only.contains("impl ")
        || has("Iterator")
        || has("IntoIterator")
        || has(".iter(")
        || has(".map(")
        || has(".collect::<")
        || has(".into()")
        || has(".cloned(")
        || has("PartialOrd")
        || has("Ord ")
        || has("AsRef<")
        || has("From<")
    {
        reasons.push("generic/trait reasoning");
        return ("requires_trait_reasoning", reasons);
    }

    if has("Vec<")
        || has("String")
        || has("Box<")
        || has("Rc<")
        || has("Arc<")
        || has("HashMap")
        || has("BTreeMap")
        || has("format!")
        || has("vec!")
        || has(".to_string()")
        || has(".to_owned()")
        || has(".collect()")
    {
        reasons.push("heap allocation/owned data");
        return ("requires_heap_reasoning", reasons);
    }

    if has("std::")
        || has("core::")
        || has("&str")
        || has("str ")
        || has("char ")
        || has("f32")
        || has("f64")
        || has("&[")
        || has("[u8")
        || has("[u16")
        || has("[u32")
        || has("[u64")
        || has("Ordering")
        || has(".cmp(")
        || has(".parse(")
        || has("Display")
        || has("Debug")
        || has("Duration")
        || has("Path")
    {
        reasons.push("std model / slice / text");
        return ("requires_std_models", reasons);
    }

    if has_ci("format!") || has_ci("println!") {
        reasons.push("std formatting");
        return ("requires_std_models", reasons);
    }

    ("directly_adaptable", reasons)
}

fn source_file_candidate(rel: &str) -> bool {
    rel.ends_with(".rs")
        && rel != "build.rs"
        && (rel.starts_with("src/") || !rel.contains('/'))
}

pub fn analyze_source(file: &str, src: &str) -> Vec<AnalyzedFunction> {
    let stripped = strip_comments_and_strings(src);
    let without_tests = skip_test_regions(&stripped);
    let bytes = without_tests.as_bytes();
    let mut functions = Vec::new();
    let mut search_from = 0usize;
    while let Some(rel) = without_tests[search_from..].find("pub ") {
        let pos = search_from + rel;
        let prev_ok = pos == 0
            || (!(bytes[pos - 1] as char).is_ascii_alphanumeric() && bytes[pos - 1] != b'_');
        if !prev_ok {
            search_from = pos + 1;
            continue;
        }
        if bytes.get(pos + 4) == Some(&b'(') {
            search_from = pos + 4;
            continue;
        }
        let mut k = pos + 4;
        while k < bytes.len() && (bytes[k] as char).is_ascii_whitespace() {
            k += 1;
        }
        let mut found_fn = false;
        loop {
            let rest = &without_tests[k..];
            let modifier = ["const ", "async ", "unsafe ", "extern "]
                .iter()
                .find(|m| rest.starts_with(**m));
            if let Some(m) = modifier {
                k += m.len();
                while k < bytes.len() && (bytes[k] as char).is_ascii_whitespace() {
                    k += 1;
                }
                if *m == "extern " && bytes.get(k) == Some(&b'"') {
                    // Strings were blanked by strip_comments_and_strings; skip to the
                    // closing quote if it survived, otherwise just keep scanning.
                    k += 1;
                }
                continue;
            }
            if rest.starts_with("fn ") {
                k += 3;
                found_fn = true;
            }
            break;
        }
        if !found_fn {
            search_from = pos + 4;
            continue;
        }
        let name_start = k;
        let mut name_end = name_start;
        while name_end < bytes.len()
            && ((bytes[name_end] as char).is_ascii_alphanumeric() || bytes[name_end] == b'_')
        {
            name_end += 1;
        }
        if name_end == name_start {
            search_from = name_start;
            continue;
        }
        let name = without_tests[name_start..name_end].to_string();
        let mut open = name_end;
        while open < bytes.len() && bytes[open] != b'{' && bytes[open] != b';' {
            open += 1;
        }
        let header = without_tests[pos..open.min(bytes.len())].to_string();
        let (body, next) = if open < bytes.len() && bytes[open] == b'{' {
            let close = matching_brace(bytes, open).unwrap_or(bytes.len().saturating_sub(1));
            (without_tests[open..=close.min(bytes.len().saturating_sub(1))].to_string(), close + 1)
        } else {
            (String::new(), open + 1)
        };
        let signature = header.split_whitespace().collect::<Vec<_>>().join(" ");
        let (category, reasons) = function_category(&header, &body);
        functions.push(AnalyzedFunction {
            file: file.to_string(),
            name,
            category,
            signature,
            reasons,
        });
        search_from = next.max(pos + 1);
    }
    functions
}

fn read_crate_sources(name: &str, version: &str, archive_path: Option<&str>) -> Result<Vec<(String, String)>, String> {
    let bytes = if let Some(path) = archive_path {
        fs::read(path).map_err(|e| format!("read {path}: {e}"))?
    } else {
        let meta_url = format!("https://crates.io/api/v1/crates/{name}/{version}");
        let meta_bytes = http_get(&meta_url)?;
        let meta: Value = serde_json::from_slice(&meta_bytes)
            .map_err(|e| format!("crates.io metadata: {e}"))?;
        let expected = meta.pointer("/version/checksum").and_then(|v| v.as_str());
        let url = format!("https://static.crates.io/crates/{name}/{name}-{version}.crate");
        let data = http_get(&url)?;
        if let Some(expected) = expected {
            let actual = sha256_bytes(&data);
            if actual != expected {
                return Err(format!("checksum mismatch for {name} {version}: {actual} != {expected}"));
            }
        }
        data
    };
    let decoder = GzDecoder::new(&bytes[..]);
    let mut archive = tar::Archive::new(decoder);
    let mut sources = Vec::new();
    for entry in archive.entries().map_err(|e| e.to_string())? {
        let mut entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path().map_err(|e| e.to_string())?.to_string_lossy().replace('\\', "/");
        let rel = path.split_once('/').map(|(_, r)| r).unwrap_or(&path);
        if !source_file_candidate(rel) {
            continue;
        }
        if entry.size() > 2 * 1024 * 1024 {
            continue;
        }
        let mut text = String::new();
        use std::io::Read;
        entry.read_to_string(&mut text).map_err(|e| e.to_string())?;
        sources.push((rel.to_string(), text));
    }
    sources.sort_by(|a, b| a.0.cmp(&b.0));
    Ok(sources)
}

pub fn analyze_crate(
    name: &str,
    version: &str,
    archive_path: Option<&str>,
) -> Result<Value, String> {
    let sources = read_crate_sources(name, version, archive_path)?;
    let mut functions = Vec::new();
    for (file, text) in &sources {
        functions.extend(analyze_source(file, text));
    }
    let mut counts: BTreeMap<&'static str, usize> = BTreeMap::new();
    for function in &functions {
        *counts.entry(function.category).or_default() += 1;
    }
    let category_json = |key: &str| json!(counts.get(key).copied().unwrap_or(0));
    let records: Vec<Value> = functions
        .iter()
        .map(|f| {
            json!({
                "file": f.file,
                "name": f.name,
                "category": f.category,
                "signature": f.signature,
                "reasons": f.reasons
            })
        })
        .collect();
    Ok(json!({
        "schema": "definitely-proved.analyze.v1",
        "crate": name,
        "version": version,
        "files_scanned": sources.len(),
        "public_api": functions.len(),
        "categories": {
            "directly_adaptable": category_json("directly_adaptable"),
            "requires_std_models": category_json("requires_std_models"),
            "requires_trait_reasoning": category_json("requires_trait_reasoning"),
            "requires_heap_reasoning": category_json("requires_heap_reasoning"),
            "requires_unsafe_models": category_json("requires_unsafe_models"),
            "unsupported": category_json("unsupported")
        },
        "functions": records,
        "method": "heuristic_public_fn_scan",
        "limits": [
            "Counts public `pub fn` items with bodies in src/**/*.rs and package-root *.rs (except build.rs); trait impls and macro-generated items may be undercounted.",
            "Classification is lexical (signature/body keywords), not semantic type checking or proof feasibility.",
            "Test modules gated by #[cfg(test)] are excluded; generated code and build scripts are not analyzed."
        ]
    }))
}

pub fn cmd_analyze(args: &[String]) -> Result<(), String> {
    let (positional, flags, switches) = crate::parse_flags(args);
    let spec = positional
        .first()
        .ok_or_else(|| "usage: dp analyze <crate>@<version> [--archive FILE] [--out FILE] [--json]".to_string())?;
    let (name, version) = spec
        .split_once('@')
        .ok_or_else(|| format!("expected crate@version, got {spec}"))?;
    let report = analyze_crate(name, version, flags.get("archive").map(|s| s.as_str()))?;
    let json_text = serde_json::to_string_pretty(&report).map_err(|e| e.to_string())? + "\n";
    let out_path = flags
        .get("out")
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from("out").join("analyze").join(format!("{name}-{version}.json")));
    write_text(&out_path, &json_text)?;
    if switches.iter().any(|s| s == "--json") {
        print!("{json_text}");
    } else {
        println!(
            "analyzed {name} {version}: {} public functions across {} files",
            report["public_api"], report["files_scanned"]
        );
        for key in [
            "directly_adaptable",
            "requires_std_models",
            "requires_trait_reasoning",
            "requires_heap_reasoning",
            "requires_unsafe_models",
            "unsupported",
        ] {
            println!("  {key}: {}", report["categories"][key]);
        }
        println!("report: {}", out_path.display());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    #[test]
    fn source_file_candidate_includes_package_root_and_excludes_build_rs() {
        assert!(super::source_file_candidate("src/lib.rs"));
        assert!(super::source_file_candidate("lib.rs"));
        assert!(!super::source_file_candidate("build.rs"));
        assert!(!super::source_file_candidate("tests/foo.rs"));
        assert!(!super::source_file_candidate("README.md"));
    }

    use super::*;

    #[test]
    fn classifies_basic_categories() {
        let src = r#"
/// docs
pub fn add(a: u32, b: u32) -> u32 { a + b }

pub fn format_owned(name: &str) -> String { name.to_string() }

pub fn generic<T: Clone>(value: &T) -> T { value.clone() }

pub unsafe fn raw(ptr: *const u8) -> u8 { *ptr }

pub async fn later() -> u32 { 1 }

#[cfg(test)]
mod tests {
    pub fn hidden_test_helper() -> u32 { 1 }
}
"#;
        let functions = analyze_source("src/lib.rs", src);
        let names: Vec<_> = functions.iter().map(|f| f.name.as_str()).collect();
        assert_eq!(names, vec!["add", "format_owned", "generic", "raw", "later"]);
        let by_name = |name: &str| functions.iter().find(|f| f.name == name).unwrap();
        assert_eq!(by_name("add").category, "directly_adaptable");
        assert_eq!(by_name("format_owned").category, "requires_heap_reasoning");
        assert_eq!(by_name("generic").category, "requires_trait_reasoning");
        assert_eq!(by_name("raw").category, "requires_unsafe_models");
        assert_eq!(by_name("later").category, "unsupported");
    }
}
