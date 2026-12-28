use crate::util::read_text;
use serde_json::{json, Value};
use std::path::Path;

const PROOF_FAILURE_STATUSES: &[&str] = &["counterexample", "proof_rejected", "proof_inconclusive"];
const INFRA_STATUSES: &[&str] = &["compile_error", "timeout", "tool_error"];

fn caught(status: &str) -> bool {
    PROOF_FAILURE_STATUSES.contains(&status)
}

fn infra_error(status: &str) -> bool {
    INFRA_STATUSES.contains(&status)
}

fn mutant_map(report: &Value) -> Result<std::collections::BTreeMap<String, Value>, String> {
    let mutants = report
        .get("mutants")
        .and_then(|v| v.as_array())
        .ok_or_else(|| "strength report has no mutants array".to_string())?;
    let mut map = std::collections::BTreeMap::new();
    for mutant in mutants {
        let id = mutant
            .get("id")
            .and_then(|v| v.as_str())
            .ok_or_else(|| "strength mutant is missing id".to_string())?;
        map.insert(id.to_string(), mutant.clone());
    }
    Ok(map)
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

    let semantic = |map: &std::collections::BTreeMap<String, Value>| -> std::collections::BTreeSet<String> {
        map.iter()
            .filter(|(_, row)| row.get("kind").and_then(|v| v.as_str()).unwrap_or("semantic") != "equivalent")
            .map(|(id, _)| id.clone())
            .collect()
    };
    let base_ids = semantic(&base_mutants);
    let head_ids = semantic(&head_mutants);
    let plan_changed = base_ids != head_ids;

    let mut lost = Vec::new();
    let mut gained = Vec::new();
    let mut new_errors = Vec::new();
    let mut unchanged_rejected = 0usize;
    let mut survived_in_both = 0usize;

    for id in base_ids.intersection(&head_ids) {
        let base_row = &base_mutants[id];
        let head_row = &head_mutants[id];
        let base_status = base_row.get("status").and_then(|v| v.as_str()).unwrap_or("?");
        let head_status = head_row.get("status").and_then(|v| v.as_str()).unwrap_or("?");
        let base_caught = caught(base_status);
        let head_caught = caught(head_status);
        if base_caught && head_caught {
            unchanged_rejected += 1;
        } else if !base_caught && !head_caught {
            if base_status == "survived" && head_status == "survived" {
                survived_in_both += 1;
            }
        } else if base_caught && !head_caught {
            if infra_error(head_status) {
                new_errors.push(json!({
                    "id": id,
                    "description": head_row.get("description").cloned().unwrap_or(Value::Null),
                    "previous_status": base_status,
                    "current_status": head_status,
                    "reason": head_row.get("reason").cloned().unwrap_or(Value::Null),
                }));
            } else {
                lost.push(json!({
                    "id": id,
                    "description": head_row.get("description").cloned().unwrap_or(Value::Null),
                    "previous_status": base_status,
                    "previous_category": base_row.get("category").cloned().unwrap_or(Value::Null),
                    "current_status": head_status,
                    "witness": witness_summary(base_row),
                }));
            }
        } else if !base_caught && head_caught {
            gained.push(json!({
                "id": id,
                "description": head_row.get("description").cloned().unwrap_or(Value::Null),
                "previous_status": base_status,
                "current_status": head_status,
                "current_category": head_row.get("category").cloned().unwrap_or(Value::Null),
            }));
        }
    }

    let classification = if plan_changed || !new_errors.is_empty() {
        "INCOMPARABLE"
    } else if !lost.is_empty() && !gained.is_empty() {
        "INCOMPARABLE"
    } else if !lost.is_empty() {
        "WEAKENED"
    } else if !gained.is_empty() {
        "STRENGTHENED"
    } else {
        "UNCHANGED"
    };
    let base_rejected = base_ids
        .iter()
        .filter(|id| caught(base_mutants[*id].get("status").and_then(|v| v.as_str()).unwrap_or("?")))
        .count();
    let head_rejected = head_ids
        .iter()
        .filter(|id| caught(head_mutants[*id].get("status").and_then(|v| v.as_str()).unwrap_or("?")))
        .count();

    let package = head
        .get("crate")
        .and_then(|v| v.as_str())
        .map(|v| json!(v))
        .or_else(|| head.get("package").cloned())
        .or_else(|| base.get("crate").and_then(|v| v.as_str()).map(|v| json!(v)))
        .or_else(|| base.get("package").cloned())
        .unwrap_or(Value::Null);
    Ok(json!({
        "schema": "definitely-proved.diff.v1",
        "package": package,
        "target": head.get("target").cloned().or_else(|| base.get("target").cloned()).unwrap_or(Value::Null),
        "base": base_path,
        "head": head_path,
        "classification": classification,
        "plan_changed": plan_changed,
        "added_mutants": head_ids.difference(&base_ids).cloned().collect::<Vec<_>>(),
        "removed_mutants": base_ids.difference(&head_ids).cloned().collect::<Vec<_>>(),
        "previous": {
            "baseline": base.pointer("/baseline/status").cloned().unwrap_or(Value::Null),
            "semantic_total": base_ids.len(),
            "proof_failures": base_rejected,
            "survived": base_ids.len() - base_rejected,
        },
        "current": {
            "baseline": head.pointer("/baseline/status").cloned().unwrap_or(Value::Null),
            "semantic_total": head_ids.len(),
            "proof_failures": head_rejected,
            "survived": head_ids.len() - head_rejected,
        },
        "lost": lost,
        "gained": gained,
        "new_errors": new_errors,
        "unchanged_rejected": unchanged_rejected,
        "survived_in_both": survived_in_both,
    }))
}

