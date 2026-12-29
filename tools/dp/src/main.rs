mod adaptation;
mod analyze;
mod audit;
mod ast;
mod ast_audit;
mod checked_ops;
mod checks;
mod consumer;
mod contract;
mod contribution;
mod coverage;
mod differential;
mod diff;
#[allow(dead_code)]
mod evidence;
mod import;
mod kani;
mod native;
mod rattle;
mod strength;
mod toolchain;
mod util;

use crate::ast::{compile_function, parse_function, tokenize_rust};
use crate::contract::{generate_package, validate_contract, verify_contract};
use crate::rattle::{build_index, verify_package};
use crate::util::{is_public_api_source, project_root, read_text, sha256_bytes, sha256_file, toml_field, write_text};
use flate2::read::GzDecoder;
use serde_json::{json, Value};
use std::collections::HashMap;
use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};

fn usage() -> &'static str {
    "usage: dp <command>\n\
     commands:\n\
       check --locked [--manifest-path Cargo.toml|--lockfile Cargo.lock] [--registry index.json] [--mode attested|local|replay] [--rattle-dir <dir>] [--all] [--json] [--strict] [--fail-on LIST] [--fail-on-regression --baseline FILE]\n\
       new <project-dir> [--name NAME]\n\
       doctor [--rattle-dir <dir>]\n\
       toolchain install [--dest DIR]\n\
       add <crate>@<version> [--registry index.json|URL]\n\
       install [--registry index.json|URL]\n\
       prove [--rattle-dir <dir>] [--registry index.json|URL]\n\
       build [--rattle-dir <dir>] [--registry index.json|URL]\n\
       run [--rattle-dir <dir>] [-- app-args...]\n\
       contract add crate@version --symbol NAME --ensures \"...\" [--requires \"...\"]\n\
           [--instantiation T=u32] [--specs FILE] [--meaning \"...\"]\n\
           [--archive FILE] [--out DIR] [--force]\n\
       validate <package-dir> | --all\n\
       generate <package-dir> | --all\n\
       index [--check]\n\
       verify --package <dir> --rattle-dir <dir> [--target NAME]\n       strength <package> --rattle-dir <dir> [--plan FILE] [--out FILE] [--json] [--strict] [--require-counterexample]\n       strength --workspace <dir> --plan <FILE> [--rattle-dir <dir>] [--out FILE] [--json] [--strict] [--require-counterexample]\n       diff <base-strength-report.json> <head-strength-report.json> [--json] [--strict]\n\
       audit <package-dir> [--solver PATH] [--function NAME] [--timeout-ms N] [--out FILE] [--json]\n\
       verify --package <dir> --backend kani\n\
       verify-adaptation <package> | --all\n\
       differential <package> | --all\n\
       check <package> --rattle-dir <dir>\n\
       analyze <crate>@<version> [--archive FILE] [--out FILE] [--json]\n\
       coverage [--registry index.json] [--json]\n\
       import <crate>@<version> [--out DIR] [--platform TARGET] [--proved] [--adapt] [--json]\n\
       import --diagnose-log FILE [--json]\n\
       import-build <out-dir> [--rattle-dir DIR] [--strict] [--json]\n\
       native-tests <package>\n\
       check-contribution <package-dir>... | --all [--diff-base <git-ref>] [--replay-rattle --rattle-dir <dir>] [--replay-kani] [--json]\n\
       build-demo\n\
       check-public <dir>"
}

