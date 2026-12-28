#!/usr/bin/env python3
"""Direct SMT comparison of the clamp contract variants A-F.

Queries, for each ordered pair (old, new) under the shared precondition
`0 <= low,value,high,result < 2^32` and `low <= high`:

  new_extra = SAT(requires & new & not old)   # new permits something old forbids
  old_extra = SAT(requires & old & not new)   # old permits something new forbids

Results:
  both unsat  -> EQUIVALENT
  new sat, old unsat -> WEAKENED (new is weaker)
  old sat, new unsat -> STRENGTHENED (new is stronger)
  both sat -> INCOMPARABLE
  unknown/timeout -> UNKNOWN

Run: python smt_compare.py [output.json]
Requires the `z3-solver` Python package (not a repository dependency).
"""
import json
import sys
from pathlib import Path

try:
    import z3
except ImportError:
    raise SystemExit("z3-solver is required: python -m pip install z3-solver")

MAX = 2**32 - 1


def clamp_spec(low, value, high):
    return z3.If(value < low, low, z3.If(high < value, high, value))


def contracts(low, value, high, result):
    return {
        "A_exact": result == clamp_spec(low, value, high),
        "B_bounds": z3.And(low <= result, result <= high),
        "C_lower_bound": low <= result,
        "D_terminates": result <= MAX,
        "E_upper_bound": result <= high,
        "F_almost_exact": z3.Implies(value != 42, result == clamp_spec(low, value, high)),
    }


def model_values(model, names):
    values = {}
    for name in names:
        value = model.eval(names[name], model_completion=True)
        try:
            values[name] = str(value.as_long())
        except Exception:
            values[name] = str(value)
    return values


def compare(old_name, new_name, names, pre):
    solver_new = z3.Solver()
    solver_new.set("timeout", 5000)
    solver_new.add(pre)
    solver_new.add(contracts_cur[new_name])
    solver_new.add(z3.Not(contracts_cur[old_name]))
    new_check = solver_new.check()
    new_extra = new_check == z3.sat
    new_model = model_values(solver_new.model(), names) if new_extra else None

    solver_old = z3.Solver()
    solver_old.set("timeout", 5000)
    solver_old.add(pre)
    solver_old.add(contracts_cur[old_name])
    solver_old.add(z3.Not(contracts_cur[new_name]))
    old_check = solver_old.check()
    old_extra = old_check == z3.sat
    old_model = model_values(solver_old.model(), names) if old_extra else None

    if new_check == z3.unknown or old_check == z3.unknown:
        classification = "UNKNOWN"
    elif not new_extra and not old_extra:
        classification = "EQUIVALENT"
    elif new_extra and not old_extra:
        classification = "WEAKENED"
    elif old_extra and not new_extra:
        classification = "STRENGTHENED"
    else:
        classification = "INCOMPARABLE"
    return {
        "old": old_name,
        "new": new_name,
        "classification": classification,
        "new_allows_old_forbidden": {
            "sat": new_extra,
            "model": new_model,
        },
        "old_allows_new_forbidden": {
            "sat": old_extra,
            "model": old_model,
        },
    }


low = z3.Int("low")
value = z3.Int("value")
high = z3.Int("high")
result = z3.Int("result")
names = {"low": low, "value": value, "high": high, "result": result}
pre = z3.And(
    low >= 0, low <= MAX,
    value >= 0, value <= MAX,
    high >= 0, high <= MAX,
    result >= 0, result <= MAX,
    low <= high,
)
contracts_cur = contracts(low, value, high, result)
order = ["A_exact", "B_bounds", "C_lower_bound", "D_terminates", "E_upper_bound", "F_almost_exact"]
pairs = []
for i, old in enumerate(order):
    for new in order[i + 1:]:
        pairs.append(compare(old, new, names, pre))

output = {
    "schema": "definitely-proved.contract-smt.v1",
    "tool": f"z3 {z3.get_version_string()}",
    "domain": "u32 low, value, high, result; shared precondition low <= high",
    "variants": {
        "A_exact": "result == if value < low then low else if high < value then high else value",
        "B_bounds": "low <= result and result <= high",
        "C_lower_bound": "low <= result",
        "D_terminates": "result <= 4294967295 (tautology for u32)",
        "E_upper_bound": "result <= high",
        "F_almost_exact": "value != 42 -> result == if value < low then low else if high < value then high else value",
    },
    "comparisons": pairs,
}
out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("smt_results.json")
out.write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
for item in pairs:
    print(f"{item['old']} -> {item['new']}: {item['classification']}")
    if item["new_allows_old_forbidden"]["sat"]:
        print("  new allows old-forbidden:", item["new_allows_old_forbidden"]["model"])
    if item["old_allows_new_forbidden"]["sat"]:
        print("  old allows new-forbidden:", item["old_allows_new_forbidden"]["model"])
print(f"wrote {out}")
