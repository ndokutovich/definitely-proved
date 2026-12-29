use serde_json::Value;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

fn binary() -> &'static str {
    env!("CARGO_BIN_EXE_dp")
}

fn repo_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .unwrap()
        .parent()
        .unwrap()
        .to_path_buf()
}

fn run(args: &[&str]) -> (bool, String, String) {
    let output = Command::new(binary())
        .args(args)
        .current_dir(repo_root())
        .output()
        .expect("run dp");
    (
        output.status.success(),
        String::from_utf8_lossy(&output.stdout).to_string(),
        String::from_utf8_lossy(&output.stderr).to_string(),
    )
}

fn temp_dir(prefix: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!(
        "{prefix}-{}-{}",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_nanos()
    ));
    fs::create_dir_all(&dir).unwrap();
    dir
}

fn copy_dir(src: &Path, dst: &Path) {
    fs::create_dir_all(dst).unwrap();
    for entry in fs::read_dir(src).unwrap() {
        let entry = entry.unwrap();
        let from = entry.path();
        let to = dst.join(entry.file_name());
        if from.is_dir() {
            copy_dir(&from, &to);
        } else {
            fs::copy(&from, &to).unwrap();
        }
    }
}

#[test]
fn validate_and_index_are_clean() {
    let (ok, stdout, stderr) = run(&["validate", "--all"]);
    assert!(ok, "validate failed: {stderr}");
    assert!(stdout.contains("VALID"));
    let (ok, stdout, stderr) = run(&["index", "--check"]);
    assert!(ok, "index --check failed: {stderr}");
    assert!(stdout.contains("INDEX_OK"));
}

#[test]
fn generate_all_keeps_sources_in_sync() {
    let (ok, _, stderr) = run(&["generate", "--all"]);
    assert!(ok, "generate failed: {stderr}");
    let root = repo_root();
    for package in [
        "contracts/clamp",
        "contracts/integer-sqrt",
        "contracts/checked-int-cast",
        "contracts/partial-min-max",
        "contracts/checked-ops",
        "contracts/use-arithmetic",
        "contracts/rounded-div",
        "contracts/rounded-div-0.1.5",
    ] {
        let src = fs::read_to_string(root.join(package).join("src").join("lib.rt")).unwrap();
        let rt = fs::read_to_string(root.join(package).join("out").join(format!(
            "{}.rt",
            package.split('/').nth(1).unwrap()
        )))
        .unwrap();
        assert_eq!(src, rt, "{package} generated source mismatch");
    }
}

#[test]
fn generic_ast_audit_generates_mutants() {
    let (ok, _, stderr) = run(&["generate", "contracts/partial-min-max"]);
    assert!(ok, "generate generic ast failed: {stderr}");
    let report_path = repo_root()
        .join("contracts")
        .join("partial-min-max")
        .join("out")
        .join("partial-min-max.proofslop.json");
    let report: Value = serde_json::from_str(&fs::read_to_string(report_path).unwrap()).unwrap();
    assert_eq!(report["policy"], Value::String("ast".into()));
    assert!(report["failure"].is_null());
    let rows = report["rows"].as_array().unwrap();
    assert!(rows.len() >= 10);
    assert!(rows.iter().any(|row| row["status"] == "killed"));
    assert!(rows.iter().any(|row| row["id"] == "root-op-le" && row["status"] == "equivalent"));
}