pub(crate) fn parse_flags(args: &[String]) -> (Vec<String>, HashMap<String, String>, Vec<String>) {
    let mut positional = Vec::new();
    let mut flags = HashMap::new();
    let mut switches = Vec::new();
    let mut i = 0;
    while i < args.len() {
        let arg = &args[i];
        if matches!(
            arg.as_str(),
            "--force"
                | "--all"
                | "--check"
                | "--locked"
                | "--json"
                | "--local"
                | "--replay"
                | "--attested"
                | "--proved"
                | "--build"
                | "--strict"
                | "--fail-on-regression"
                | "--require-counterexample"
                | "--adapt"
                | "--replay-rattle"
                | "--replay-kani"
        ) {
            switches.push(arg.clone());
            i += 1;
        } else if let Some(key) = arg.strip_prefix("--") {
            if i + 1 < args.len() {
                flags.insert(key.to_string(), args[i + 1].clone());
                i += 2;
            } else {
                switches.push(arg.clone());
                i += 1;
            }
        } else {
            positional.push(arg.clone());
            i += 1;
        }
    }
    (positional, flags, switches)
}

fn cmd_validate(args: &[String]) -> Result<(), String> {
    let (positional, _, switches) = parse_flags(args);
    let mut dirs = Vec::new();
    if switches.iter().any(|s| s == "--all") {
        let root = project_root();
        let contract_dirs = fs::read_dir(root.join("contracts")).map_err(|e| e.to_string())?;
        for entry in contract_dirs.flatten() {
            let dir = entry.path();
            if dir.join("contract.json").is_file() {
                dirs.push(dir);
            }
        }
        dirs.sort();
    } else if let Some(first) = positional.first() {
        dirs.push(PathBuf::from(first));
    } else {
        return Err("validate needs a package directory or --all".into());
    }
    let mut failed = false;
    for dir in dirs {
        match verify_contract(&dir) {
            Ok(_) => println!("VALID {}", dir.display()),
            Err(error) => {
                eprintln!("INVALID {}: {error}", dir.display());
                failed = true;
            }
        }
    }
    if failed { Err("validation failed".into()) } else { Ok(()) }
}

fn cmd_generate(args: &[String]) -> Result<(), String> {
    let (positional, _, switches) = parse_flags(args);
    let mut dirs = Vec::new();
    if switches.iter().any(|s| s == "--all") {
        let root = project_root();
        for sub in ["contracts", "dp-demo"] {
            let base = root.join(sub);
            if sub == "contracts" {
                if let Ok(entries) = fs::read_dir(&base) {
                    let mut found: Vec<PathBuf> = entries
                        .flatten()
                        .map(|e| e.path())
                        .filter(|p| p.join("contract.json").is_file() || p.join("source").join("resume.rs").is_file())
                        .collect();
                    found.sort();
                    dirs.extend(found);
                }
            } else if base.is_dir() {
                dirs.push(base);
            }
        }
    } else if let Some(first) = positional.first() {
        dirs.push(PathBuf::from(first));
    } else {
        return Err("generate needs a package directory or --all".into());
    }
    for dir in dirs {
        let written = generate_package(&dir)?;
        let list: Vec<String> = written
            .iter()
            .map(|p| p.display().to_string())
            .collect();
        println!("generated {}", list.join(", "));
    }
    Ok(())
}

fn has_pub_fn(src: &str, symbol: &str) -> bool {
    if let Ok(tokens) = tokenize_rust(src) {
        for i in 0..tokens.len() {
            if tokens[i].text() != "pub" {
                continue;
            }
            let mut j = i + 1;
            while j < tokens.len()
                && ["const", "async", "unsafe", "extern"].contains(&tokens[j].text().as_str())
            {
                j += 1;
            }
            if j + 1 < tokens.len() && tokens[j].text() == "fn" && tokens[j + 1].text() == symbol {
                return true;
            }
        }
        false
    } else {
        src.contains(&format!("pub fn {symbol}"))
    }
}

fn walk_rs(dir: &Path, out: &mut Vec<PathBuf>) -> Result<(), String> {
    for entry in fs::read_dir(dir).map_err(|e| e.to_string())?.flatten() {
        let path = entry.path();
        if path.is_dir() {
            walk_rs(&path, out)?;
        } else if path.extension().and_then(|e| e.to_str()) == Some("rs") {
            out.push(path);
        }
    }
    Ok(())
}

