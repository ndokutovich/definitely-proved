use crate::util::{read_text, sha256_bytes};
use serde_json::{json, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::path::Path;

const PROOF_FAILURE_STATUSES: &[&str] = &["counterexample", "proof_rejected", "proof_inconclusive"];
const INFRA_STATUSES: &[&str] = &["compile_error", "timeout", "tool_error"];

fn caught(status: &str) -> bool {
    PROOF_FAILURE_STATUSES.contains(&status)
}

fn infra_error(status: &str) -> bool {
    INFRA_STATUSES.contains(&status) || (!caught(status) && status != "survived")
}

fn confirmed_witness(row: &Value) -> bool {
    row.get("witnesses")
        .and_then(|v| v.as_array())
        .is_some_and(|witnesses| {
            witnesses.iter().any(|witness| {
                matches!(
                    witness.get("witness_confidence").and_then(|v| v.as_str()),
                    Some("verifier_confirmed") | Some("replayed")
                )
            })
        })
}

fn has_witnesses(row: &Value) -> bool {
    row.get("witnesses")
        .and_then(|v| v.as_array())
        .is_some_and(|witnesses| !witnesses.is_empty())
}

fn evidence_rank(row: &Value) -> Option<u8> {
    match row.get("status").and_then(|v| v.as_str())? {
        "counterexample" => {
            if confirmed_witness(row) {
                Some(4)
            } else {
                Some(3)
            }
        }
        "proof_rejected" | "proof_inconclusive" => Some(1),
        _ => None,
    }
}

fn evidence_label(row: &Value) -> String {
    match row.get("status").and_then(|v| v.as_str()).unwrap_or("?") {
        "counterexample" if confirmed_witness(row) => "counterexample_confirmed".to_string(),
        "counterexample" if has_witnesses(row) => "counterexample_candidate".to_string(),
        "counterexample" => "counterexample_unverified".to_string(),
        other => other.to_string(),
    }
}

fn mutant_map(report: &Value) -> Result<BTreeMap<String, Value>, String> {
    let mutants = report
        .get("mutants")
        .and_then(|v| v.as_array())
        .ok_or_else(|| "strength report has no mutants array".to_string())?;
    let mut map = BTreeMap::new();
    for mutant in mutants {
        let id = mutant
            .get("id")
            .and_then(|v| v.as_str())
            .ok_or_else(|| "strength mutant is missing id".to_string())?;
        map.insert(id.to_string(), mutant.clone());
    }
    Ok(map)
}

fn mutant_fingerprint(row: &Value) -> Option<String> {
    if let Some(fingerprint) = row.get("definition_sha256").and_then(|v| v.as_str()) {
        if !fingerprint.is_empty() {
            return Some(fingerprint.to_string());
        }
    }
    let has_body_definition = ["find", "replace"].iter().all(|key| {
        row.get(*key)
            .is_some_and(|value| !value.is_null() && value.as_str() != Some(""))
    });
    if has_body_definition {
        Some(crate::strength::mutant_definition_sha256(row))
    } else {
        None
    }
}

fn definition_fingerprints(
    map: &BTreeMap<String, Value>,
) -> (BTreeMap<String, String>, Vec<String>) {
    let mut fingerprints = BTreeMap::new();
    let mut missing = Vec::new();
    for (id, row) in map {
        match mutant_fingerprint(row) {
            Some(fingerprint) => {
                fingerprints.insert(id.clone(), fingerprint);
            }
            None => missing.push(id.clone()),
        }
    }
    (fingerprints, missing)
}

fn plan_fingerprint(definitions: &BTreeMap<String, String>) -> String {
    sha256_bytes(serde_json::to_string(definitions).unwrap().as_bytes())
}

fn baseline_accepted(report: &Value) -> bool {
    report
        .pointer("/baseline/status")
        .and_then(|v| v.as_str())
        == Some("accepted")
}

fn witness_summary(mutant: &Value) -> Option<Value> {
    let witnesses = mutant.get("witnesses").and_then(|v| v.as_array())?;
    let witness = witnesses.first()?;
    let inputs = witness
        .get("inputs")
        .and_then(|v| v.as_object())
        .map(|map| {
            map.iter()
                .map(|(key, value)| format!("{key}={}", value.as_str().unwrap_or("")))
                .collect::<Vec<_>>()
                .join(", ")
        })
        .unwrap_or_default();
    Some(json!({
        "kind": witness.get("kind").cloned().unwrap_or(Value::Null),
        "inputs": inputs,
        "confidence": witness.get("witness_confidence").cloned().unwrap_or(Value::Null),
        "verifier_caveat": witness.get("verifier_caveat").cloned().unwrap_or(Value::Null),
        "preconditions_validated": witness.get("preconditions_validated").cloned().unwrap_or(Value::Null),
        "independently_replayed": witness.get("independently_replayed").cloned().unwrap_or(Value::Null),
        "witnesses": witnesses.len(),
    }))
}

fn status_counts(ids: &BTreeSet<String>, mutants: &BTreeMap<String, Value>) -> Value {
    let mut counterexample = 0usize;
    let mut proof_rejected = 0usize;
    let mut proof_inconclusive = 0usize;
    let mut survived = 0usize;
    let mut compile_error = 0usize;
    let mut timeout = 0usize;
    let mut tool_error = 0usize;
    let mut other = 0usize;
    for id in ids {
        let status = mutants[id]
            .get("status")
            .and_then(|v| v.as_str())
            .unwrap_or("?");
        match status {
            "counterexample" => counterexample += 1,
            "proof_rejected" => proof_rejected += 1,
            "proof_inconclusive" => proof_inconclusive += 1,
            "survived" => survived += 1,
            "compile_error" => compile_error += 1,
            "timeout" => timeout += 1,
            "tool_error" => tool_error += 1,
            _ => other += 1,
        }
    }
    let rejected = counterexample + proof_rejected + proof_inconclusive;
    json!({
        "semantic_total": ids.len(),
        "proof_failures": rejected,
        "survived": survived,
        "errors": compile_error + timeout + tool_error + other,
        "counterexample": counterexample,
        "proof_rejected": proof_rejected,
        "proof_inconclusive": proof_inconclusive,
        "compile_error": compile_error,
        "timeout": timeout,
        "tool_error": tool_error,
        "other": other,
    })
}

fn render_metadata(value: Option<&Value>) -> String {
    match value {
        None | Some(Value::Null) => "<missing>".to_string(),
        Some(Value::String(s)) => s.clone(),
        Some(other) => other.to_string(),
    }
}

fn comparability_reasons(base: &Value, head: &Value) -> Vec<String> {
    let mut reasons = Vec::new();
    let base_target = base.get("target").and_then(|v| v.as_str());
    let head_target = head.get("target").and_then(|v| v.as_str());
    if base_target != head_target {
        reasons.push(format!(
            "target differs: {} != {}",
            render_metadata(base.get("target")),
            render_metadata(head.get("target"))
        ));
    } else if base_target.is_none() {
        reasons.push("target is missing from both reports".to_string());
    }
    let base_crate = base.get("crate").and_then(|v| v.as_str());
    let head_crate = head.get("crate").and_then(|v| v.as_str());
    match (base_crate, head_crate) {
        (Some(b), Some(h)) if b != h => {
            reasons.push(format!("crate differs: {b} != {h}"));
        }
        (Some(_), None) | (None, Some(_)) => {
            reasons.push("crate metadata is present on only one side".to_string());
        }
        _ => {}
    }
    let base_schema = base.get("schema").and_then(|v| v.as_str());
    let head_schema = head.get("schema").and_then(|v| v.as_str());
    if base_schema != head_schema {
        reasons.push(format!(
            "report schema differs: {} != {}",
            render_metadata(base.get("schema")),
            render_metadata(head.get("schema"))
        ));
    }
    match (base.get("compiler"), head.get("compiler")) {
        (None, None) | (Some(Value::Null), None) | (None, Some(Value::Null)) => {}
        (Some(Value::Object(base_compiler)), Some(Value::Object(head_compiler))) => {
            let keys: BTreeSet<&String> = base_compiler.keys().chain(head_compiler.keys()).collect();
            for key in keys {
                let base_value = base_compiler.get(key);
                let head_value = head_compiler.get(key);
                if base_value != head_value {
                    reasons.push(format!(
                        "toolchain field compiler.{key} differs: {} != {}",
                        render_metadata(base_value),
                        render_metadata(head_value)
                    ));
                }
            }
        }
        _ => reasons.push("toolchain metadata is present on only one side".to_string()),
    }
    reasons
}

pub fn compare_reports(
    base_path: &str,
    head_path: &str,
    base: &Value,
    head: &Value,
) -> Result<Value, String> {
    if !baseline_accepted(base) {
        return Err(format!("{base_path}: baseline is not accepted"));
    }
    if !baseline_accepted(head) {
        return Err(format!("{head_path}: baseline is not accepted"));
    }
    let base_mutants = mutant_map(base)?;
    let head_mutants = mutant_map(head)?;

    let semantic = |map: &BTreeMap<String, Value>| -> BTreeSet<String> {
        map.iter()
            .filter(|(_, row)| row.get("kind").and_then(|v| v.as_str()).unwrap_or("semantic") != "equivalent")
            .map(|(id, _)| id.clone())
            .collect()
    };
    let base_ids = semantic(&base_mutants);
    let head_ids = semantic(&head_mutants);
    let equivalent = |map: &BTreeMap<String, Value>| -> BTreeSet<String> {
        map.iter()
            .filter(|(_, row)| row.get("kind").and_then(|v| v.as_str()) == Some("equivalent"))
            .map(|(id, _)| id.clone())
            .collect()
    };
    let base_controls = equivalent(&base_mutants);
    let head_controls = equivalent(&head_mutants);

    let (base_defs, base_missing_defs) = definition_fingerprints(&base_mutants);
    let (head_defs, head_missing_defs) = definition_fingerprints(&head_mutants);
    let missing_definition_mutants: Vec<String> = base_missing_defs
        .into_iter()
        .chain(head_missing_defs)
        .collect::<BTreeSet<_>>()
        .into_iter()
        .collect();
    let changed_mutants: Vec<String> = base_defs
        .iter()
        .filter(|(id, fingerprint)| head_defs.get(*id).is_some_and(|head_fp| head_fp != *fingerprint))
        .map(|(id, _)| id.clone())
        .collect();
    let plan_changed = base_ids != head_ids
        || base_defs != head_defs
        || !missing_definition_mutants.is_empty();
    let comparability_reasons = comparability_reasons(base, head);

    let mut lost = Vec::new();
    let mut gained = Vec::new();
    let mut downgraded = Vec::new();
    let mut upgraded = Vec::new();
    let mut new_errors = Vec::new();
    let mut resolved_errors = Vec::new();
    let mut persisting_errors = Vec::new();
    let mut control_failures = Vec::new();
    let mut previous_control_failures = Vec::new();
    let mut unchanged_rejected = 0usize;
    let mut survived_in_both = 0usize;

    for id in base_ids.intersection(&head_ids) {
        let base_row = &base_mutants[id];
        let head_row = &head_mutants[id];
        let base_status = base_row.get("status").and_then(|v| v.as_str()).unwrap_or("?");
        let head_status = head_row.get("status").and_then(|v| v.as_str()).unwrap_or("?");
        let base_infra = infra_error(base_status);
        let head_infra = infra_error(head_status);
        if base_infra || head_infra {
            let (reason_row, reason_status) = if head_infra { (head_row, head_status) } else { (base_row, base_status) };
            let entry = json!({
                "id": id,
                "description": head_row.get("description").cloned().unwrap_or(Value::Null),
                "previous_status": base_status,
                "current_status": head_status,
                "reason_status": reason_status,
                "reason": reason_row.get("reason").cloned().unwrap_or(Value::Null),
            });
            if base_infra && head_infra {
                persisting_errors.push(entry);
            } else if head_infra {
                new_errors.push(entry);
            } else {
                resolved_errors.push(entry);
            }
            continue;
        }
        let base_caught = caught(base_status);
        let head_caught = caught(head_status);
        if base_caught && head_caught {
            match (evidence_rank(base_row), evidence_rank(head_row)) {
                (Some(base_rank), Some(head_rank)) if head_rank < base_rank => {
                    downgraded.push(json!({
                        "id": id,
                        "description": head_row.get("description").cloned().unwrap_or(Value::Null),
                        "previous_status": base_status,
                        "current_status": head_status,
                        "previous_evidence": evidence_label(base_row),
                        "current_evidence": evidence_label(head_row),
                        "previous_witness": witness_summary(base_row),
                        "current_witness": witness_summary(head_row),
                    }));
                }
                (Some(base_rank), Some(head_rank)) if head_rank > base_rank => {
                    upgraded.push(json!({
                        "id": id,
                        "description": head_row.get("description").cloned().unwrap_or(Value::Null),
                        "previous_status": base_status,
                        "current_status": head_status,
                        "previous_evidence": evidence_label(base_row),
                        "current_evidence": evidence_label(head_row),
                        "previous_witness": witness_summary(base_row),
                        "current_witness": witness_summary(head_row),
                    }));
                }
                _ => unchanged_rejected += 1,
            }
        } else if !base_caught && !head_caught {
            if base_status == "survived" && head_status == "survived" {
                survived_in_both += 1;
            }
        } else if base_caught {
            lost.push(json!({
                "id": id,
                "description": head_row.get("description").cloned().unwrap_or(Value::Null),
                "previous_status": base_status,
                "previous_category": base_row.get("category").cloned().unwrap_or(Value::Null),
                "current_status": head_status,
                "witness": witness_summary(base_row),
            }));
        } else {
            gained.push(json!({
                "id": id,
                "description": head_row.get("description").cloned().unwrap_or(Value::Null),
                "previous_status": base_status,
                "current_status": head_status,
                "current_category": head_row.get("category").cloned().unwrap_or(Value::Null),
            }));
        }
    }

    for id in base_controls.intersection(&head_controls) {
        let base_row = &base_mutants[id];
        let head_row = &head_mutants[id];
        let base_status = base_row.get("status").and_then(|v| v.as_str()).unwrap_or("?");
        let head_status = head_row.get("status").and_then(|v| v.as_str()).unwrap_or("?");
        if head_status != "survived" {
            control_failures.push(json!({
                "id": id,
                "description": head_row.get("description").cloned().unwrap_or(Value::Null),
                "previous_status": base_status,
                "current_status": head_status,
                "reason": head_row.get("reason").cloned().unwrap_or(Value::Null),
                "witnesses": head_row.get("witnesses").and_then(|v| v.as_array()).map(|v| v.len()).unwrap_or(0),
            }));
        }
        if base_status != "survived" {
            previous_control_failures.push(json!({
                "id": id,
                "description": head_row.get("description").cloned().unwrap_or(Value::Null),
                "previous_status": base_status,
                "current_status": head_status,
                "reason": base_row.get("reason").cloned().unwrap_or(Value::Null),
                "witnesses": base_row.get("witnesses").and_then(|v| v.as_array()).map(|v| v.len()).unwrap_or(0),
            }));
        }
    }
    let any_infra = !new_errors.is_empty()
        || !resolved_errors.is_empty()
        || !persisting_errors.is_empty();
    let any_control_failure = !control_failures.is_empty() || !previous_control_failures.is_empty();
    let classification = if !comparability_reasons.is_empty()
        || plan_changed
        || any_infra
        || any_control_failure
    {
        "INCOMPARABLE"
    } else if !lost.is_empty() && !gained.is_empty() {
        "INCOMPARABLE"
    } else if !lost.is_empty() {
        "WEAKENED"
    } else if !gained.is_empty() {
        if !downgraded.is_empty() {
            "INCOMPARABLE"
        } else {
            "STRENGTHENED"
        }
    } else if !downgraded.is_empty() && !upgraded.is_empty() {
        "INCOMPARABLE"
    } else if !downgraded.is_empty() {
        "EVIDENCE_DOWNGRADED"
    } else if !upgraded.is_empty() {
        "EVIDENCE_STRENGTHENED"
    } else {
        "UNCHANGED"
    };

    let mut previous = status_counts(&base_ids, &base_mutants);
    previous["baseline"] = base.pointer("/baseline/status").cloned().unwrap_or(Value::Null);
    let mut current = status_counts(&head_ids, &head_mutants);
    current["baseline"] = head.pointer("/baseline/status").cloned().unwrap_or(Value::Null);

    let added_mutants: Vec<String> = head_ids.difference(&base_ids).cloned().collect();
    let removed_mutants: Vec<String> = base_ids.difference(&head_ids).cloned().collect();
    let removed_rejected: Vec<String> = removed_mutants
        .iter()
        .filter(|id| {
            base_mutants
                .get(*id)
                .and_then(|row| row.get("status"))
                .and_then(|v| v.as_str())
                .is_some_and(caught)
        })
        .cloned()
        .collect();

    let package = head
        .get("crate")
        .and_then(|v| v.as_str())
        .map(|v| json!(v))
        .or_else(|| head.get("package").cloned())
        .or_else(|| base.get("crate").and_then(|v| v.as_str()).map(|v| json!(v)))
        .or_else(|| base.get("package").cloned())
        .unwrap_or(Value::Null);
    Ok(json!({
        "schema": "definitely-proved.diff.v2",
        "package": package,
        "target": head.get("target").cloned().or_else(|| base.get("target").cloned()).unwrap_or(Value::Null),
        "base": base_path,
        "head": head_path,
        "comparison": {
            "comparable": comparability_reasons.is_empty(),
            "incomparable_reasons": comparability_reasons,
        },
        "plan": {
            "base_fingerprint": plan_fingerprint(&base_defs),
            "head_fingerprint": plan_fingerprint(&head_defs),
            "changed": plan_changed,
            "changed_mutants": changed_mutants,
            "definition_missing_mutants": missing_definition_mutants,
        },
        "plan_changed": plan_changed,
        "mutation_classification": classification,
        "contract_classification": "NOT_EVALUATED",
        "added_mutants": added_mutants,
        "removed_mutants": removed_mutants,
        "removed_rejected_mutants": removed_rejected,
        "previous": previous,
        "current": current,
        "lost": lost,
        "gained": gained,
        "downgraded": downgraded,
        "upgraded": upgraded,
        "new_errors": new_errors,
        "resolved_errors": resolved_errors,
        "persisting_errors": persisting_errors,
        "control_failures": control_failures,
        "previous_control_failures": previous_control_failures,
        "unchanged_rejected": unchanged_rejected,
        "survived_in_both": survived_in_both,
    }))
}

fn render_witness(witness: &Value) -> String {
    format!(
        "kind={} inputs={{{}}} confidence={} (witnesses={})",
        witness["kind"].as_str().unwrap_or("?"),
        witness["inputs"].as_str().unwrap_or(""),
        witness["confidence"].as_str().unwrap_or("?"),
        witness["witnesses"]
    )
}

fn render_human(report: &Value) -> String {
    let package = report["package"].as_str().unwrap_or("?");
    let target = report["target"].as_str().unwrap_or("?");
    let classification = report["mutation_classification"].as_str().unwrap_or("?");
    let label = match classification {
        "UNCHANGED" => "MUTATIONS UNCHANGED",
        "WEAKENED" => "MUTATIONS WEAKENED",
        "STRENGTHENED" => "MUTATIONS STRENGTHENED",
        "INCOMPARABLE" => "MUTATIONS INCOMPARABLE",
        "EVIDENCE_DOWNGRADED" => "MUTATION EVIDENCE DOWNGRADED",
        "EVIDENCE_STRENGTHENED" => "MUTATION EVIDENCE STRENGTHENED",
        other => other,
    };
    let mut out = String::new();
    if package == target || target.is_empty() {
        out.push_str(&format!("{package} — {label}\n"));
    } else {
        out.push_str(&format!("{package} ({target}) — {label}\n"));
    }
    out.push_str("contract relation: NOT_EVALUATED (mutation evidence only)\n");
    out.push_str(&format!(
        "previous: baseline={} proof_failures={}/{} survived={} errors={}\n",
        report["previous"]["baseline"].as_str().unwrap_or("?"),
        report["previous"]["proof_failures"],
        report["previous"]["semantic_total"],
        report["previous"]["survived"],
        report["previous"]["errors"],
    ));
    out.push_str(&format!(
        "current:  baseline={} proof_failures={}/{} survived={} errors={}\n",
        report["current"]["baseline"].as_str().unwrap_or("?"),
        report["current"]["proof_failures"],
        report["current"]["semantic_total"],
        report["current"]["survived"],
        report["current"]["errors"],
    ));
    let reasons = report["comparison"]["incomparable_reasons"]
        .as_array()
        .cloned()
        .unwrap_or_default();
    if !reasons.is_empty() {
        out.push_str("reports are not comparable:\n");
        for reason in reasons {
            out.push_str(&format!("  {}\n", reason.as_str().unwrap_or("?")));
        }
    }
    if report["plan_changed"].as_bool().unwrap_or(false) {
        out.push_str("mutant plan changed: comparison covers shared semantic mutant ids only\n");
        for (key, label) in [
            ("added_mutants", "added"),
            ("removed_mutants", "removed"),
            ("removed_rejected_mutants", "removed previously rejected"),
        ] {
            let ids = report[key].as_array().cloned().unwrap_or_default();
            if !ids.is_empty() {
                out.push_str(&format!(
                    "  {label}: {}\n",
                    ids.iter().filter_map(|v| v.as_str()).collect::<Vec<_>>().join(", ")
                ));
            }
        }
        let changed = report["plan"]["changed_mutants"].as_array().cloned().unwrap_or_default();
        if !changed.is_empty() {
            out.push_str(&format!(
                "  changed definition: {}\n",
                changed.iter().filter_map(|v| v.as_str()).collect::<Vec<_>>().join(", ")
            ));
        }
        let missing = report["plan"]["definition_missing_mutants"]
            .as_array()
            .cloned()
            .unwrap_or_default();
        if !missing.is_empty() {
            out.push_str(&format!(
                "  definition fingerprint missing (regenerate reports with current dp): {}\n",
                missing.iter().filter_map(|v| v.as_str()).collect::<Vec<_>>().join(", ")
            ));
        }
    }
    let lost = report["lost"].as_array().cloned().unwrap_or_default();
    if !lost.is_empty() {
        out.push_str(&format!(
            "{} previously rejected mutation(s) now survive:\n",
            lost.len()
        ));
        for item in &lost {
            out.push_str(&format!(
                "  {}: {} -> {}\n",
                item["id"].as_str().unwrap_or("?"),
                item["previous_status"].as_str().unwrap_or("?"),
                item["current_status"].as_str().unwrap_or("?")
            ));
            if let Some(description) = item["description"].as_str() {
                if !description.is_empty() {
                    out.push_str(&format!("    {description}\n"));
                }
            }
            if let Some(witness) = item.get("witness").filter(|v| !v.is_null()) {
                out.push_str(&format!("    witness: {}\n", render_witness(witness)));
            }
        }
    }
    let gained = report["gained"].as_array().cloned().unwrap_or_default();
    if !gained.is_empty() {
        out.push_str(&format!(
            "{} previously surviving mutation(s) are now rejected:\n",
            gained.len()
        ));
        for item in &gained {
            out.push_str(&format!(
                "  {}: {} -> {}\n",
                item["id"].as_str().unwrap_or("?"),
                item["previous_status"].as_str().unwrap_or("?"),
                item["current_status"].as_str().unwrap_or("?")
            ));
        }
    }
    let downgraded = report["downgraded"].as_array().cloned().unwrap_or_default();
    if !downgraded.is_empty() {
        out.push_str(&format!(
            "{} previously rejected mutation(s) now have weaker evidence:\n",
            downgraded.len()
        ));
        for item in &downgraded {
            out.push_str(&format!(
                "  {}: {} -> {}\n",
                item["id"].as_str().unwrap_or("?"),
                item["previous_evidence"].as_str().unwrap_or("?"),
                item["current_evidence"].as_str().unwrap_or("?")
            ));
            if let Some(witness) = item.get("previous_witness").filter(|v| !v.is_null()) {
                out.push_str(&format!("    previous witness: {}\n", render_witness(witness)));
            }
        }
    }
    let upgraded = report["upgraded"].as_array().cloned().unwrap_or_default();
    if !upgraded.is_empty() {
        out.push_str(&format!(
            "{} previously rejected mutation(s) now have stronger evidence:\n",
            upgraded.len()
        ));
        for item in &upgraded {
            out.push_str(&format!(
                "  {}: {} -> {}\n",
                item["id"].as_str().unwrap_or("?"),
                item["previous_evidence"].as_str().unwrap_or("?"),
                item["current_evidence"].as_str().unwrap_or("?")
            ));
        }
    }
    for (key, label) in [
        ("new_errors", "new infrastructure error(s)"),
        ("resolved_errors", "previous infrastructure error(s) resolved; baseline comparison is incomplete"),
        ("persisting_errors", "persisting infrastructure error(s)"),
    ] {
        let errors = report[key].as_array().cloned().unwrap_or_default();
        if !errors.is_empty() {
            out.push_str(&format!("{} {label}:\n", errors.len()));
            for item in &errors {
                out.push_str(&format!(
                    "  {}: {} -> {}\n",
                    item["id"].as_str().unwrap_or("?"),
                    item["previous_status"].as_str().unwrap_or("?"),
                    item["current_status"].as_str().unwrap_or("?")
                ));
            }
        }
    }
    for (key, label) in [
        ("control_failures", "equivalent control(s) failed"),
        ("previous_control_failures", "previous equivalent control(s) had failed"),
    ] {
        let controls = report[key].as_array().cloned().unwrap_or_default();
        if !controls.is_empty() {
            out.push_str(&format!("{} {label}:\n", controls.len()));
            for item in &controls {
                out.push_str(&format!(
                    "  {}: {} -> {}\n",
                    item["id"].as_str().unwrap_or("?"),
                    item["previous_status"].as_str().unwrap_or("?"),
                    item["current_status"].as_str().unwrap_or("?")
                ));
            }
        }
    }
    out
}

pub fn cmd_diff(args: &[String]) -> Result<(), String> {
    let (positional, _, switches) = crate::parse_flags(args);
    if positional.len() != 2 {
        return Err(
            "usage: dp diff <base-strength-report.json> <head-strength-report.json> [--json] [--strict]"
                .into(),
        );
    }
    let base_path = Path::new(&positional[0]);
    let head_path = Path::new(&positional[1]);
    let base: Value = serde_json::from_str(&read_text(base_path)?)
        .map_err(|e| format!("{}: {e}", base_path.display()))?;
    let head: Value = serde_json::from_str(&read_text(head_path)?)
        .map_err(|e| format!("{}: {e}", head_path.display()))?;
    for (path, report) in [(base_path, &base), (head_path, &head)] {
        let schema = report.get("schema").and_then(|v| v.as_str()).unwrap_or("");
        if !schema.starts_with("definitely-proved.strength.") {
            return Err(format!(
                "{}: expected definitely-proved.strength report, found {schema:?}",
                path.display()
            ));
        }
    }
    let report = compare_reports(&positional[0], &positional[1], &base, &head)?;
    if switches.iter().any(|s| s == "--json") {
        println!("{}", serde_json::to_string_pretty(&report).unwrap());
    } else {
        print!("{}", render_human(&report));
    }
    let strict = switches.iter().any(|s| s == "--strict");
    let lost = report["lost"].as_array().map(|v| v.len()).unwrap_or(0);
    let downgraded = report["downgraded"].as_array().map(|v| v.len()).unwrap_or(0);
    let errors = report["new_errors"].as_array().map(|v| v.len()).unwrap_or(0)
        + report["resolved_errors"].as_array().map(|v| v.len()).unwrap_or(0)
        + report["persisting_errors"].as_array().map(|v| v.len()).unwrap_or(0);
    let comparability_bad = !report["comparison"]["comparable"].as_bool().unwrap_or(false);
    let plan_changed = report["plan_changed"].as_bool().unwrap_or(false);
    let missing_definitions = report["plan"]["definition_missing_mutants"]
        .as_array()
        .map(|v| v.len())
        .unwrap_or(0);
    let control_failures = report["control_failures"]
        .as_array()
        .map(|v| v.len())
        .unwrap_or(0)
        + report["previous_control_failures"]
            .as_array()
            .map(|v| v.len())
            .unwrap_or(0);
    if lost > 0
        || downgraded > 0
        || errors > 0
        || control_failures > 0
        || comparability_bad
        || missing_definitions > 0
        || (strict && plan_changed)
    {
        use std::io::Write;
        let _ = std::io::stdout().flush();
        let mut reasons = Vec::new();
        if comparability_bad {
            reasons.push("reports are not comparable".to_string());
        }
        if lost > 0 {
            reasons.push(format!("{lost} mutation(s) no longer rejected"));
        }
        if downgraded > 0 {
            reasons.push(format!("{downgraded} rejection(s) lost evidence strength"));
        }
        if errors > 0 {
            reasons.push(format!("{errors} infrastructure error(s) in mutation runs"));
        }
        if control_failures > 0 {
            reasons.push(format!("{control_failures} equivalent control failure(s)"));
        }
        if missing_definitions > 0 {
            reasons.push(format!(
                "{missing_definitions} mutation definition fingerprint(s) missing"
            ));
        }
        if strict && plan_changed {
            reasons.push("mutant plan changed under --strict".to_string());
        }
        return Err(format!("diff check failed: {}", reasons.join("; ")));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn report(mutants: Vec<Value>) -> Value {
        json!({
            "schema": "definitely-proved.strength.v3",
            "package": "clamp",
            "target": "//:clamp",
            "baseline": {"status": "accepted"},
            "mutants": mutants
        })
    }

    fn row(id: &str, kind: &str, status: &str) -> Value {
        json!({
            "id": id,
            "kind": kind,
            "function": "clamp",
            "file": "src/lib.rt",
            "find": format!("find {id}"),
            "replace": format!("replace {id}"),
            "status": status,
            "category": status,
            "description": format!("desc {id}")
        })
    }

    #[test]
    fn classifies_weakened_strengthened_incomparable_and_unchanged() {
        let a = report(vec![
            row("m1", "semantic", "counterexample"),
            row("m2", "semantic", "counterexample"),
            row("control", "equivalent", "survived"),
        ]);
        let b = report(vec![
            row("m1", "semantic", "survived"),
            row("m2", "semantic", "counterexample"),
            row("control", "equivalent", "survived"),
        ]);
        let weakened = compare_reports("a.json", "b.json", &a, &b).unwrap();
        assert_eq!(weakened["mutation_classification"], "WEAKENED");
        assert_eq!(weakened["contract_classification"], "NOT_EVALUATED");
        assert_eq!(weakened["lost"].as_array().unwrap().len(), 1);

        let strengthened = compare_reports("b.json", "a.json", &b, &a).unwrap();
        assert_eq!(strengthened["mutation_classification"], "STRENGTHENED");
        assert_eq!(strengthened["gained"].as_array().unwrap().len(), 1);

        let c = report(vec![
            row("m1", "semantic", "survived"),
            row("m2", "semantic", "counterexample"),
            row("control", "equivalent", "survived"),
        ]);
        let d = report(vec![
            row("m1", "semantic", "counterexample"),
            row("m2", "semantic", "survived"),
            row("control", "equivalent", "survived"),
        ]);
        let incomparable = compare_reports("c.json", "d.json", &c, &d).unwrap();
        assert_eq!(incomparable["mutation_classification"], "INCOMPARABLE");
        assert_eq!(incomparable["lost"].as_array().unwrap().len(), 1);
        assert_eq!(incomparable["gained"].as_array().unwrap().len(), 1);

        let unchanged = compare_reports("a.json", "a.json", &a, &a).unwrap();
        assert_eq!(unchanged["mutation_classification"], "UNCHANGED");
    }

    #[test]
    fn carries_witness_from_base_report_for_lost_mutant() {
        let mut witness_row = row("inside_returns_low", "semantic", "counterexample");
        witness_row["witnesses"] = json!([{
            "kind": "concrete_input",
            "inputs": {"low": "0", "value": "1", "high": "1"},
            "witness_confidence": "verifier_confirmed",
            "verifier_caveat": false,
            "preconditions_validated": false,
            "independently_replayed": false
        }]);
        let base = report(vec![witness_row]);
        let head = report(vec![row("inside_returns_low", "semantic", "survived")]);
        let diff = compare_reports("base.json", "head.json", &base, &head).unwrap();
        let witness = &diff["lost"][0]["witness"];
        assert_eq!(witness["kind"], "concrete_input");
        assert_eq!(witness["confidence"], "verifier_confirmed");
        assert!(witness["inputs"].as_str().unwrap().contains("value=1"));
    }

    #[test]
    fn changed_plan_and_new_errors_are_incomparable() {
        let base = report(vec![row("m1", "semantic", "counterexample")]);
        let head_plan = report(vec![row("m2", "semantic", "counterexample")]);
        let plan = compare_reports("base.json", "head.json", &base, &head_plan).unwrap();
        assert_eq!(plan["mutation_classification"], "INCOMPARABLE");
        assert_eq!(plan["plan_changed"], true);

        let head_error = report(vec![row("m1", "semantic", "compile_error")]);
        let error = compare_reports("base.json", "head.json", &base, &head_error).unwrap();
        assert_eq!(error["mutation_classification"], "INCOMPARABLE");
        assert_eq!(error["new_errors"].as_array().unwrap().len(), 1);
    }

    #[test]
    fn infrastructure_errors_never_pass_as_unchanged_or_strengthened() {
        let survived = report(vec![row("m1", "semantic", "survived")]);
        let timeout = report(vec![row("m1", "semantic", "timeout")]);
        let survived_to_timeout = compare_reports("base.json", "head.json", &survived, &timeout).unwrap();
        assert_eq!(survived_to_timeout["mutation_classification"], "INCOMPARABLE");
        assert_eq!(survived_to_timeout["new_errors"].as_array().unwrap().len(), 1);
        assert_eq!(survived_to_timeout["current"]["survived"], 0);
        assert_eq!(survived_to_timeout["current"]["errors"], 1);

        let counterexample = report(vec![row("m1", "semantic", "counterexample")]);
        let timeout_to_counterexample =
            compare_reports("base.json", "head.json", &timeout, &counterexample).unwrap();
        assert_eq!(timeout_to_counterexample["mutation_classification"], "INCOMPARABLE");
        assert_eq!(timeout_to_counterexample["resolved_errors"].as_array().unwrap().len(), 1);
        assert!(timeout_to_counterexample["gained"].as_array().unwrap().is_empty());

        let downgraded = report(vec![row("m1", "semantic", "proof_inconclusive")]);
        let downgrade =
            compare_reports("base.json", "head.json", &counterexample, &downgraded).unwrap();
        assert_eq!(downgrade["mutation_classification"], "EVIDENCE_DOWNGRADED");
        assert_eq!(downgrade["downgraded"].as_array().unwrap().len(), 1);
        assert_eq!(downgrade["unchanged_rejected"], 0);

        let rejected = report(vec![row("m1", "semantic", "proof_rejected")]);
        let inconclusive = report(vec![row("m1", "semantic", "proof_inconclusive")]);
        let no_hierarchy = compare_reports("base.json", "head.json", &rejected, &inconclusive).unwrap();
        assert_eq!(no_hierarchy["mutation_classification"], "UNCHANGED");
        assert!(no_hierarchy["downgraded"].as_array().unwrap().is_empty());
    }

    #[test]
    fn detects_counterexample_confidence_downgrade() {
        let mut confirmed = row("m1", "semantic", "counterexample");
        confirmed["witnesses"] = json!([{"witness_confidence": "verifier_confirmed"}]);
        let mut candidate = row("m1", "semantic", "counterexample");
        candidate["witnesses"] = json!([{"witness_confidence": "candidate"}]);
        let diff = compare_reports(
            "base.json",
            "head.json",
            &report(vec![confirmed]),
            &report(vec![candidate]),
        )
        .unwrap();
        assert_eq!(diff["mutation_classification"], "EVIDENCE_DOWNGRADED");
        assert_eq!(diff["downgraded"][0]["previous_evidence"], "counterexample_confirmed");
        assert_eq!(diff["downgraded"][0]["current_evidence"], "counterexample_candidate");
    }

    #[test]
    fn missing_definition_fingerprint_is_incomparable_not_unchanged() {
        let legacy = |status: &str| {
            json!({
                "schema": "definitely-proved.strength.v3",
                "package": "clamp",
                "target": "//:clamp",
                "baseline": {"status": "accepted"},
                "mutants": [{
                    "id": "m1",
                    "kind": "semantic",
                    "function": "clamp",
                    "file": "src/lib.rt",
                    "status": status,
                    "category": status
                }]
            })
        };
        let base = legacy("counterexample");
        let head = legacy("counterexample");
        let diff = compare_reports("base.json", "head.json", &base, &head).unwrap();
        assert_eq!(diff["mutation_classification"], "INCOMPARABLE");
        assert_eq!(diff["plan_changed"], true);
        assert_eq!(
            diff["plan"]["definition_missing_mutants"],
            json!(["m1"])
        );
    }

    #[test]
    fn detects_changed_mutation_definition_and_incomparable_reports() {
        let mut base_row = row("m1", "semantic", "counterexample");
        base_row["function"] = json!("clamp");
        base_row["file"] = json!("src/lib.rt");
        base_row["find"] = json!("a");
        base_row["replace"] = json!("b");
        let mut head_row = base_row.clone();
        head_row["replace"] = json!("c");
        let base = report(vec![base_row]);
        let head = report(vec![head_row]);
        let changed = compare_reports("base.json", "head.json", &base, &head).unwrap();
        assert_eq!(changed["plan_changed"], true);
        assert_eq!(changed["plan"]["changed_mutants"], json!(["m1"]));
        assert_eq!(changed["mutation_classification"], "INCOMPARABLE");

        let mut other_target = base.clone();
        other_target["target"] = json!("//:other");
        let target = compare_reports("base.json", "head.json", &base, &other_target).unwrap();
        assert_eq!(target["comparison"]["comparable"], false);
        assert_eq!(target["mutation_classification"], "INCOMPARABLE");

        let mut other_toolchain = base.clone();
        other_toolchain["compiler"] = json!({"rattle_commit": "deadbeef"});
        let mut base_toolchain = base.clone();
        base_toolchain["compiler"] = json!({"rattle_commit": "cafebabe"});
        let toolchain =
            compare_reports("base.json", "head.json", &base_toolchain, &other_toolchain).unwrap();
        assert_eq!(toolchain["comparison"]["comparable"], false);
        assert_eq!(toolchain["mutation_classification"], "INCOMPARABLE");
    }
    #[test]
    fn equivalent_control_failure_blocks_unchanged_classification() {
        let base = report(vec![
            row("m1", "semantic", "counterexample"),
            row("control", "equivalent", "survived"),
        ]);
        let head = report(vec![
            row("m1", "semantic", "counterexample"),
            row("control", "equivalent", "proof_inconclusive"),
        ]);
        let diff = compare_reports("base.json", "head.json", &base, &head).unwrap();
        assert_eq!(diff["mutation_classification"], "INCOMPARABLE");
        assert_eq!(diff["control_failures"].as_array().unwrap().len(), 1);
        assert_eq!(diff["control_failures"][0]["id"], "control");
        assert!(diff["lost"].as_array().unwrap().is_empty());

        let recovered = compare_reports("base.json", "head.json", &head, &base).unwrap();
        assert_eq!(recovered["mutation_classification"], "INCOMPARABLE");
        assert_eq!(recovered["previous_control_failures"].as_array().unwrap().len(), 1);
    }
}