fn render_human(report: &Value) -> String {
    let package = report["package"].as_str().unwrap_or("?");
    let target = report["target"].as_str().unwrap_or("?");
    let classification = report["classification"].as_str().unwrap_or("?");
    let mut out = String::new();
    if package == target || target.is_empty() {
        out.push_str(&format!("{package} — CONTRACT {classification}\n"));
    } else {
        out.push_str(&format!("{package} ({target}) — CONTRACT {classification}\n"));
    }
    out.push_str(&format!(
        "previous: baseline={} proof_failures={}/{}\n",
        report["previous"]["baseline"].as_str().unwrap_or("?"),
        report["previous"]["proof_failures"],
        report["previous"]["semantic_total"]
    ));
    out.push_str(&format!(
        "current:  baseline={} proof_failures={}/{}\n",
        report["current"]["baseline"].as_str().unwrap_or("?"),
        report["current"]["proof_failures"],
        report["current"]["semantic_total"]
    ));
    if report["plan_changed"].as_bool().unwrap_or(false) {
        out.push_str("mutant plan changed: comparison is on shared semantic mutant ids only\n");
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
                out.push_str(&format!(
                    "    witness: kind={} inputs={{{}}} confidence={} (witnesses={})\n",
                    witness["kind"].as_str().unwrap_or("?"),
                    witness["inputs"].as_str().unwrap_or(""),
                    witness["confidence"].as_str().unwrap_or("?"),
                    witness["witnesses"]
                ));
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
    let errors = report["new_errors"].as_array().cloned().unwrap_or_default();
    if !errors.is_empty() {
        out.push_str(&format!(
            "{} newly surviving mutation run(s) ended in infrastructure/build error:\n",
            errors.len()
        ));
        for item in &errors {
            out.push_str(&format!(
                "  {}: {} -> {}\n",
                item["id"].as_str().unwrap_or("?"),
                item["previous_status"].as_str().unwrap_or("?"),
                item["current_status"].as_str().unwrap_or("?")
            ));
        }
    }
    out
}

pub fn cmd_diff(args: &[String]) -> Result<(), String> {
    let (positional, _, switches) = crate::parse_flags(args);
    if positional.len() != 2 {
        return Err("usage: dp diff <base-strength-report.json> <head-strength-report.json> [--json]".into());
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
    let lost = report["lost"].as_array().map(|v| v.len()).unwrap_or(0);
    let errors = report["new_errors"].as_array().map(|v| v.len()).unwrap_or(0);
    if lost > 0 || errors > 0 {
        use std::io::Write;
        let _ = std::io::stdout().flush();
        return Err(format!(
            "contract regression detected: {lost} mutation(s) no longer rejected, {errors} new error(s)"
        ));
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
        assert_eq!(weakened["classification"], "WEAKENED");
        assert_eq!(weakened["lost"].as_array().unwrap().len(), 1);

        let strengthened = compare_reports("b.json", "a.json", &b, &a).unwrap();
        assert_eq!(strengthened["classification"], "STRENGTHENED");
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
        assert_eq!(incomparable["classification"], "INCOMPARABLE");
        assert_eq!(incomparable["lost"].as_array().unwrap().len(), 1);
        assert_eq!(incomparable["gained"].as_array().unwrap().len(), 1);

        let unchanged = compare_reports("a.json", "a.json", &a, &a).unwrap();
        assert_eq!(unchanged["classification"], "UNCHANGED");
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
        assert_eq!(plan["classification"], "INCOMPARABLE");
        assert_eq!(plan["plan_changed"], true);

        let head_error = report(vec![row("m1", "semantic", "compile_error")]);
        let error = compare_reports("base.json", "head.json", &base, &head_error).unwrap();
        assert_eq!(error["classification"], "INCOMPARABLE");
        assert_eq!(error["new_errors"].as_array().unwrap().len(), 1);
    }
}