pub(crate) fn http_get(url: &str) -> Result<Vec<u8>, String> {
    let response = ureq::get(url)
        .set("User-Agent", "definitely-proved (contract onboarding)")
        .call()
        .map_err(|e| format!("request {url} failed: {e}"))?;
    let mut buffer = Vec::new();
    response
        .into_reader()
        .read_to_end(&mut buffer)
        .map_err(|e| format!("read {url}: {e}"))?;
    Ok(buffer)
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

fn cmd_add(args: &[String]) -> Result<(), String> {
    let (positional, flags, switches) = parse_flags(args);
    let spec = positional
        .get(1)
        .or_else(|| positional.first())
        .ok_or_else(|| "add crate@version --symbol NAME --ensures \"...\"".to_string())?;
    let (crate_name, version) = spec
        .split_once('@')
        .ok_or_else(|| "expected crate@version".to_string())?;
    let symbol = flags.get("symbol").ok_or_else(|| "--symbol is required".to_string())?;
    let ensures = flags.get("ensures").ok_or_else(|| "--ensures is required: state the property in AnTT".to_string())?;
    let requires = flags.get("requires").cloned().unwrap_or_default();
    let meaning = flags.get("meaning").cloned().unwrap_or_default();
    let root = project_root();
    let out_dir = flags
        .get("out")
        .map(PathBuf::from)
        .unwrap_or_else(|| root.join("contracts"));
    let package_dir_name = if flags.contains_key("out") {
        crate_name.to_string()
    } else {
        format!("{crate_name}-{version}")
    };
    let target_dir = out_dir.join(&package_dir_name);
    let force = switches.iter().any(|s| s == "--force");
    if target_dir.exists() && !force {
        return Err(format!("package already exists: {} (use --force to replace)", target_dir.display()));
    }
    let mut instantiation: HashMap<String, String> = HashMap::new();
    if let Some(value) = flags.get("instantiation") {
        for pair in value.split(',') {
            let (name, ty) = pair
                .split_once('=')
                .ok_or_else(|| format!("bad --instantiation entry: {pair}"))?;
            instantiation.insert(name.trim().to_string(), ty.trim().to_string());
        }
    }
    let staging = std::env::temp_dir().join(format!(
        "dp-add-{}-{}",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0)
    ));
    fs::create_dir_all(&staging).map_err(|e| e.to_string())?;
    let result = (|| -> Result<(), String> {
        let upstream_dir = staging.join("upstream");
        fs::create_dir_all(&upstream_dir).map_err(|e| e.to_string())?;
        let archive_name = format!("{crate_name}-{version}.crate");
        let archive_path = upstream_dir.join(&archive_name);
        let mut expected_checksum: Option<String> = None;
        if let Some(archive_flag) = flags.get("archive") {
            fs::copy(archive_flag, &archive_path).map_err(|e| format!("copy archive: {e}"))?;
        } else {
            let version_url = format!(
                "https://crates.io/api/v1/crates/{crate_name}/{version}"
            );
            let metadata: Value = serde_json::from_slice(&http_get(&version_url)?)
                .map_err(|e| format!("crates.io metadata: {e}"))?;
            let v = metadata.get("version").ok_or_else(|| "crates.io response has no version".to_string())?;
            expected_checksum = v.get("checksum").and_then(|c| c.as_str()).map(|s| s.to_string());
            let download_url = format!("https://static.crates.io/crates/{crate_name}/{crate_name}-{version}.crate");
            let bytes = http_get(&download_url)?;
            let digest = sha256_bytes(&bytes);
            if let Some(expected) = &expected_checksum {
                if &digest != expected {
                    return Err(format!("checksum mismatch: crates.io says {expected}, downloaded {digest}"));
                }
            }
            fs::write(&archive_path, &bytes).map_err(|e| e.to_string())?;
        }
        let crate_digest = sha256_file(&archive_path)?;
        if let Some(expected) = &expected_checksum {
            if &crate_digest != expected {
                return Err("archive checksum mismatch".into());
            }
        }
        let file = fs::File::open(&archive_path).map_err(|e| e.to_string())?;
        let decoder = GzDecoder::new(file);
        let mut archive = tar::Archive::new(decoder);
        archive.unpack(&upstream_dir).map_err(|e| format!("tar extraction failed: {e}"))?;
        let crate_root = fs::read_dir(&upstream_dir)
            .map_err(|e| e.to_string())?
            .flatten()
            .map(|e| e.path())
            .find(|p| p.is_dir())
            .ok_or_else(|| "archive contains no crate directory".to_string())?;
        let manifest_path = crate_root.join("Cargo.toml");
        let manifest_text = read_text(&manifest_path)?;
        let manifest_name = toml_field(&manifest_text, "name").unwrap_or_default();
        let manifest_version = toml_field(&manifest_text, "version").unwrap_or_default();
        let license = toml_field(&manifest_text, "license")
            .ok_or_else(|| "license is missing in Cargo.toml".to_string())?;
        let repository = toml_field(&manifest_text, "repository");
        if manifest_name != crate_name {
            return Err(format!("manifest name mismatch: expected {crate_name}, got {manifest_name}"));
        }
        if manifest_version != version {
            return Err(format!("manifest version mismatch: expected {version}, got {manifest_version}"));
        }
        let mut source_files = Vec::new();
        if crate_root.join("src").is_dir() {
            walk_rs(&crate_root.join("src"), &mut source_files)?;
        }
        if let Ok(entries) = fs::read_dir(&crate_root) {
            for entry in entries.flatten() {
                let path = entry.path();
                if path.is_file()
                    && path.extension().and_then(|e| e.to_str()) == Some("rs")
                    && path.file_name().and_then(|n| n.to_str()) != Some("build.rs")
                {
                    source_files.push(path);
                }
            }
        }
        source_files.sort();
        source_files.dedup();
        let source_path = source_files
            .into_iter()
            .find(|file| {
                let pub_fn = fs::read_to_string(file)
                    .map(|text| has_pub_fn(&text, symbol))
                    .unwrap_or(false);
                let rel = file
                    .strip_prefix(&crate_root)
                    .map(|p| p.to_string_lossy().replace('\\', "/"))
                    .unwrap_or_default();
                pub_fn && is_public_api_source(&crate_root, &rel, symbol)
            })
            .ok_or_else(|| format!("public function {symbol} not found in public API sources"))?;
        let source_text = read_text(&source_path)?;
        let ast = parse_function(&source_text, symbol)
            .map_err(|e| format!("Unsupported function shape for one-command onboarding: {e}. Only the restricted AST subset (public fn, optional generics, if/else if/else, comparisons) is supported."))?;
        let missing: Vec<&String> = ast.generics.iter().filter(|g| !instantiation.contains_key(*g)).collect();
        if !missing.is_empty() {
            return Err(format!("Missing --instantiation for: {}", missing.iter().map(|s| s.as_str()).collect::<Vec<_>>().join(", ")));
        }
        let rel_source = pathdiff(&staging, &source_path);
        let rel_manifest = pathdiff(&staging, &manifest_path);
        let rel_in_crate = pathdiff(&crate_root, &source_path);
        let mut files = serde_json::Map::new();
        files.insert("Cargo.toml".into(), Value::String(sha256_bytes(&fs::read(&manifest_path).unwrap())));
        files.insert(rel_in_crate.clone(), Value::String(sha256_bytes(source_text.as_bytes())));
        for entry in fs::read_dir(&crate_root).map_err(|e| e.to_string())?.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            if name.starts_with("LICENSE") && entry.path().is_file() {
                files.insert(name.clone(), Value::String(sha256_file(&entry.path())?));
            }
        }
        let inst_value: serde_json::Map<String, Value> = instantiation
            .iter()
            .map(|(k, v)| (k.clone(), Value::String(v.clone())))
            .collect();
        let mut rules = vec![
            Value::String("The function body is parsed by the restricted AST parser and rendered to Rattle; arithmetic, comparison and boolean expressions preserve AST structure.".into()),
            Value::String(if ast.ignored_debug_assert {
                "debug_assert statements were dropped as debug-only preconditions.".into()
            } else {
                "No debug_assert statements were present.".into()
            }),
        ];
        if !instantiation.is_empty() {
            rules.push(Value::String("Generic parameters are specialized according to scope.instantiation.".into()));
        }
        if source_text.contains(".is_multiple_of(") {
            rules.push(Value::String("Method call `x.is_multiple_of(y)` is normalized to `x % y == 0`.".into()));
        }
        let contract = json!({
            "schema":"definitely-proved.contract.v1",
            "adapter":"ast",
            "crate":crate_name,
            "version":version,
            "license":license,
            "license_note":"License declared in Cargo.toml and/or crates.io metadata; check whether the crate archive ships license files.",
            "repository":repository,
            "crate_sha256":crate_digest,
            "archive":format!("upstream/{archive_name}"),
            "manifest":rel_manifest,
            "source":rel_source,
            "source_sha256":sha256_bytes(source_text.as_bytes()),
            "files":files,
            "symbol":symbol,
            "scope":{
                "kind":"function","symbol":symbol,"instantiation":inst_value,"whole_crate":false,
                "note":format!("Checked: {symbol} instantiated at {}. Other instantiations are not verified.",
                    if instantiation.is_empty() { "concrete parameter types".to_string() }
                    else { instantiation.iter().map(|(k,v)| format!("{k}={v}")).collect::<Vec<_>>().join(", ") })
            },
            "contract":{"requires":requires,"ensures":ensures,"meaning":meaning},
            "adaptation":{"kind":"source-port","rules":rules}
        });
        validate_contract(&contract)?;
        let rt = compile_function(&ast, &contract)?;
        write_text(&staging.join("contract.json"), &(serde_json::to_string_pretty(&contract).unwrap() + "\n"))?;
        write_text(&staging.join("src").join("lib.rt"), &rt)?;
        write_text(&staging.join("proofs").join("Lib.antt"), "pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic\n")?;
        let target_name: String = crate_name
            .chars()
            .map(|c| if c.is_ascii_alphanumeric() || c == '_' { c } else { '_' })
            .collect();
        write_text(
            &staging.join("BUILD.bazel"),
            &format!("load(\"//bazel:rules.bzl\", \"rattle_library\")\n\nrattle_library(\n    name = \"{target_name}\",\n    deps = [\"//library/std\"],\n)\n"),
        )?;
        if let Some(specs) = flags.get("specs") {
            fs::create_dir_all(staging.join("specs")).map_err(|e| e.to_string())?;
            fs::copy(specs, staging.join("specs").join("Lib.antt")).map_err(|e| e.to_string())?;
        } else if ensures.contains("specs.") || requires.contains("specs.") {
            return Err("Contract mentions specs.*; pass --specs path/to/Lib.antt".into());
        }
        write_text(
            &staging.join("README.md"),
            &format!(
                "# {crate_name} {version} · external contract\n\n- Symbol: `{symbol}`\n- License: {license}\n- Contract: `{}`\n- Upstream source: `{rel_source}`\n\n## Checks\n\n```sh\ndp generate contracts/{crate_name}\ndp validate contracts/{crate_name}\ndp verify --package contracts/{crate_name} --rattle-dir /path/to/rattle\n```\n",
                if requires.is_empty() { ensures.clone() } else { format!("{requires} ; {ensures}") }
            ),
        )?;
        if target_dir.exists() {
            fs::remove_dir_all(&target_dir).map_err(|e| e.to_string())?;
        }
        copy_tree(&staging, &target_dir)?;
        generate_package(&target_dir)?;
        println!("created contracts/{package_dir_name}: {symbol}@{version}, license {license}");
        Ok(())
    })();
    let _ = fs::remove_dir_all(&staging);
    result
}

