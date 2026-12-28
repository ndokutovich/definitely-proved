#!/usr/bin/env python3
"""Independently replay concrete clamp witnesses in native Python.

Rattle gave witness inputs (low, value, high) for failing goals. This script evaluates the
mutated clamp implementation and the contract predicate directly in Python, without Rattle or
the verifier, and checks that the reported witness really violates that variant's contract.

Run: python verify_witnesses.py [--out FILE] [FILE_OR_DIR ...]
Default inputs: results/*.json; default output: witness_replay.json.
"""
import argparse
import json
from pathlib import Path

MAX = 2**32 - 1
ROOT = Path(__file__).resolve().parent
VARIANTS = ["A_exact", "B_bounds", "C_lower_bound", "D_terminates", "E_upper_bound", "F_almost_exact"]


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
    if mutant_id == "value_42_returns_low":
        return low if value == 42 else clamp(low, value, high)
    if mutant_id == "value_42_bypasses_clamping":
        return value if value == 42 else clamp(low, value, high)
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
    if variant == "F_almost_exact":
        return value == 42 or result == clamp(low, value, high)
    raise ValueError(f"unknown variant {variant}")


def report_paths(inputs):
    paths = []
    for item in inputs:
        path = Path(item)
        if path.is_dir():
            paths.extend(sorted(path.glob("*.json")))
        else:
            paths.append(path)
    return paths


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out")
    parser.add_argument("inputs", nargs="*")
    args = parser.parse_args()
    inputs = args.inputs or [str(ROOT / "results")]
    out_path = Path(args.out) if args.out else ROOT / "witness_replay.json"
    entries = []
    verified = 0
    skipped = 0
    for report_path in report_paths(inputs):
        variant = report_path.stem
        report = json.loads(report_path.read_text(encoding="utf-8"))
        for mutant in report.get("mutants", []):
            for witness in mutant.get("witnesses", []):
                inputs_map = witness.get("inputs") or {}
                if witness.get("kind") != "concrete_input" or not all(k in inputs_map for k in ("low", "value", "high")):
                    skipped += 1
                    continue
                low, value, high = (int(inputs_map[k]) for k in ("low", "value", "high"))
                result = mutant_value(mutant["id"], low, value, high)
                holds = contract_holds(variant, low, value, high, result)
                assert 0 <= low <= MAX and 0 <= value <= MAX and 0 <= high <= MAX and low <= high
                assert not holds, (variant, mutant["id"], inputs_map, result)
                accepted_by = [
                    name
                    for name in VARIANTS
                    if name != variant and contract_holds(name, low, value, high, result)
                ]
                verified += 1
                entries.append({
                    "report": f"{report_path.parent.name}/{report_path.name}",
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
        "method": "independent Python model of the clamp implementation and contract predicates; hand-written method, no Rattle/tactic/compiler code involved",
        "summary": {"verified": verified, "skipped_non_concrete": skipped},
        "entries": entries,
    }
    out_path.write_text(json.dumps(output, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(output["summary"]))
    for entry in entries:
        print(entry["report"], entry["variant"], entry["mutant"], entry["inputs"], "->", entry["replayed_result"],
              "accepted_by", entry["accepted_by_weaker_contracts"])
    print(f"wrote {out_path}")


if __name__ == "__main__":
    main()
