use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

pub const EVIDENCE_SCHEMA: &str = "definitely-proved.evidence.v1";

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum EvidenceMethod {
    Rattle,
    Kani,
    NativeTests,
    BoundedEnumeration,
    Differential,
}

impl EvidenceMethod {
    pub fn as_str(self) -> &'static str {
        match self {
            EvidenceMethod::Rattle => "rattle",
            EvidenceMethod::Kani => "kani",
            EvidenceMethod::NativeTests => "native_tests",
            EvidenceMethod::BoundedEnumeration => "bounded_enumeration",
            EvidenceMethod::Differential => "differential",
        }
    }
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, PartialOrd, Ord)]
#[serde(rename_all = "snake_case")]
pub enum EvidenceStatus {
    Proved,
    ModelChecked,
    Tested,
    Failed,
    Unchecked,
    Stale,
    BuildError,
    ToolError,
}

impl EvidenceStatus {
    pub fn as_str(self) -> &'static str {
        match self {
            EvidenceStatus::Proved => "proved",
            EvidenceStatus::ModelChecked => "model_checked",
            EvidenceStatus::Tested => "tested",
            EvidenceStatus::Failed => "failed",
            EvidenceStatus::Unchecked => "unchecked",
            EvidenceStatus::Stale => "stale",
            EvidenceStatus::BuildError => "build_error",
            EvidenceStatus::ToolError => "tool_error",
        }
    }

    pub fn is_current(self) -> bool {
        matches!(
            self,
            EvidenceStatus::Proved | EvidenceStatus::ModelChecked | EvidenceStatus::Tested
        )
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct EvidenceItem {
    pub property_id: String,
    pub package: String,
    #[serde(rename = "crate")]
    pub crate_name: String,
    pub version: String,
    pub source_sha256: Option<String>,
    pub lock_sha256: Option<String>,
    pub method: EvidenceMethod,
    pub status: EvidenceStatus,
    pub raw_status: String,
    pub scope: Value,
    #[serde(default)]
    pub assumptions: Vec<String>,
    #[serde(default)]
    pub trust_boundaries: Vec<String>,
    pub tool: Value,
    pub witness: Option<Value>,
    pub report: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct EvidenceReport {
    pub schema: String,
    pub package: String,
    pub items: Vec<EvidenceItem>,
}

impl EvidenceReport {
    pub fn new(package: impl Into<String>) -> Self {
        Self {
            schema: EVIDENCE_SCHEMA.to_string(),
            package: package.into(),
            items: Vec::new(),
        }
    }

    pub fn to_pretty_json(&self) -> String {
        serde_json::to_string_pretty(self).unwrap() + "\n"
    }
}

/// Map a tool-specific result into the normalized evidence vocabulary.
///
/// The raw status is preserved in `EvidenceItem::raw_status`; this function only decides the
/// public, tool-independent classification. A build or tool failure never becomes `Failed`:
/// `Failed` means the verifier ran and disproved the property (or found a witness).
pub fn classify_result(
    method: EvidenceMethod,
    raw_status: &str,
    category: Option<&str>,
) -> EvidenceStatus {
    let raw = raw_status.trim().to_ascii_lowercase();
    let cat = category.unwrap_or("").trim().to_ascii_lowercase();
    match method {
        EvidenceMethod::Rattle => {
            if raw == "accepted" {
                EvidenceStatus::Proved
            } else if raw == "rejected" {
                if cat == "proof_failure" {
                    EvidenceStatus::Failed
                } else if cat == "tool_error" {
                    EvidenceStatus::ToolError
                } else {
                    EvidenceStatus::BuildError
                }
            } else if raw == "not_run" || raw == "not_applicable" {
                EvidenceStatus::Unchecked
            } else if raw == "stale" {
                EvidenceStatus::Stale
            } else if raw.is_empty() {
                EvidenceStatus::Unchecked
            } else {
                EvidenceStatus::ToolError
            }
        }
        EvidenceMethod::Kani => {
            if matches!(raw.as_str(), "verified" | "pass" | "passed" | "success") {
                EvidenceStatus::ModelChecked
            } else if matches!(
                raw.as_str(),
                "failed" | "fail" | "cex" | "counterexample" | "violated"
            ) {
                EvidenceStatus::Failed
            } else if raw == "stale" {
                EvidenceStatus::Stale
            } else if matches!(raw.as_str(), "not_run" | "unchecked" | "not_applicable") {
                EvidenceStatus::Unchecked
            } else if matches!(raw.as_str(), "unsupported" | "tool_error" | "error") {
                EvidenceStatus::ToolError
            } else if raw == "build_error" || raw == "compile_error" {
                EvidenceStatus::BuildError
            } else {
                EvidenceStatus::ToolError
            }
        }
        EvidenceMethod::NativeTests => {
            if matches!(raw.as_str(), "passed" | "pass" | "success") {
                EvidenceStatus::Tested
            } else if matches!(raw.as_str(), "failed" | "fail") {
                EvidenceStatus::Failed
            } else if matches!(raw.as_str(), "not_run" | "not_applicable" | "skipped") {
                EvidenceStatus::Unchecked
            } else if raw == "stale" {
                EvidenceStatus::Stale
            } else if matches!(raw.as_str(), "tool_error" | "error") {
                EvidenceStatus::ToolError
            } else {
                EvidenceStatus::BuildError
            }
        }
        EvidenceMethod::BoundedEnumeration | EvidenceMethod::Differential => {
            if matches!(raw.as_str(), "passed" | "pass" | "ok" | "match") {
                EvidenceStatus::Tested
            } else if matches!(raw.as_str(), "failed" | "fail" | "mismatch" | "counterexample") {
                EvidenceStatus::Failed
            } else if matches!(raw.as_str(), "stale") {
                EvidenceStatus::Stale
            } else if matches!(raw.as_str(), "not_run" | "unchecked" | "not_applicable") {
                EvidenceStatus::Unchecked
            } else if matches!(raw.as_str(), "tool_error" | "error") {
                EvidenceStatus::ToolError
            } else {
                EvidenceStatus::BuildError
            }
        }
    }
}

pub fn make_item(
    package: &str,
    crate_name: &str,
    version: &str,
    source_sha256: Option<&str>,
    lock_sha256: Option<&str>,
    method: EvidenceMethod,
    raw_status: &str,
    category: Option<&str>,
    scope: Value,
) -> EvidenceItem {
    EvidenceItem {
        property_id: format!("{crate_name}@{version}"),
        package: package.to_string(),
        crate_name: crate_name.to_string(),
        version: version.to_string(),
        source_sha256: source_sha256.map(str::to_string),
        lock_sha256: lock_sha256.map(str::to_string),
        method,
        status: classify_result(method, raw_status, category),
        raw_status: raw_status.to_string(),
        scope,
        assumptions: Vec::new(),
        trust_boundaries: Vec::new(),
        tool: json!({}),
        witness: None,
        report: None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rattle_build_errors_are_not_proof_failures() {
        assert_eq!(
            classify_result(EvidenceMethod::Rattle, "accepted", Some("theorem_verified")),
            EvidenceStatus::Proved
        );
        assert_eq!(
            classify_result(EvidenceMethod::Rattle, "rejected", Some("proof_failure")),
            EvidenceStatus::Failed
        );
        assert_eq!(
            classify_result(EvidenceMethod::Rattle, "rejected", Some("build_or_tool_error")),
            EvidenceStatus::BuildError
        );
        assert_eq!(
            classify_result(EvidenceMethod::Rattle, "rejected", Some("tool_error")),
            EvidenceStatus::ToolError
        );
    }

    #[test]
    fn kani_results_are_model_checked_not_proved() {
        assert_eq!(
            classify_result(EvidenceMethod::Kani, "VERIFIED", None),
            EvidenceStatus::ModelChecked
        );
        assert_eq!(
            classify_result(EvidenceMethod::Kani, "failed", Some("counterexample")),
            EvidenceStatus::Failed
        );
        assert_eq!(
            classify_result(EvidenceMethod::Kani, "unsupported", None),
            EvidenceStatus::ToolError
        );
    }

    #[test]
    fn tested_and_auxiliary_statuses_stay_distinct() {
        assert_eq!(
            classify_result(EvidenceMethod::NativeTests, "passed", None),
            EvidenceStatus::Tested
        );
        assert_eq!(
            classify_result(EvidenceMethod::NativeTests, "not_run", None),
            EvidenceStatus::Unchecked
        );
        assert_eq!(
            classify_result(EvidenceMethod::BoundedEnumeration, "passed", None),
            EvidenceStatus::Tested
        );
        assert_eq!(
            classify_result(EvidenceMethod::Differential, "mismatch", None),
            EvidenceStatus::Failed
        );
    }

    #[test]
    fn evidence_report_roundtrips_without_collapsing_methods() {
        let mut report = EvidenceReport::new("contracts/rounded-div");
        let rattle = make_item(
            "contracts/rounded-div",
            "rounded-div",
            "0.1.4",
            Some("abc"),
            None,
            EvidenceMethod::Rattle,
            "accepted",
            Some("theorem_verified"),
            json!({"symbol": "rounded_div_u32", "divisor": "1..=2^31"}),
        );
        let kani = make_item(
            "contracts/rounded-div",
            "rounded-div",
            "0.1.4",
            Some("abc"),
            None,
            EvidenceMethod::Kani,
            "failed",
            Some("counterexample"),
            json!({"symbol": "rounded_div_u32"}),
        );
        assert!(rattle.status.is_current());
        assert!(!kani.status.is_current());
        report.items.extend([rattle, kani]);
        let json = report.to_pretty_json();
        let parsed: EvidenceReport = serde_json::from_str(&json).unwrap();
        assert_eq!(parsed.schema, EVIDENCE_SCHEMA);
        assert_eq!(parsed.items.len(), 2);
        assert_eq!(parsed.items[0].method, EvidenceMethod::Rattle);
        assert_eq!(parsed.items[1].method, EvidenceMethod::Kani);
        assert_eq!(parsed.items[1].status, EvidenceStatus::Failed);
    }
}