fn cmd_build_demo() -> Result<(), String> {
    let root = project_root();
    let dir = root.join("resume-demo");
    let page = read_text(&dir.join("page.html"))?;
    let model = read_text(&dir.join("model.js"))?;
    let source = read_text(&dir.join("examples").join("resume.rs"))?;
    let verify = read_text(&root.join("contracts").join("resume").join("out").join("rattle.json"))?;
    let input = json!({"source":source,"limits":[5,1000]}).to_string();
    let html = page
        .replacen("/*CORE*/", &model, 1)
        .replacen("/*INPUT*/", &input, 1)
        .replacen("/*VERIFY*/", verify.trim(), 1);
    write_text(&dir.join("resume.html"), &html)?;
    println!("wrote resume-demo/resume.html ({} bytes)", html.len());
    Ok(())
}

fn collect_text_files(dir: &Path, out: &mut Vec<PathBuf>) {
    let Ok(entries) = fs::read_dir(dir) else { return };
    for entry in entries.flatten() {
        let path = entry.path();
        let name = entry.file_name().to_string_lossy().to_string();
        if path.is_dir() {
            if [".git", "node_modules", "target", "upstream"].contains(&name.as_str()) {
                continue;
            }
            collect_text_files(&path, out);
            continue;
        }
        let ext = path.extension().and_then(|e| e.to_str()).unwrap_or("");
        let binary = ["png", "jpg", "jpeg", "pdf", "crate", "zip", "woff", "woff2", "ico"];
        if binary.contains(&ext) {
            continue;
        }
        let text_ext = ["md", "js", "json", "sh", "html", "rt", "antt", "rs", "bazel", "yml", "yaml", "txt", "toml"];
        let special = ["LICENSE", "NOTICE", ".gitignore", ".gitattributes", "Cargo.lock"];
        if text_ext.contains(&ext) || special.contains(&name.as_str()) {
            out.push(path);
        }
    }
}

