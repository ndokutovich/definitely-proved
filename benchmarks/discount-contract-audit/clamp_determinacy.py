#!/usr/bin/env python3
"""Portability check: run the same determinacy analysis on the six clamp contracts.

Domain: u32 low, value, high, result with low <= high.
Contracts: A_exact, B_bounds, C_lower_bound, D_terminates, E_upper_bound, F_almost_exact.
Uses the shared solver/model/relation helpers from smt_common.

Run: PYTHONPATH=... python clamp_determinacy.py [output.json]
"""
import json
import sys
import time
from itertools import combinations
from pathlib import Path

import z3

from smt_common import check_pair_relation, model_int, solve_checked

ROOT = Path(__file__).resolve().parent
MAX_U32 = 2**32 - 1
NAMES = ["A_exact", "B_bounds", "C_lower_bound", "D_terminates", "E_upper_bound", "F_almost_exact"]


def pre(low, value, high):
    return z3.And(
        low >= 0, low <= MAX_U32,
        value >= 0, value <= MAX_U32,
        high >= 0, high <= MAX_U32,
        low <= high,
    )


def clamp_spec(low, value, high):
    return z3.If(value < low, low, z3.If(high < value, high, value))


def post(name, low, value, high, result):
    bounded = z3.And(result >= 0, result <= MAX_U32)
    if name == "A_exact":
        return z3.And(bounded, result == clamp_spec(low, value, high))
    if name == "B_bounds":
        return z3.And(result >= low, result <= high)
    if name == "C_lower_bound":
        return z3.And(bounded, result >= low)
    if name == "D_terminates":
        return bounded
    if name == "E_upper_bound":
        return z3.And(result >= 0, result <= high)
    if name == "F_almost_exact":
        return z3.And(bounded, z3.Implies(value != 42, result == clamp_spec(low, value, high)))
    raise ValueError(name)


def ambiguity(name, timeout_ms):
    low, value, high, r1, r2 = z3.Ints("low value high r1 r2")
    solver = z3.Solver()
    solver.add(pre(low, value, high))
    solver.add(post(name, low, value, high, r1))
    solver.add(post(name, low, value, high, r2))
    solver.add(r1 != r2)
    status, model = solve_checked(solver, timeout_ms)
    out = {"status": status, "determinacy": "AMBIGUOUS" if status == "sat" else (
        "DETERMINISTIC" if status == "unsat" else "UNKNOWN")}
    if status == "sat":
        out["witness"] = {
            "low": model_int(model, low), "value": model_int(model, value),
            "high": model_int(model, high),
            "result1": model_int(model, r1), "result2": model_int(model, r2),
        }
    return out


def allowed_set(name, low_v, value_v, high_v, timeout_ms):
    low, value, high, result = z3.Ints("low value high result")
    solver = z3.Solver()
    solver.add(pre(low, value, high), low == low_v, value == value_v, high == high_v)
    solver.add(post(name, low, value, high, result))
    result_var = z3.Int("allowed_result")
    constraints = [pre(low, value, high), low == low_v, value == value_v, high == high_v,
                   post(name, low, value, high, result_var)]
    opt = z3.Optimize()
    opt.set("timeout", timeout_ms)
    opt.add(constraints)
    min_handle = opt.minimize(result_var)
    status_min = opt.check()
    if status_min == z3.unknown:
        return {"status": "unknown", "low": low_v, "value": value_v, "high": high_v}
    min_model = opt.model()
    min_value = model_int(min_model, result_var)
    opt = z3.Optimize()
    opt.set("timeout", timeout_ms)
    opt.add(constraints)
    max_handle = opt.maximize(result_var)
    status_max = opt.check()
    if status_max == z3.unknown:
        return {"status": "unknown", "low": low_v, "value": value_v, "high": high_v}
    max_value = model_int(opt.model(), result_var)
    # Verify there is no gap: every integer between min and max satisfies the contract.
    gap_result = z3.Int("gap_result")
    gap_solver = z3.Solver()
    gap_solver.add(constraints[0], constraints[1], constraints[2], constraints[3])
    gap_solver.add(gap_result >= min_value, gap_result <= max_value,
                   z3.Not(post(name, low, value, high, gap_result)))
    gap_status, gap_model = solve_checked(gap_solver, timeout_ms)
    if gap_status == "sat":
        return {
            "status": "gapped",
            "low": low_v, "value": value_v, "high": high_v,
            "min": min_value, "max": max_value,
            "gap_witness": model_int(gap_model, gap_result),
        }
    if gap_status == "unknown":
        return {"status": "unknown_gap_check", "low": low_v, "value": value_v, "high": high_v,
                "min": min_value, "max": max_value}
    count = max_value - min_value + 1
    out = {
        "status": "ok",
        "low": low_v, "value": value_v, "high": high_v,
        "min": min_value, "max": max_value, "count": count,
        "interval_complete_checked": True,
    }
    if count == 1:
        out["allowed"] = [min_value]
    return out


def main():
    started = time.time()
    timeout_ms = int(sys.argv[2]) if len(sys.argv) > 2 else 10000
    out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "clamp_determinacy.json"
    determinacy = {name: ambiguity(name, timeout_ms) for name in NAMES}
    inputs = [(0, 1, 1), (0, 42, 42), (0, 0, 0), (0, 5, 10)]
    allowed = {name: {f"{lo},{v},{hi}": allowed_set(name, lo, v, hi, timeout_ms)
                      for lo, v, hi in inputs}
               for name in NAMES}
    pairs = []
    low, value, high, result = z3.Ints("low value high result")
    base = [pre(low, value, high), result >= 0, result <= MAX_U32]
    for old, new in combinations(NAMES, 2):
        classification, status_new, _, status_old, _ = check_pair_relation(
            base,
            post(old, low, value, high, result),
            post(new, low, value, high, result),
            timeout_ms,
        )
        pairs.append({
            "old": old, "new": new, "classification": classification,
            "new_allows_old_forbidden": status_new,
            "old_allows_new_forbidden": status_old,
        })
    output = {
        "schema": "definitely-proved.clamp-determinacy.v1",
        "tool": f"z3 {z3.get_version_string()}",
        "domain": "u32 low, value, high, result with low <= high",
        "analyzer": "smt_common (shared with discount-contract-audit)",
        "determinacy": determinacy,
        "allowed_results": allowed,
        "pair_comparisons": pairs,
        "elapsed_seconds": round(time.time() - started, 2),
    }
    out_path.write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {out_path} in {output['elapsed_seconds']}s")
    for name in NAMES:
        print(name, determinacy[name]["determinacy"],
              {k: (v.get("count"), v.get("allowed")) for k, v in allowed[name].items()
               if k in ("0,1,1", "0,42,42")})
    for pair in pairs:
        print(pair["old"], "->", pair["new"], pair["classification"])


if __name__ == "__main__":
    main()