#[test]
fn add_contract_offline_generates_generic_ast_report() {
    let tmp = temp_dir("dp-add-ast");
    let out = tmp.join("contracts");
    let root = repo_root();
    let package = root.join("contracts").join("partial-min-max");
    let (ok, _, stderr) = run(&[
        "contract",
        "add",
        "partial-min-max@0.4.0",
        "--symbol",
        "min",
        "--instantiation",
        "T=u32",
        "--ensures",
        "result ≡ specs.min a b",
        "--specs",
        package.join("specs").join("Lib.antt").to_str().unwrap(),
        "--archive",
        package
            .join("upstream")
            .join("partial-min-max-0.4.0.crate")
            .to_str()
            .unwrap(),
        "--out",
        out.to_str().unwrap(),
    ]);
    assert!(ok, "add generic ast failed: {stderr}");
    let generated = out.join("partial-min-max");
    assert!(generated.join("out").join("partial-min-max.proofslop.json").is_file());
    let report: Value = serde_json::from_str(
        &fs::read_to_string(generated.join("out").join("partial-min-max.proofslop.json")).unwrap(),
    )
    .unwrap();
    assert!(report["rows"].as_array().unwrap().len() >= 10);
    let expected = fs::read_to_string(package.join("src").join("lib.rt")).unwrap();
    let actual = fs::read_to_string(generated.join("src").join("lib.rt")).unwrap();
    assert_eq!(expected, actual);
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn checked_ops_bounded_audit_has_thirty_killed_mutants() {
    let (ok, _, stderr) = run(&["generate", "contracts/checked-ops"]);
    assert!(ok, "generate checked-ops failed: {stderr}");
    let path = repo_root()
        .join("contracts")
        .join("checked-ops")
        .join("out")
        .join("checked-ops.proofslop.json");
    let report: Value = serde_json::from_str(&fs::read_to_string(path).unwrap()).unwrap();
    assert_eq!(report["cases"], 400);
    assert!(report["failure"].is_null());
    let rows = report["rows"].as_array().unwrap();
    assert_eq!(rows.len(), 30);
    assert!(rows.iter().all(|row| row["status"] == "killed"));
}

#[test]
fn extended_adaptation_differential_and_use_arithmetic_are_clean() {
    let (ok, _, stderr) = run(&["generate", "contracts/use-arithmetic"]);
    assert!(ok, "generate use-arithmetic failed: {stderr}");
    let report_path = repo_root()
        .join("contracts")
        .join("use-arithmetic")
        .join("out")
        .join("use-arithmetic.proofslop.json");
    let report: Value = serde_json::from_str(&fs::read_to_string(report_path).unwrap()).unwrap();
    let rows = report["rows"].as_array().unwrap();
    assert_eq!(rows.len(), 22);
    assert_eq!(rows.iter().filter(|r| r["status"] == "killed").count(), 21);
    assert_eq!(rows.iter().filter(|r| r["status"] == "equivalent").count(), 1);
    let (ok, stdout, stderr) = run(&["verify-adaptation", "--all"]);
    assert!(ok, "verify-adaptation failed: {stderr}");
    assert!(stdout.contains("contracts/use-arithmetic ast syntactic_match=true"));
    assert!(stdout.contains("contracts/integer-sqrt integer-sqrt"));
    let (ok, stdout, stderr) = run(&["differential", "--all"]);
    assert!(ok, "differential failed: {stderr}");
    assert!(stdout.contains("contracts/use-arithmetic passed"));
}

#[test]
fn rounded_div_bounded_audit_has_six_killed_mutants() {
    let (ok, _, stderr) = run(&["generate", "contracts/rounded-div"]);
    assert!(ok, "generate rounded-div failed: {stderr}");
    let path = repo_root()
        .join("contracts")
        .join("rounded-div")
        .join("out")
        .join("rounded-div.proofslop.json");
    let report: Value = serde_json::from_str(&fs::read_to_string(path).unwrap()).unwrap();
    assert_eq!(report["cases"], 378);
    assert!(report["failure"].is_null());
    let rows = report["rows"].as_array().unwrap();
    assert_eq!(rows.len(), 6);
    assert!(rows.iter().all(|row| row["status"] == "killed"));
}

#[test]
fn changed_source_marks_report_stale() {
    let tmp = temp_dir("dp-stale");
    let pkg = tmp.join("clamp");
    copy_dir(&repo_root().join("contracts").join("clamp"), &pkg);
    let source = pkg.join("upstream").join("clamp-0.1.0").join("src").join("lib.rs");
    let mut text = fs::read_to_string(&source).unwrap();
    text.push_str("\n// changed\n");
    fs::write(&source, text).unwrap();
    let output = Command::new(binary())
        .args(["generate", pkg.to_str().unwrap()])
        .output()
        .unwrap();
    assert!(!output.status.success());
    let report: Value = serde_json::from_str(
        &fs::read_to_string(pkg.join("out").join("clamp.proofslop.json")).unwrap(),
    )
    .unwrap();
    assert_eq!(report["stale"], Value::Bool(true));
    assert!(report["stale_reason"].as_str().unwrap().contains("differs from pinned"));
    for name in ["rattle.json", "verify.json", "adaptation.json", "native-tests.json"] {
        let path = pkg.join("out").join(name);
        if path.is_file() {
            let other: Value =
                serde_json::from_str(&fs::read_to_string(path).unwrap()).unwrap();
            assert_eq!(other["stale"], Value::Bool(true), "{name} was not marked stale");
        }
    }
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn add_contract_offline_generates_clamp() {
    let tmp = temp_dir("dp-add");
    let out = tmp.join("contracts");
    let root = repo_root();
    let (ok, stdout, stderr) = run(&[
        "add",
        "clamp@0.1.0",
        "--symbol",
        "clamp",
        "--requires",
        "low ≤ high",
        "--ensures",
        "result ≡ specs.clamp low value high",
        "--instantiation",
        "T=u32",
        "--specs",
        root.join("contracts/clamp/specs/Lib.antt").to_str().unwrap(),
        "--archive",
        root.join("contracts/clamp/upstream/clamp-0.1.0.crate").to_str().unwrap(),
        "--out",
        out.to_str().unwrap(),
    ]);
    assert!(ok, "add failed: {stderr}");
    assert!(stdout.contains("created contracts/clamp"));
    let package = out.join("clamp");
    let (ok, _, stderr) = run(&["validate", package.to_str().unwrap()]);
    assert!(ok, "validate generated: {stderr}");
    let (ok, _, stderr) = run(&["generate", package.to_str().unwrap()]);
    assert!(ok, "generate generated: {stderr}");
    let expected = fs::read_to_string(root.join("contracts/clamp/src/lib.rt")).unwrap();
    let actual = fs::read_to_string(package.join("src/lib.rt")).unwrap();
    assert_eq!(expected, actual);

    let again = Command::new(binary())
        .args([
            "add",
            "clamp@0.1.0",
            "--symbol",
            "clamp",
            "--ensures",
            "result ≡ value",
            "--archive",
            root.join("contracts/clamp/upstream/clamp-0.1.0.crate").to_str().unwrap(),
            "--out",
            out.to_str().unwrap(),
        ])
        .output()
        .unwrap();
    assert!(!again.status.success(), "existing package must need --force");

    let unsupported = Command::new(binary())
        .args([
            "add",
            "integer-sqrt@0.1.5",
            "--symbol",
            "does_not_exist",
            "--ensures",
            "true",
            "--archive",
            root.join("contracts/integer-sqrt/upstream/integer-sqrt-0.1.5.crate").to_str().unwrap(),
            "--out",
            out.to_str().unwrap(),
        ])
        .output()
        .unwrap();
    assert!(!unsupported.status.success());
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn check_public_detects_cyrillic_and_clean_tree_passes() {
    let tmp = temp_dir("dp-public");
    fs::write(tmp.join("clean.md"), "English only text\n").unwrap();
    let (ok, stdout, _) = run(&["check-public", tmp.to_str().unwrap()]);
    assert!(ok);
    assert!(stdout.contains("PUBLIC_TREE_OK"));
    let cyr = String::from_utf8(vec![0xD0, 0x90]).unwrap();
    fs::write(tmp.join("bad.md"), format!("text {cyr}\n")).unwrap();
    let (ok, _, stderr) = run(&["check-public", tmp.to_str().unwrap()]);
    assert!(!ok);
    assert!(stderr.contains("Cyrillic"));
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn check_public_allows_cyrillic_in_ru_localized_pages() {
    let tmp = temp_dir("dp-public-ru");
    let cyr = String::from_utf8(vec![0xD0, 0x90]).unwrap();
    fs::write(
        tmp.join("index.ru.html"),
        format!("<html lang=\"ru\"><body>{cyr}</body></html>\n"),
    )
    .unwrap();
    let (ok, stdout, stderr) = run(&["check-public", tmp.to_str().unwrap()]);
    assert!(ok, "localized page failed: {stderr}");
    assert!(stdout.contains("PUBLIC_TREE_OK"));
    fs::write(tmp.join("not-localized.html"), format!("{cyr}\n")).unwrap();
    let (ok, _, stderr) = run(&["check-public", tmp.to_str().unwrap()]);
    assert!(!ok);
    assert!(stderr.contains("Cyrillic"));
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn check_contribution_reports_json_for_known_packages() {
    let (ok, stdout, stderr) =
        run(&["check-contribution", "contracts/hex-0.4.3", "rattle-libs/rattle-ledger", "--json"]);
    assert!(ok, "check-contribution failed: {stderr}");
    let report: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(report["schema"], "definitely-proved.contribution-check.v1");
    assert_eq!(report["summary"]["accepted"], 2);
    assert_eq!(report["summary"]["rejected"], 0);
    assert_eq!(report["packages"][0]["kind"], "kani-contract");
    assert_eq!(report["packages"][1]["kind"], "rattle-native");
    assert_eq!(report["human_review"]["required"], true);
}

#[test]
fn check_contribution_diff_base_rejects_weakened_kani_harness() {
    let tmp = temp_dir("dp-contrib-diff");
    let root = repo_root();
    copy_dir(&root.join("contracts").join("hex-0.4.3"), &tmp.join("contracts").join("hex-0.4.3"));
    fs::copy(root.join("index.json"), tmp.join("index.json")).unwrap();
    fs::write(tmp.join("Cargo.toml"), "[workspace]\nresolver = \"2\"\nmembers = []\n").unwrap();
    for args in [
        vec!["init", "-q"],
        vec!["config", "user.email", "dp-test@example.com"],
        vec!["config", "user.name", "dp test"],
        vec!["add", "contracts", "index.json", "Cargo.toml"],
        vec!["commit", "-q", "-m", "baseline"],
    ] {
        let status = Command::new("git")
            .args(&args)
            .current_dir(&tmp)
            .status()
            .expect("run git");
        assert!(status.success(), "git {args:?} failed");
    }
    let harness = tmp.join("contracts/hex-0.4.3/kani/src/lib.rs");
    let mut source = fs::read_to_string(&harness).unwrap();
    source.push_str("\n#[cfg(kani)]\nfn weakened_assume() { kani::assume(true); }\n");
    fs::write(&harness, source).unwrap();

    let output = Command::new(binary())
        .args([
            "check-contribution",
            "contracts/hex-0.4.3",
            "--diff-base",
            "HEAD",
            "--json",
        ])
        .current_dir(&tmp)
        .output()
        .expect("run dp in temp repo");
    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();
    assert!(!output.status.success(), "weakened harness should be rejected: {stdout}");
    let report: Value = serde_json::from_str(&stdout).unwrap();
    let checks = report["packages"][0]["checks"].as_array().unwrap();
    let semantic = checks
        .iter()
        .find(|check| check["id"] == "semantic")
        .expect("semantic check present");
    assert_eq!(semantic["status"], "fail", "{stderr}");
    assert!(
        semantic["detail"].as_str().unwrap_or("").contains("kani::assume"),
        "semantic detail was {}",
        semantic["detail"]
    );
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn check_locked_reports_proved_and_stale() {
    let tmp = temp_dir("dp-consumer");
    let lock = tmp.join("Cargo.lock");
    fs::write(
        &lock,
        r#"version = 4

[[package]]
name = "rounded-div"
version = "0.1.4"
source = "registry+https://github.com/rust-lang/crates.io-index"
checksum = "11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3"
"#,
    )
    .unwrap();
    let index = repo_root().join("index.json");
    let args = [
        "check",
        "--locked",
        "--lockfile",
        lock.to_str().unwrap(),
        "--registry",
        index.to_str().unwrap(),
        "--json",
    ];
    let (ok, stdout, stderr) = run(&args);
    assert!(!ok, "known failure must block: {stderr}");
    let report: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(report["schema"], "definitely-proved.consumer-report.v1");
    let items = report["items"].as_array().unwrap();
    let proved = items
        .iter()
        .find(|item| {
            item["package"] == "rounded-div"
                && item["property"].as_str().unwrap_or("").contains("unsigned integer division")
        })
        .unwrap();
    assert_eq!(proved["status"], "proved");
    assert_eq!(proved["method"], "rattle");
    let failed = items
        .iter()
        .find(|item| item["property"].as_str().unwrap_or("").contains("unrestricted nearest rounding"))
        .unwrap();
    assert_eq!(failed["status"], "failed");
    assert_eq!(failed["method"], "witness");
    assert_eq!(failed["witness"]["inputs"][0], 2147483648u64);
    assert_eq!(failed["witness"]["expected"], 1);
    assert_eq!(failed["witness"]["actual"], 0);

    fs::write(
        &lock,
        r#"version = 4

[[package]]
name = "rounded-div"
version = "0.1.3"
source = "registry+https://github.com/rust-lang/crates.io-index"
checksum = "1111111111111111111111111111111111111111111111111111111111111111"
"#,
    )
    .unwrap();
    let (ok, stdout, _stderr) = run(&args);
    assert!(ok, "stale dependency is non-blocking by default");
    let report: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(report["items"][0]["status"], "stale");
    assert_eq!(report["policy"]["fail_on"], serde_json::json!(["failed", "build_error", "tool_error"]));

    let mut strict = args.to_vec();
    strict.push("--strict");
    let (ok, stdout, stderr) = run(&strict);
    assert!(!ok, "stale dependency must fail with --strict");
    let report: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(report["items"][0]["status"], "stale");
    assert!(stderr.contains("blocking properties (stale)"));

    let mut explicit = args.to_vec();
    explicit.extend(["--fail-on", "stale,tool-error"]);
    let (ok, stdout, stderr) = run(&explicit);
    assert!(!ok, "stale dependency must fail when named in --fail-on");
    let report: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(report["policy"]["fail_on"], serde_json::json!(["stale", "tool_error"]));
    assert!(stderr.contains("blocking properties (stale)"));
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn check_locked_fail_on_regression_compares_passing_baseline() {
    let tmp = temp_dir("dp-consumer-regression");
    let lock = tmp.join("Cargo.lock");
    fs::write(
        &lock,
        r#"version = 4

[[package]]
name = "rounded-div"
version = "0.1.4"
source = "registry+https://github.com/rust-lang/crates.io-index"
checksum = "11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3"
"#,
    )
    .unwrap();
    let index = repo_root().join("index.json");
    let args = [
        "check",
        "--locked",
        "--lockfile",
        lock.to_str().unwrap(),
        "--registry",
        index.to_str().unwrap(),
        "--json",
    ];
    let (_ok, stdout, _stderr) = run(&args);
    let baseline_report: Value = serde_json::from_str(&stdout).unwrap();
    let passing: Vec<Value> = baseline_report["items"]
        .as_array()
        .unwrap()
        .iter()
        .filter(|item| matches!(item["status"].as_str(), Some("proved" | "model_checked" | "tested")))
        .cloned()
        .collect();
    assert!(!passing.is_empty(), "baseline needs a passing property");
    let baseline = tmp.join("baseline.json");
    fs::write(
        &baseline,
        serde_json::to_string_pretty(&serde_json::json!({
            "schema": "definitely-proved.consumer-report.v1",
            "items": passing
        }))
        .unwrap(),
    )
    .unwrap();

    fs::write(
        &lock,
        r#"version = 4

[[package]]
name = "rounded-div"
version = "0.1.3"
source = "registry+https://github.com/rust-lang/crates.io-index"
checksum = "1111111111111111111111111111111111111111111111111111111111111111"
"#,
    )
    .unwrap();
    let mut regression_args = args.to_vec();
    regression_args.extend(["--fail-on-regression", "--baseline", baseline.to_str().unwrap()]);
    let (ok, stdout, stderr) = run(&regression_args);
    assert!(!ok, "lost passing property must be a regression: {stderr}");
    let report: Value = serde_json::from_str(&stdout).unwrap();
    assert!(
        !report["regressions"].as_array().unwrap().is_empty(),
        "regression report was {report}"
    );
    assert!(stderr.contains("regression(s) against baseline"));
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn check_locked_regression_isolates_multiple_versions_of_same_crate() {
    let tmp = temp_dir("dp-consumer-multi-version");
    let lock = tmp.join("Cargo.lock");
    fs::write(
        &lock,
        r#"version = 4

[[package]]
name = "demo-crate"
version = "1.1.0"
source = "registry+https://github.com/rust-lang/crates.io-index"
checksum = "1111111111111111111111111111111111111111111111111111111111111111"

[[package]]
name = "demo-crate"
version = "2.0.0"
source = "registry+https://github.com/rust-lang/crates.io-index"
checksum = "2222222222222222222222222222222222222222222222222222222222222222"
"#,
    )
    .unwrap();
    let index = tmp.join("index.json");
    fs::write(
        &index,
        serde_json::to_string_pretty(&serde_json::json!({
            "schema": "definitely-proved.index.v1",
            "contracts": [{
                "crate": "demo-crate",
                "version": "2.0.0",
                "pin": {"crate_sha256": "2222222222222222222222222222222222222222222222222222222222222222"},
                "contract": {"meaning": "P"},
                "scope": {"note": "test scope"},
                "evidence": {"rattle": {"original_status": "accepted"}}
            }]
        }))
        .unwrap(),
    )
    .unwrap();
    let baseline = tmp.join("baseline.json");
    fs::write(
        &baseline,
        serde_json::to_string_pretty(&serde_json::json!({
            "schema": "definitely-proved.consumer-report.v1",
            "items": [{
                "package": "demo-crate",
                "version": "1.0.0",
                "property": "P",
                "status": "proved",
                "method": "rattle"
            }, {
                "package": "demo-crate",
                "version": "2.0.0",
                "property": "P",
                "status": "proved",
                "method": "rattle"
            }]
        }))
        .unwrap(),
    )
    .unwrap();
    let output = Command::new(binary())
        .args([
            "check",
            "--locked",
            "--lockfile",
            lock.to_str().unwrap(),
            "--registry",
            index.to_str().unwrap(),
            "--fail-on-regression",
            "--baseline",
            baseline.to_str().unwrap(),
            "--json",
        ])
        .current_dir(&tmp)
        .output()
        .expect("run dp multi-version regression");
    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();
    assert!(!output.status.success(), "v1 loss must not be hidden by v2: {stderr}");
    let report: Value = serde_json::from_str(&stdout).unwrap();
    let regressions = report["regressions"].as_array().unwrap();
    assert!(
        regressions.iter().any(|entry| entry.as_str().unwrap_or("").contains("demo-crate@1.0.0")),
        "regressions were {regressions:?}"
    );
    assert!(
        !regressions.iter().any(|entry| entry.as_str().unwrap_or("").contains("demo-crate@2.0.0")),
        "v2 was preserved: {regressions:?}"
    );
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn check_locked_modes_are_explicit() {
    let tmp = temp_dir("dp-consumer-modes");
    let lock = tmp.join("Cargo.lock");
    fs::write(
        &lock,
        r#"version = 4

[[package]]
name = "rounded-div"
version = "0.1.4"
source = "registry+https://github.com/rust-lang/crates.io-index"
checksum = "11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3"
"#,
    )
    .unwrap();
    let base = [
        "check",
        "--locked",
        "--lockfile",
        lock.to_str().unwrap(),
        "--registry",
        "index.json",
        "--json",
    ];
    let mut local = base.to_vec();
    local.extend(["--mode", "local"]);
    let (ok, stdout, stderr) = run(&local);
    assert!(!ok, "known failure must still block in local mode: {stderr}");
    let report: Value = serde_json::from_str(&stdout).unwrap();
    let local_item = report["items"]
        .as_array()
        .unwrap()
        .iter()
        .find(|item| item["verification_mode"] == "local")
        .unwrap();
    assert_eq!(local_item["status"], "unchecked");
    assert!(local_item["detail"].as_str().unwrap().contains("--mode replay"));
    let failed = report["items"]
        .as_array()
        .unwrap()
        .iter()
        .find(|item| item["status"] == "failed")
        .unwrap();
    assert_eq!(failed["method"], "witness");

    let mut replay = base.to_vec();
    replay.extend(["--mode", "replay"]);
    let (ok, _, stderr) = run(&replay);
    assert!(!ok, "replay without rattle dir must fail");
    assert!(stderr.contains("--rattle-dir"));
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn rattle_project_new_add_and_install_dependencies() {
    let tmp = temp_dir("dp-rattle-project");
    let project = tmp.join("budget-demo");
    let (ok, _, stderr) = run(&["new", project.to_str().unwrap(), "--name", "budget-demo"]);
    assert!(ok, "dp new failed: {stderr}");
    assert!(project.join("Rattle.toml").is_file());
    assert!(project.join("Rattle.lock").is_file());
    assert!(project.join("MODULE.bazel").is_file());
    assert!(project.join("app/src/main.rt").is_file());
    assert!(project.join("lib/proofs/Lib.antt").is_file());

    let registry = repo_root().join("index.json");
    let output = Command::new(binary())
        .args([
            "add",
            "rounded-div@0.1.5",
            "--registry",
            registry.to_str().unwrap(),
        ])
        .current_dir(&project)
        .output()
        .unwrap();
    assert!(
        output.status.success(),
        "dp add failed: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    let manifest = fs::read_to_string(project.join("Rattle.toml")).unwrap();
    assert!(manifest.contains("rounded-div = \"0.1.5\""));
    let lock = fs::read_to_string(project.join("Rattle.lock")).unwrap();
    assert!(lock.contains("name = \"rounded-div\""));
    assert!(lock.contains("target = \"rounded_div\""));
    assert!(lock.contains("tree_sha256"));
    let dep = project.join("third_party/rattle/rounded-div-0.1.5");
    assert!(dep.join("src/lib.rt").is_file());
    assert!(dep.join("specs/Lib.antt").is_file());
    assert!(dep.join("proofs/Lib.antt").is_file());
    let lib_build = fs::read_to_string(project.join("lib/BUILD.bazel")).unwrap();
    let app_build = fs::read_to_string(project.join("app/BUILD.bazel")).unwrap();
    assert!(lib_build.contains("\"@rattle//bazel:rules.bzl\""));
    assert!(lib_build.contains("//third_party/rattle/rounded-div-0.1.5:rounded_div"));
    assert!(lib_build.contains("@rattle//library/std"));
    assert!(app_build.contains("//lib:budget_demo_lib"));
    assert!(app_build.contains("//third_party/rattle/rounded-div-0.1.5:rounded_div"));

    let kani_only = Command::new(binary())
        .args([
            "add",
            "hex@0.4.3",
            "--registry",
            registry.to_str().unwrap(),
        ])
        .current_dir(&project)
        .output()
        .unwrap();
    assert!(!kani_only.status.success(), "Kani-only contract must not install as Rattle");
    assert!(String::from_utf8_lossy(&kani_only.stderr).contains("Kani-only"));

    fs::write(dep.join("src/lib.rt"), "tampered\n").unwrap();
    let tampered = Command::new(binary())
        .args(["install"])
        .current_dir(&project)
        .output()
        .unwrap();
    assert!(!tampered.status.success(), "tampered tree must be rejected");
    assert!(String::from_utf8_lossy(&tampered.stderr).contains("tree hash mismatch"));

    fs::remove_dir_all(project.join("third_party")).unwrap();
    let restored = Command::new(binary())
        .args(["install"])
        .current_dir(&project)
        .output()
        .unwrap();
    assert!(
        restored.status.success(),
        "dp install did not restore dependencies: {}",
        String::from_utf8_lossy(&restored.stderr)
    );
    assert!(dep.join("src/lib.rt").is_file());
    let _ = fs::remove_dir_all(&tmp);
}


fn write_rattle_fixture_package(
    registry_root: &Path,
    dir_name: &str,
    name: &str,
    version: &str,
    target: &str,
    dependencies: &[&str],
    extra_files: &[(&str, &str)],
) -> Value {
    let pkg = registry_root.join("contracts").join(dir_name);
    fs::create_dir_all(pkg.join("src")).unwrap();
    fs::create_dir_all(pkg.join("specs")).unwrap();
    fs::create_dir_all(pkg.join("proofs")).unwrap();
    let seed = |salt: u8| -> String {
        name.bytes()
            .chain(version.bytes())
            .chain(std::iter::once(salt))
            .fold(String::new(), |mut acc, b| {
                acc.push_str(&format!("{b:02x}"));
                acc
            })
            .chars()
            .cycle()
            .take(64)
            .collect()
    };
    let crate_sha = seed(1);
    let source_sha = seed(2);
    let mut contract = serde_json::json!({
        "schema": "definitely-proved.contract.v1",
        "adapter": "ast",
        "crate": name,
        "version": version,
        "crate_sha256": crate_sha,
        "source_sha256": source_sha,
    });
    if !dependencies.is_empty() {
        contract["rattle"] = serde_json::json!({ "dependencies": dependencies });
    }
    fs::write(
        pkg.join("contract.json"),
        serde_json::to_string_pretty(&contract).unwrap() + "\n",
    )
    .unwrap();
    fs::write(
        pkg.join("BUILD.bazel"),
        format!(
            "load(\"//bazel:rules.bzl\", \"rattle_library\")\n\nrattle_library(\n    name = \"{target}\",\n    deps = [\"//library/std\"],\n)\n"
        ),
    )
    .unwrap();
    fs::write(pkg.join("src/lib.rt"), format!("// {name} root\n")).unwrap();
    fs::write(pkg.join("specs/Lib.antt"), "from Prim.Native.Nat use ℕ\n").unwrap();
    fs::write(
        pkg.join("proofs/Lib.antt"),
        "pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic\n",
    )
    .unwrap();
    for (rel, content) in extra_files {
        let path = pkg.join(rel);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(path, content).unwrap();
    }
    let mut files = vec![
        "src/lib.rt".to_string(),
        "specs/Lib.antt".to_string(),
        "proofs/Lib.antt".to_string(),
    ];
    for (rel, _) in extra_files {
        files.push(rel.to_string());
    }
    files.sort();
    serde_json::json!({
        "crate": name,
        "version": version,
        "package": format!("contracts/{dir_name}"),
        "pin": {"crate_sha256": crate_sha, "source_sha256": source_sha},
        "rattle": {
            "package": format!("contracts/{dir_name}"),
            "target": target,
            "files": files,
            "dependencies": dependencies
        }
    })
}

#[test]
fn rattle_project_materializes_multifile_and_transitive_dependencies() {
    let tmp = temp_dir("dp-rattle-transitive");
    let registry_root = tmp.join("registry");
    fs::create_dir_all(&registry_root).unwrap();
    let mut contracts = Vec::new();
    contracts.push(write_rattle_fixture_package(
        &registry_root,
        "leaf-alpha-1.0.0",
        "leaf-alpha",
        "1.0.0",
        "leaf_alpha",
        &[],
        &[
            ("src/helper.rt", "pub fn helper() -> u32 { 1 }\n"),
            ("proofs/Invariants.antt", "-- invariants\n"),
            ("lemmas/Shared.antt", "-- shared lemmas\n"),
        ],
    ));
    contracts.push(write_rattle_fixture_package(
        &registry_root,
        "leaf-alpha-2.0.0",
        "leaf-alpha",
        "2.0.0",
        "leaf_alpha",
        &[],
        &[],
    ));
    contracts.push(write_rattle_fixture_package(
        &registry_root,
        "leaf-beta-1.0.0",
        "leaf-beta",
        "1.0.0",
        "leaf_beta",
        &["leaf-alpha@1.0.0"],
        &[("src/extra.rt", "pub fn extra() -> u32 { 2 }\n")],
    ));
    contracts.push(write_rattle_fixture_package(
        &registry_root,
        "top-lib-1.0.0",
        "top-lib",
        "1.0.0",
        "top_lib",
        &["leaf-beta@1.0.0"],
        &[("src/top_extra.rt", "pub fn top_extra() -> u32 { 3 }\n")],
    ));
    contracts.push(write_rattle_fixture_package(
        &registry_root,
        "conflict-lib-1.0.0",
        "conflict-lib",
        "1.0.0",
        "conflict_lib",
        &["leaf-alpha@2.0.0"],
        &[],
    ));
    fs::write(
        registry_root.join("index.json"),
        serde_json::to_string_pretty(&serde_json::json!({
            "schema": "definitely-proved.index.v1",
            "contracts": contracts
        }))
        .unwrap()
        + "\n",
    )
    .unwrap();

    let project = tmp.join("demo-app");
    let (ok, _, stderr) = run(&["new", project.to_str().unwrap(), "--name", "demo-app"]);
    assert!(ok, "dp new failed: {stderr}");
    let registry = registry_root.join("index.json");
    let add = |spec: &str| {
        Command::new(binary())
            .args([
                "add",
                spec,
                "--registry",
                registry.to_str().unwrap(),
            ])
            .current_dir(&project)
            .output()
            .unwrap()
    };
    let output = add("top-lib@1.0.0");
    assert!(
        output.status.success(),
        "dp add top-lib failed: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    let stdout = String::from_utf8_lossy(&output.stdout);
    assert!(stdout.contains("3 locked packages, 2 transitive"), "{stdout}");

    let lock = fs::read_to_string(project.join("Rattle.lock")).unwrap();
    assert!(lock.contains("name = \"leaf-alpha\""));
    assert!(lock.contains("name = \"leaf-beta\""));
    assert!(lock.contains("dependencies = \"leaf-alpha@1.0.0\""));
    assert!(lock.contains("dependencies = \"leaf-beta@1.0.0\""));
    let alpha = project.join("third_party/rattle/leaf-alpha-1.0.0");
    let beta = project.join("third_party/rattle/leaf-beta-1.0.0");
    let top = project.join("third_party/rattle/top-lib-1.0.0");
    assert!(alpha.join("src/helper.rt").is_file());
    assert!(alpha.join("proofs/Invariants.antt").is_file());
    assert!(alpha.join("lemmas/Shared.antt").is_file());
    assert!(beta.join("src/extra.rt").is_file());
    assert!(top.join("src/top_extra.rt").is_file());
    let beta_build = fs::read_to_string(beta.join("BUILD.bazel")).unwrap();
    assert!(beta_build.contains("//third_party/rattle/leaf-alpha-1.0.0:leaf_alpha"));
    assert!(beta_build.contains("@rattle//library/std"));
    let top_build = fs::read_to_string(top.join("BUILD.bazel")).unwrap();
    assert!(top_build.contains("//third_party/rattle/leaf-beta-1.0.0:leaf_beta"));
    let lib_build = fs::read_to_string(project.join("lib/BUILD.bazel")).unwrap();
    assert!(lib_build.contains("//third_party/rattle/top-lib-1.0.0:top_lib"));
    assert!(!lib_build.contains("leaf-beta"));
    assert!(!lib_build.contains("leaf-alpha"));

    let conflict = add("conflict-lib@1.0.0");
    assert!(!conflict.status.success(), "version conflict must fail");
    assert!(
        String::from_utf8_lossy(&conflict.stderr).contains("version conflict"),
        "{}",
        String::from_utf8_lossy(&conflict.stderr)
    );
    let manifest = fs::read_to_string(project.join("Rattle.toml")).unwrap();
    assert!(!manifest.contains("conflict-lib"));

    fs::remove_dir_all(&beta).unwrap();
    let restore = Command::new(binary())
        .args(["install"])
        .current_dir(&project)
        .output()
        .unwrap();
    assert!(
        restore.status.success(),
        "dp install did not restore transitive dependency: {}",
        String::from_utf8_lossy(&restore.stderr)
    );
    assert!(beta.join("src/extra.rt").is_file());
    fs::write(alpha.join("src/helper.rt"), "tampered\n").unwrap();
    let tampered = Command::new(binary())
        .args(["install"])
        .current_dir(&project)
        .output()
        .unwrap();
    assert!(!tampered.status.success(), "tampered transitive tree must be rejected");
    assert!(
        String::from_utf8_lossy(&tampered.stderr).contains("tree hash mismatch"),
        "{}",
        String::from_utf8_lossy(&tampered.stderr)
    );
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn rattle_native_registry_composes_five_packages() {
    let tmp = temp_dir("dp-rattle-composed");
    let project = tmp.join("composed-app");
    let (ok, _, stderr) = run(&["new", project.to_str().unwrap(), "--name", "composed-app"]);
    assert!(ok, "dp new failed: {stderr}");
    let registry = repo_root().join("index.json");
    let output = Command::new(binary())
        .args([
            "add",
            "rattle-budget@0.1.0",
            "--registry",
            registry.to_str().unwrap(),
        ])
        .current_dir(&project)
        .output()
        .unwrap();
    assert!(
        output.status.success(),
        "dp add composed library failed: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    let stdout = String::from_utf8_lossy(&output.stdout);
    assert!(stdout.contains("5 locked packages, 4 transitive"), "{stdout}");
    let lock = fs::read_to_string(project.join("Rattle.lock")).unwrap();
    assert_eq!(lock.matches("[[package]]").count(), 5);
    for name in [
        "rattle-budget",
        "rattle-allocation",
        "rattle-money",
        "rounded-div",
        "checked_ops",
    ] {
        assert!(lock.contains(&format!("name = \"{name}\"")), "missing {name}");
    }
    assert!(lock.contains("dependencies = \"rattle-allocation@0.1.0,rattle-money@0.1.0\""));
    assert!(lock.contains("dependencies = \"checked_ops@0.1.0,rounded-div@0.1.5\""));
    let manifest = fs::read_to_string(project.join("Rattle.toml")).unwrap();
    assert!(manifest.contains("rattle-budget = \"0.1.0\""));
    assert!(!manifest.contains("rattle-allocation"));
    let budget_build = fs::read_to_string(
        project.join("third_party/rattle/rattle-budget-0.1.0/BUILD.bazel"),
    )
    .unwrap();
    assert!(budget_build.contains("//third_party/rattle/rattle-allocation-0.1.0:rattle_allocation"));
    assert!(budget_build.contains("//third_party/rattle/rattle-money-0.1.0:rattle_money"));
    let lib_build = fs::read_to_string(project.join("lib/BUILD.bazel")).unwrap();
    assert!(lib_build.contains("//third_party/rattle/rattle-budget-0.1.0:rattle_budget"));
    assert!(!lib_build.contains("rattle-money"));
    let money_build = fs::read_to_string(
        project.join("third_party/rattle/rattle-money-0.1.0/BUILD.bazel"),
    )
    .unwrap();
    assert!(money_build.contains("//third_party/rattle/rounded-div-0.1.5:rounded_div"));
    assert!(money_build.contains("//third_party/rattle/checked_ops-0.1.0:checked_ops"));
    let install = Command::new(binary())
        .args(["install"])
        .current_dir(&project)
        .output()
        .unwrap();
    assert!(
        install.status.success(),
        "dp install failed: {}",
        String::from_utf8_lossy(&install.stderr)
    );
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn coverage_reports_independent_metrics_and_levels() {
    let (ok, stdout, stderr) = run(&["coverage", "--registry", "index.json", "--json"]);
    assert!(ok, "coverage failed: {stderr}");
    let report: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(report["schema"], "definitely-proved.coverage.v1");
    assert_eq!(report["inventory"]["packages"], 29);
    assert_eq!(report["rattle_compatibility"]["compatible_packages"], 14);
    assert_eq!(report["rattle_compatibility"]["kani_only_packages"], 15);
    assert_eq!(report["support_levels"]["L0"]["met"], 29);
    assert_eq!(report["support_levels"]["L5"]["met"], 14);
    assert!(report["verification_coverage"]["formal_packages"].as_u64().unwrap() >= 8);
}

#[test]
fn rattle_project_accepts_rust_source_package() {
    let tmp = temp_dir("dp-rattle-rs-root");
    let registry_root = tmp.join("registry");
    let pkg = registry_root.join("contracts/rust-src");
    fs::create_dir_all(pkg.join("src")).unwrap();
    fs::write(pkg.join("src/lib.rs"), "pub fn add(a: u32, b: u32) -> u32 { a + b }\n").unwrap();
    fs::write(
        pkg.join("contract.json"),
        serde_json::to_string_pretty(&serde_json::json!({
            "schema": "definitely-proved.rattle-library.v1",
            "crate": "rust-src",
            "version": "0.1.0",
            "license": "Apache-2.0",
            "symbol": "rust-src",
            "scope": {"kind": "crate", "symbol": "rust-src", "whole_crate": true, "note": "Rust dialect probe"},
            "contract": {"requires": "", "ensures": "", "meaning": "original Rust source compiled by Rattle"},
            "properties": [],
            "rattle": {"target": "rust_src", "kind": "rust-source", "dependencies": []}
        }))
        .unwrap()
            + "\n",
    )
    .unwrap();
    fs::write(
        registry_root.join("index.json"),
        serde_json::to_string_pretty(&serde_json::json!({
            "schema": "definitely-proved.index.v1",
            "contracts": [{
                "kind": "rattle-library",
                "crate": "rust-src",
                "version": "0.1.0",
                "package": "contracts/rust-src",
                "rattle": {
                    "package": "contracts/rust-src",
                    "target": "rust_src",
                    "kind": "rust-source",
                    "files": ["src/lib.rs"],
                    "dependencies": []
                }
            }]
        }))
        .unwrap()
            + "\n",
    )
    .unwrap();
    let project = tmp.join("app");
    let (ok, _, stderr) = run(&["new", project.to_str().unwrap(), "--name", "app"]);
    assert!(ok, "dp new failed: {stderr}");
    let output = Command::new(binary())
        .args([
            "add",
            "rust-src@0.1.0",
            "--registry",
            registry_root.join("index.json").to_str().unwrap(),
        ])
        .current_dir(&project)
        .output()
        .unwrap();
    assert!(
        output.status.success(),
        "dp add rust-source failed: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    assert!(project
        .join("third_party/rattle/rust-src-0.1.0/src/lib.rs")
        .is_file());
    assert!(!project
        .join("third_party/rattle/rust-src-0.1.0/src/lib.rt")
        .exists());
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn import_boolean_switches_do_not_consume_diagnose_log() {
    let tmp = temp_dir("dp-import-flags");
    let log = tmp.join("build.log");
    fs::write(
        &log,
        "error: unknown attribute\n  --> crates/demo-1.0.0/src/lib.rs:3:1\n",
    )
    .unwrap();
    for args in [
        vec!["import", "--proved", "--diagnose-log", log.to_str().unwrap(), "--json"],
        vec!["import", "--build", "--diagnose-log", log.to_str().unwrap(), "--json"],
        vec!["import", "--strict", "--diagnose-log", log.to_str().unwrap(), "--json"],
        vec![
            "import",
            "--proved",
            "--build",
            "--strict",
            "--json",
            "--diagnose-log",
            log.to_str().unwrap(),
        ],
    ] {
        let (ok, stdout, stderr) = run(&args);
        assert!(ok, "import diagnose failed for {args:?}: {stderr}");
        let diagnostics: Value = serde_json::from_str(&stdout).unwrap();
        assert_eq!(diagnostics.as_array().unwrap().len(), 1, "{stdout}");
        assert_eq!(diagnostics[0]["category"], "unsupported-attribute");
    }
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn import_separates_fetch_from_build_execution() {
    let tmp = temp_dir("dp-import-separated");
    let out = tmp.join("out");
    for args in [
        vec!["import", "nonexistent@0.0.0", "--out", out.to_str().unwrap(), "--build"],
        vec!["import", "nonexistent@0.0.0", "--out", out.to_str().unwrap(), "--strict"],
        vec!["import", "nonexistent@0.0.0", "--out", out.to_str().unwrap(), "--rattle-dir", tmp.to_str().unwrap()],
    ] {
        let (ok, _, stderr) = run(&args);
        assert!(!ok, "import must reject build options: {args:?}");
        assert!(stderr.contains("dp import-build"), "stderr: {stderr}");
    }
    let (ok, _, stderr) = run(&["import-build", out.to_str().unwrap()]);
    assert!(!ok, "import-build needs an existing import workspace");
    assert!(stderr.contains("not a dp import workspace"), "stderr: {stderr}");
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn audit_command_reports_missing_solver_cleanly() {
    let tmp = temp_dir("dp-audit-solver");
    let missing = tmp.join("no-such-z3");
    let (ok, _, stderr) = run(&[
        "audit",
        "contracts/clamp",
        "--solver",
        missing.to_str().unwrap(),
        "--json",
    ]);
    assert!(!ok, "audit must fail when the solver cannot start");
    assert!(stderr.contains("cannot start SMT solver"), "stderr: {stderr}");
    let _ = fs::remove_dir_all(&tmp);
}

#[test]
fn diff_command_reports_weakened_and_incomparable_contracts() {
    let tmp = temp_dir("dp-diff");
    let report = |statuses: &[(&str, &str)]| {
        let mutants: Vec<Value> = statuses
            .iter()
            .map(|(id, status)| {
                serde_json::json!({
                    "id": id,
                    "kind": "semantic",
                    "function": "clamp",
                    "file": "src/lib.rt",
                    "find": format!("find {id}"),
                    "replace": format!("replace {id}"),
                    "status": status,
                    "category": status,
                    "description": format!("mutant {id}")
                })
            })
            .collect();
        serde_json::json!({
            "schema": "definitely-proved.strength.v3",
            "package": "clamp",
            "crate": "clamp",
            "target": "//:clamp",
            "baseline": {"status": "accepted"},
            "mutants": mutants
        })
    };
    let a = tmp.join("a.json");
    let b = tmp.join("b.json");
    let c = tmp.join("c.json");
    let removed = tmp.join("removed.json");
    let timeout = tmp.join("timeout.json");
    let downgraded = tmp.join("downgraded.json");
    fs::write(&a, serde_json::to_string(&report(&[("m1", "counterexample"), ("m2", "counterexample")])).unwrap()).unwrap();
    fs::write(&b, serde_json::to_string(&report(&[("m1", "survived"), ("m2", "counterexample")])).unwrap()).unwrap();
    fs::write(&c, serde_json::to_string(&report(&[("m1", "counterexample"), ("m2", "survived")])).unwrap()).unwrap();
    fs::write(&removed, serde_json::to_string(&report(&[("m1", "counterexample")])).unwrap()).unwrap();
    fs::write(&timeout, serde_json::to_string(&report(&[("m1", "timeout"), ("m2", "counterexample")])).unwrap()).unwrap();
    fs::write(&downgraded, serde_json::to_string(&report(&[("m1", "proof_inconclusive"), ("m2", "counterexample")])).unwrap()).unwrap();

    let (ok, stdout, stderr) = run(&[
        "diff",
        a.to_str().unwrap(),
        b.to_str().unwrap(),
        "--json",
    ]);
    assert!(!ok, "weakened contract should exit non-zero: {stderr}");
    let diff: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(diff["schema"], "definitely-proved.diff.v2");
    assert_eq!(diff["mutation_classification"], "WEAKENED");
    assert_eq!(diff["contract_classification"], "NOT_EVALUATED");
    assert_eq!(diff["lost"].as_array().unwrap().len(), 1);

    let (ok, stdout, _) = run(&[
        "diff",
        b.to_str().unwrap(),
        c.to_str().unwrap(),
        "--json",
    ]);
    assert!(!ok, "incomparable change with a lost rejection still exits non-zero");
    let diff: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(diff["mutation_classification"], "INCOMPARABLE");

    let (ok, stdout, _) = run(&[
        "diff",
        a.to_str().unwrap(),
        removed.to_str().unwrap(),
        "--json",
    ]);
    assert!(ok, "plan shrinkage is reported as incomparable but requires --strict to fail");
    let diff: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(diff["mutation_classification"], "INCOMPARABLE");
    assert_eq!(diff["removed_mutants"], serde_json::json!(["m2"]));
    assert_eq!(diff["removed_rejected_mutants"], serde_json::json!(["m2"]));
    let (ok, _, _) = run(&[
        "diff",
        a.to_str().unwrap(),
        removed.to_str().unwrap(),
        "--json",
        "--strict",
    ]);
    assert!(!ok, "--strict must reject a shrunken mutant plan");

    let (ok, stdout, _) = run(&[
        "diff",
        a.to_str().unwrap(),
        timeout.to_str().unwrap(),
        "--json",
    ]);
    assert!(!ok, "new infrastructure error must fail the diff check");
    let diff: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(diff["mutation_classification"], "INCOMPARABLE");
    assert_eq!(diff["current"]["survived"], 0);
    assert_eq!(diff["current"]["errors"], 1);

    let (ok, stdout, _) = run(&[
        "diff",
        a.to_str().unwrap(),
        downgraded.to_str().unwrap(),
        "--json",
    ]);
    assert!(!ok, "weakened witness strength must fail the diff check");
    let diff: Value = serde_json::from_str(&stdout).unwrap();
    assert_eq!(diff["mutation_classification"], "EVIDENCE_DOWNGRADED");
    let _ = fs::remove_dir_all(&tmp);
}