fn cmd_check_public(dir: &str) -> Result<(), String> {
    let base = Path::new(dir);
    if !base.is_dir() {
        return Err(format!("not a directory: {dir}"));
    }
    let home: String = ['/', 'h', 'o', 'm', 'e', '/'].iter().collect();
    let mnt: String = ['/', 'm', 'n', 't', '/'].iter().collect();
    let win_tail: String = [':', '\\', 'U', 's', 'e', 'r', 's', '\\'].iter().collect();
    let email: String = ['n', 'd', 'o', 'k', 'u', 't', 'o', 'v', 'i', 'c', 'h', '@'].iter().collect();
    let gmail: String = ['@', 'g', 'm', 'a', 'i', 'l', '.', 'c', 'o', 'm'].iter().collect();
    let mut files = Vec::new();
    collect_text_files(base, &mut files);
    let mut problems = Vec::new();
    for file in files {
        let localized = file
            .file_name()
            .and_then(|name| name.to_str())
            .map(|name| name.ends_with(".ru.html"))
            .unwrap_or(false);
        let Ok(text) = fs::read_to_string(&file) else { continue };
        for (index, line) in text.lines().enumerate() {
            let mut issue = None;
            if let Some(pos) = line.find(&home) {
                let rest = &line[pos + home.len()..];
                if !rest.is_empty() && !rest.starts_with('/') && !rest.starts_with(' ') && !rest.starts_with('\\') {
                    issue = Some("absolute /home path");
                }
            }
            if issue.is_none() {
                if let Some(pos) = line.find(&win_tail) {
                    if pos > 0 && line.as_bytes()[pos - 1].is_ascii_alphabetic() {
                        issue = Some("Windows user path");
                    }
                }
            }
            if issue.is_none() {
                if let Some(pos) = line.find(&mnt) {
                    let rest = &line[pos + mnt.len()..];
                    if rest.len() >= 2
                        && rest.as_bytes()[0].is_ascii_lowercase()
                        && rest.as_bytes()[1] == b'/'
                    {
                        issue = Some("WSL mount path");
                    }
                }
            }
            if issue.is_none() && (line.contains(&email) || line.contains(&gmail)) {
                issue = Some("personal email");
            }
            if issue.is_none()
                && !localized
                && line.chars().any(|c| ('\u{0400}'..='\u{04FF}').contains(&c))
            {
                issue = Some("Cyrillic text");
            }
            if let Some(label) = issue {
                let rel = file.strip_prefix(base).unwrap_or(&file);
                problems.push(format!("{}:{}: {label}", rel.display(), index + 1));
            }
        }
    }
    if !problems.is_empty() {
        for problem in problems.iter().take(80) {
            eprintln!("  {problem}");
        }
        return Err(format!("Public tree check FAILED ({} problems)", problems.len()));
    }
    println!("PUBLIC_TREE_OK");
    Ok(())
}

