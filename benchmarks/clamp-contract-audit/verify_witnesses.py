#!/usr/bin/env python3
"""Independently replay concrete clamp witnesses in native Python.

Rattle gave witness inputs (low, value, high) for failing goals. This script evaluates the
mutated clamp implementation and the contract predicate directly in Python, without Rattle or
the verifier, and checks that the reported witness really violates that variant's contract.
"""
import json
from pathlib import Path

MAX = 2**32 - 1
ROOT = Path(__file__).resolve().parent


def clamp(low, value, high):
    if value < low:
        return low
    if value > high:
        return high
    return value


def mutant_value(mutant_id, low, value, high):
    if mutant_id == "low_branch_returns_high":
        return high if value < low else clamp(low, value, high)
    if mutant_id == "high_branch_returns_low":
        return low if value > high else clamp(low, value, high)
    if mutant_id == "inside_returns_low":
        if value < low:
            return low
        if value > high:
            return high
        return low
    if mutant_id == "low_branch_returns_value":
        return value if value < low else clamp(low, value, high)
    if mutant_id == "high_branch_returns_value":
        return value if value > high else clamp(low, value, high)
    if mutant_id == "equivalent_swap_low_comparison":
        return high if low > value else clamp(low, value, high)
    raise ValueError(f"unknown mutant {mutant_id}")


def contract_holds(variant, low, value, high, result):
    if variant == "A_exact":
        return result == clamp(low, value, high)
    if variant == "B_bounds":
        return low <= result <= high
    if variant == "C_lower_bound":
        return low <= result
    if variant == "D_terminates":
        return result <= MAX
    if variant == "E_upper_bound":
        return result <= high
    raise ValueError(f"unknown variant {variant}")


def main():
    entries = []
    verified = 0
    skipped = 0
    for report_path in sorted((ROOT / "results").glob("*.json")):
        variant = report_path.stem
        report = json.loads(report_path.read_text(encoding="utf-8"))
        for mutant in report.get("mutants", []):
            for witness in mutant.get("witnesses", []):
                inputs = witness.get("inputs") or {}
                if witness.get("kind") != "concrete_input" or not all(k in inputs for k in ("low", "value", "high")):
                    skipped += 1
                    continue
                low, value, high = (int(inputs[k]) for k in ("low", "value", "high"))
                result = mutant_value(mutant["id"], low, value, high)
                holds = contract_holds(variant, low, value, high, result)
                assert 0 <= low <= MAX and 0 <= value <= MAX and 0 <= high <= MAX and low <= high
                assert not holds, (variant, mutant["id"], inputs, result)
                accepted_by = [
                    name
                    for name in ["B_bounds", "C_lower_bound", "D_terminates", "E_upper_bound"]
                    if name != variant and contract_holds(name, low, value, high, result)
                ]
                verified += 1
                entries.append({
                    "variant": variant,
                    "mutant": mutant["id"],
                    "inputs": {"low": low, "value": value, "high": high},
                    "replayed_result": result,
                    "contract_holds": holds,
                    "verifier_witness_confidence": witness.get("witness_confidence"),
                    "accepted_by_weaker_contracts": accepted_by,
                    "independently_replayed": True,
                })
    output = {
        "schema": "definitely-proved.witness-replay.v1",
        "method": "native Python evaluation of the clamp implementation and contract predicates; no Rattle/tactic/verifier involved",
        "summary": {"verified": verified, "skipped_non_concrete": skipped},
        "entries": entries,
    }
    out = ROOT / "witness_replay.json"
    out.write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(output["summary"]))
    for entry in entries:
        print(entry["variant"], entry["mutant"], entry["inputs"], "->", entry["replayed_result"],
              "accepted_by", entry["accepted_by_weaker_contracts"])
    print(f"wrote {out}")


if __name__ == "__main__":
    main()