fn pathdiff(base: &Path, path: &Path) -> String {
    path.strip_prefix(base)
        .unwrap_or(path)
        .to_string_lossy()
        .replace('\\', "/")
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.is_empty() || args[0] == "--help" || args[0] == "-h" {
        println!("{}", usage());
        return;
    }
    let command = args[0].as_str();
    let rest = &args[1..];
    let result = match command {
        "new" => toolchain::cmd_new(rest),
        "analyze" => analyze::cmd_analyze(rest),
        "coverage" => coverage::cmd_coverage(rest),
        "import" => import::cmd_import(rest),
        "import-build" => import::cmd_import_build(rest),
        "doctor" => toolchain::cmd_doctor(rest),
        "toolchain" => match rest.first().map(|s| s.as_str()) {
            Some("install") => toolchain::cmd_toolchain_install(&rest[1..]),
            _ => Err("usage: dp toolchain install [--dest DIR]".into()),
        },
        "install" => toolchain::cmd_install(rest),
        "prove" => toolchain::cmd_prove(rest),
        "build" => toolchain::cmd_build(rest),
        "run" => toolchain::cmd_run(rest),
        "contract" => match rest.first().map(|s| s.as_str()) {
            Some("add") => cmd_add(rest),
            _ => Err("usage: dp contract add crate@version --symbol NAME --ensures \"...\"".into()),
        },
        "validate" => cmd_validate(rest),
        "check-contribution" => contribution::cmd_check_contribution(rest),
        "generate" => cmd_generate(rest),
        "index" => {
            let (_, _, switches) = parse_flags(rest);
            build_index(switches.iter().any(|s| s == "--check"))
        }
        "strength" => strength::cmd_strength(rest),
        "diff" => diff::cmd_diff(rest),
        "audit" => audit::cmd_audit(rest),
        "verify" => {
            let (_, flags, _) = parse_flags(rest);
            let package = flags.get("package").ok_or_else(|| "--package is required".to_string());
            if flags.get("backend").map(|s| s.as_str()) == Some("kani") {
                match package {
                    Ok(package) => kani::verify_package(package),
                    Err(e) => Err(e),
                }
            } else {
                let rattle = flags.get("rattle-dir").ok_or_else(|| "--rattle-dir is required".to_string());
                match (package, rattle) {
                    (Ok(package), Ok(rattle)) => {
                        verify_package(package, Path::new(rattle), flags.get("target").map(|s| s.as_str()))
                    }
                    (Err(e), _) | (_, Err(e)) => Err(e),
                }
            }
        }
        "check" => {
            let (positional, flags, switches) = parse_flags(rest);
            if switches.iter().any(|s| s == "--locked") {
                consumer::check_locked(&flags, &switches)
            } else {
            let rattle = flags.get("rattle-dir").ok_or_else(|| "--rattle-dir is required".to_string());
            match rattle {
                Ok(rattle_dir) => {
                    let root = project_root();
                    let rattle_path = Path::new(rattle_dir);
                    match positional.first().map(|s| s.as_str()).unwrap_or("all") {
                        "all" => checks::check_all(&root, rattle_path),
                        "clamp" => checks::check_clamp(&root, rattle_path),
                        "resume" => checks::check_resume(&root, rattle_path),
                        "dp-demo" => checks::check_dp_demo(&root, rattle_path),
                        "integer-sqrt" => checks::check_integer_sqrt(&root, rattle_path),
                        "checked-int-cast" => checks::check_checked_int_cast(&root, rattle_path),
                        "checked-ops" => checks::check_checked_ops(&root, rattle_path),
                        "rest-demo" => checks::check_rest_demo(&root, rattle_path),
                        "use-arithmetic-port" => checks::check_use_arithmetic_port(&root, rattle_path),
                        "rounded-div" => checks::check_rounded_div(&root, rattle_path),
                        other => checks::check_ast_contract(&root, other, rattle_path),
                    }
                }
                Err(e) => Err(e),
            }
            }
        }
        "native-tests" => {
            let (positional, _, _) = parse_flags(rest);
            match positional.first() {
                Some(package) => native::test_native(package),
                None => Err("native-tests needs a package name or directory".into()),
            }
        }
        "verify-adaptation" => {
            let (positional, _, switches) = parse_flags(rest);
            if switches.iter().any(|s| s == "--all") {
                adaptation::verify_all()
            } else {
                match positional.first() {
                    Some(package) => adaptation::verify_adaptation(package),
                    None => Err("verify-adaptation needs a package name or --all".into()),
                }
            }
        }
        "differential" => {
            let (positional, _, switches) = parse_flags(rest);
            if switches.iter().any(|s| s == "--all") {
                differential::run_all()
            } else {
                match positional.first() {
                    Some(package) => differential::run_differential(package),
                    None => Err("differential needs a package name or --all".into()),
                }
            }
        }
        "build-demo" => cmd_build_demo(),
        "check-public" => {
            let (positional, _, _) = parse_flags(rest);
            match positional.first() {
                Some(dir) => cmd_check_public(dir),
                None => Err("check-public needs a directory".into()),
            }
        }
        "add" => {
            let (_, flags, _) = parse_flags(rest);
            if flags.contains_key("symbol")
                || flags.contains_key("ensures")
                || flags.contains_key("archive")
                || flags.contains_key("instantiation")
            {
                cmd_add(&args)
            } else {
                toolchain::cmd_add_dependency(rest)
            }
        }
        other => Err(format!("unknown command {other}\n{}", usage())),
    };
    if let Err(error) = result {
        eprintln!("dp: {error}");
        std::process::exit(1);
    }
}

#[cfg(test)]
mod tests {
    use super::parse_flags;

    fn args(items: &[&str]) -> Vec<String> {
        items.iter().map(|item| item.to_string()).collect()
    }

    #[test]
    fn import_switches_do_not_consume_each_other() {
        for switches in [
            vec!["--proved", "--build", "--json"],
            vec!["--json", "--proved", "--build"],
            vec!["--build", "--json", "--proved"],
            vec!["--strict", "--proved", "--build", "--adapt", "--json"],
        ] {
            let mut argv = vec!["hex@0.4.3", "--out", "dir"];
            argv.extend(switches.iter().copied());
            let (positional, flags, parsed_switches) = parse_flags(&args(&argv));
            assert_eq!(positional, vec!["hex@0.4.3"]);
            assert_eq!(flags.get("out").map(String::as_str), Some("dir"));
            for flag in switches {
                assert!(
                    parsed_switches.iter().any(|item| item == flag),
                    "missing switch {flag} in {parsed_switches:?}"
                );
            }
            assert!(!parsed_switches.iter().any(|item| item == "hex@0.4.3"));
        }
    }
}
