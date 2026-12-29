#!/usr/bin/env python3
"""SMT audit of discount contracts A-G: satisfiability, exact allowed result sets,
determinacy/underspecification, pairwise contract relations, and implementation checks.

Domain (fixed before results):
  price: u32, percent: u32, result: u64, 0 <= percent <= 100.
  Integers are mathematical (Z3 Int) with explicit u32/u64 range constraints.

Contracts:
  A_exact        result == price - floor(price * percent / 100)
  B_alternative  result == floor(price * (100 - percent) / 100)
  C_bounds       0 <= result <= price
  D_endpoints    C + result(percent=0)=price + result(percent=100)=0
  E_monotonic    D + result non-increasing as percent increases
  F_rounding     E + |100*result - price*(100-percent)| < 100
  G_wrong_exact  result == floor(price * percent / 100)   (wrong intent, deterministic)

For A-D and G the contract is pointwise (one input, one result). For E/F the contract
constrains a family f[0..100] at a fixed price: E adds monotonicity, F adds the exact
integer rounding bound. All pairwise comparisons involving E/F model that family.

Run: PYTHONPATH=... python smt_audit.py [output.json]
"""
import json
import sys
import time
from itertools import permutations
from pathlib import Path

import z3

from smt_common import classify_statuses, model_int, solve_checked

ROOT = Path(__file__).resolve().parent
MAX_U32 = 2**32 - 1
MAX_U64 = 2**64 - 1
MAX_PERCENT = 100
NAMES = ["A_exact", "B_alternative", "C_bounds", "D_endpoints", "E_monotonic", "F_rounding", "G_wrong_exact"]
FAMILY_CONTRACTS = {"E_monotonic", "F_rounding"}


def pre(price, percent):
    return z3.And(
        price >= 0, price <= MAX_U32,
        percent >= 0, percent <= MAX_PERCENT,
    )


def pointwise_post(name, price, percent, result):
    if name == "A_exact":
        return result == price - (price * percent) / 100
    if name == "B_alternative":
        return result == (price * (100 - percent)) / 100
    if name == "C_bounds":
        return z3.And(result >= 0, result <= price)
    if name == "D_endpoints":
        return z3.And(
            result >= 0, result <= price,
            z3.Implies(percent == 0, result == price),
            z3.Implies(percent == 100, result == 0),
        )
    if name == "E_monotonic":
        return pointwise_post("D_endpoints", price, percent, result)
    if name == "F_rounding":
        x = price * (100 - percent)
        return z3.And(
            pointwise_post("D_endpoints", price, percent, result),
            100 * result <= x + 99,
            x <= 100 * result + 99,
        )
    if name == "G_wrong_exact":
        return result == (price * percent) / 100
    raise ValueError(name)


def family_vars(prefix):
    return [z3.Int(f"{prefix}_{d}") for d in range(MAX_PERCENT + 1)]


def family_holds(name, price, f):
    constraints = []
    for d, value in enumerate(f):
        constraints.append(pointwise_post(name, price, d, value))
    if name in FAMILY_CONTRACTS:
        for d in range(MAX_PERCENT):
            constraints.append(f[d] >= f[d + 1])
    else:
        # Pointwise contract on all inputs: for exact A/B/G, this pins the family.
        pass
    return z3.And(constraints)


def ambiguity_pointwise(name, timeout_ms):
    price, percent, y1, y2 = z3.Ints("price percent y1 y2")
    solver = z3.Solver()
    solver.add(pre(price, percent))
    solver.add(y1 >= 0, y1 <= MAX_U64, y2 >= 0, y2 <= MAX_U64, y1 != y2)
    solver.add(pointwise_post(name, price, percent, y1))
    solver.add(pointwise_post(name, price, percent, y2))
    status, model = solve_checked(solver, timeout_ms)
    ambiguous = True if status == "sat" else (False if status == "unsat" else None)
    out = {"status": status, "ambiguous": ambiguous}
    if status == "sat":
        out["witness"] = {
            "price": model_int(model, price),
            "percent": model_int(model, percent),
            "result1": model_int(model, y1),
            "result2": model_int(model, y2),
        }
    return out


def ambiguity_family(name, price_value, timeout_ms):
    price = z3.Int("price")
    f1 = family_vars("f1")
    f2 = family_vars("f2")
    solver = z3.Solver()
    solver.add(pre(price, z3.IntVal(50)))
    solver.add(price == price_value)
    solver.add(family_holds(name, price, f1))
    solver.add(family_holds(name, price, f2))
    solver.add(z3.Or([f1[d] != f2[d] for d in range(MAX_PERCENT + 1)]))
    status, model = solve_checked(solver, timeout_ms)
    ambiguous = True if status == "sat" else (False if status == "unsat" else None)
    out = {"status": status, "ambiguous": ambiguous}
    if status == "sat":
        differing = [d for d in range(MAX_PERCENT + 1)
                     if model_int(model, f1[d]) != model_int(model, f2[d])]
        d = differing[0] if differing else 50
        out["witness"] = {
            "price": price_value,
            "percent": d,
            "result1": model_int(model, f1[d]),
            "result2": model_int(model, f2[d]),
            "differing_percent_values": differing,
            "function1": [model_int(model, f1[i]) for i in range(MAX_PERCENT + 1)],
            "function2": [model_int(model, f2[i]) for i in range(MAX_PERCENT + 1)],
        }
    return out


def family_witness_pair(name, price_value, percent_value, y1, y2, timeout_ms):
    price = z3.Int("price")
    f = family_vars("f")
    solver = z3.Solver()
    solver.add(pre(price, z3.IntVal(50)), price == price_value)
    solver.add(family_holds(name, price, f))
    solver.add(f[percent_value] == y1)
    status1, model1 = solve_checked(solver, timeout_ms)
    f2 = family_vars("g")
    solver2 = z3.Solver()
    solver2.add(pre(price, z3.IntVal(50)), price == price_value)
    solver2.add(family_holds(name, price, f2))
    solver2.add(f2[percent_value] == y2)
    status2, model2 = solve_checked(solver2, timeout_ms)
    return {
        "price": price_value, "percent": percent_value,
        "results": [y1, y2],
        "status": [status1, status2],
        "function_for_result1": [model_int(model1, f[i]) for i in range(MAX_PERCENT + 1)] if model1 else None,
        "function_for_result2": [model_int(model2, f2[i]) for i in range(MAX_PERCENT + 1)] if model2 else None,
    }


def allowed_results(name, price_value, percent_value, timeout_ms):
    """Exact enumeration for a small price: test every y in 0..price_value with SMT."""
    price = z3.Int("price")
    percent = z3.Int("percent")
    result = z3.Int("result")
    solver = z3.Solver()
    solver.add(pre(price, percent), price == price_value, percent == percent_value)
    if name in FAMILY_CONTRACTS:
        f = family_vars("f")
        solver.add(family_holds(name, price, f))
    else:
        solver.add(pointwise_post(name, price, percent, result))
    allowed = []
    for candidate in range(0, price_value + 1):
        solver.push()
        solver.add(result == candidate)
        if name in FAMILY_CONTRACTS:
            solver.add(f[percent_value] == candidate)
        status, _ = solve_checked(solver, timeout_ms)
        solver.pop()
        if status == "sat":
            allowed.append(candidate)
        elif status == "unknown":
            return {"status": "unknown", "price": price_value, "percent": percent_value,
                    "tested_until": candidate, "allowed_so_far": allowed}
    # Verify that no allowed result exists above price_value.
    solver.push()
    solver.add(result > price_value)
    if name in FAMILY_CONTRACTS:
        solver.add(f[percent_value] > price_value)
    above_status, _ = solve_checked(solver, timeout_ms)
    solver.pop()
    return {
        "status": above_status if above_status == "unknown" else "ok",
        "price": price_value,
        "percent": percent_value,
        "allowed": allowed,
        "count": len(allowed),
        "min": allowed[0] if allowed else None,
        "max": allowed[-1] if allowed else None,
        "above_price_sat": above_status == "sat",
    }


def compare_pair(old_name, new_name, timeout_ms):
    """Returns old->new mutation-style classification plus SMT witnesses."""
    if old_name not in FAMILY_CONTRACTS and new_name not in FAMILY_CONTRACTS:
        price, percent, result = z3.Ints("price percent result")
        base = [pre(price, percent), result >= 0, result <= MAX_U64]

        def check(extra):
            solver = z3.Solver()
            solver.add(base)
            solver.add(extra)
            return solve_checked(solver, timeout_ms)

        status_new, model_new = check(z3.And(
            pointwise_post(new_name, price, percent, result),
            z3.Not(pointwise_post(old_name, price, percent, result)),
        ))
        status_old, model_old = check(z3.And(
            pointwise_post(old_name, price, percent, result),
            z3.Not(pointwise_post(new_name, price, percent, result)),
        ))

        def witness(model):
            if model is None:
                return None
            return {
                "price": model_int(model, price),
                "percent": model_int(model, percent),
                "result": model_int(model, result),
            }
    else:
        price = z3.Int("price")
        f = family_vars("f")
        base = [pre(price, z3.IntVal(50))]
        holds_old = family_holds(old_name, price, f)
        holds_new = family_holds(new_name, price, f)

        def check(extra):
            solver = z3.Solver()
            solver.add(base)
            solver.add(extra)
            return solve_checked(solver, timeout_ms)

        status_new, model_new = check(z3.And(holds_new, z3.Not(holds_old)))
        status_old, model_old = check(z3.And(holds_old, z3.Not(holds_new)))

        def witness(model):
            if model is None:
                return None
            values = [model_int(model, f[d]) for d in range(MAX_PERCENT + 1)]
            return {
                "price": model_int(model, price),
                "function": values,
                "values_at_0_50_100": [values[0], values[50], values[100]],
            }

    classification = classify_statuses(status_new, status_old)
    return {
        "old": old_name,
        "new": new_name,
        "classification": classification,
        "new_allows_old_forbidden": {"status": status_new, "witness": witness(model_new)},
        "old_allows_new_forbidden": {"status": status_old, "witness": witness(model_old)},
    }


def impl_expr(kind, price, percent):
    if kind == "correct":
        return price - (price * percent) / 100
    if kind == "alternative":
        return (price * (100 - percent)) / 100
    if kind == "buggy":
        return (price * percent) / 100
    raise ValueError(kind)


def impl_satisfies(name, kind, timeout_ms):
    """Check every obligation separately; accepted only when all are proved unsat."""
    obligations = []

    def value_of(model, expr):
        computed = model.eval(expr, model_completion=True)
        return computed.as_long() if hasattr(computed, "as_long") else str(computed)

    def check(obligation, constraints, bad_expr, witness_builder):
        solver = z3.Solver()
        solver.add(constraints)
        solver.add(bad_expr)
        status, model = solve_checked(solver, timeout_ms)
        entry = {"obligation": obligation, "status": status}
        if status == "sat":
            entry["witness"] = witness_builder(model)
        obligations.append(entry)

    price, percent, result = z3.Ints("price percent result")
    if name in FAMILY_CONTRACTS:
        r = impl_expr(kind, price, percent)
        base = [pre(price, percent), percent <= MAX_PERCENT]
        check(
            "endpoint/bounds",
            base,
            z3.Not(pointwise_post("D_endpoints", price, percent, r)),
            lambda model: {
                "price": model_int(model, price),
                "percent": model_int(model, percent),
                "result": value_of(model, impl_expr(kind, price, percent)),
            },
        )
        d1, d2, price2 = z3.Ints("d1 d2 price2")
        check(
            "monotonic",
            [pre(price2, d1), d1 >= 0, d1 <= MAX_PERCENT, d2 >= 0, d2 <= MAX_PERCENT, d1 <= d2],
            impl_expr(kind, price2, d1) < impl_expr(kind, price2, d2),
            lambda model: {
                "price": model_int(model, price2),
                "percent1": model_int(model, d1),
                "percent2": model_int(model, d2),
                "result1": value_of(model, impl_expr(kind, price2, d1)),
                "result2": value_of(model, impl_expr(kind, price2, d2)),
            },
        )
        if name == "F_rounding":
            x = price * (100 - percent)
            check(
                "rounding",
                base,
                z3.Or(100 * r > x + 99, x > 100 * r + 99),
                lambda model: {
                    "price": model_int(model, price),
                    "percent": model_int(model, percent),
                    "result": value_of(model, impl_expr(kind, price, percent)),
                },
            )
    else:
        r = impl_expr(kind, price, percent)
        check(
            "contract",
            [pre(price, percent)],
            z3.Not(pointwise_post(name, price, percent, r)),
            lambda model: {
                "price": model_int(model, price),
                "percent": model_int(model, percent),
                "result": value_of(model, impl_expr(kind, price, percent)),
            },
        )
    failed = [entry for entry in obligations if entry["status"] == "sat"]
    unknown = [entry for entry in obligations if entry["status"] == "unknown"]
    if failed:
        first = failed[0]
        return {
            "accepted": False,
            "reason": first["obligation"],
            "witness": first.get("witness"),
            "obligations": obligations,
        }
    if unknown:
        return {
            "accepted": False,
            "reason": "unknown",
            "unknown_obligations": [entry["obligation"] for entry in unknown],
            "obligations": obligations,
        }
    return {"accepted": True, "reason": "accepted", "obligations": obligations}

def contract_satisfiable(name, timeout_ms):
    price, percent, result = z3.Ints("price percent result")
    solver = z3.Solver()
    solver.add(pre(price, percent))
    if name in FAMILY_CONTRACTS:
        f = family_vars("f")
        solver.add(family_holds(name, price, f))
    else:
        solver.add(result >= 0, result <= MAX_U64)
        solver.add(pointwise_post(name, price, percent, result))
    status, _ = solve_checked(solver, timeout_ms)
    return {
        "status": status,
        "satisfiable": True if status == "sat" else (False if status == "unsat" else None),
    }


def main():
    started = time.time()
    timeout_ms = int(sys.argv[2]) if len(sys.argv) > 2 else 10000
    out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "smt_results.json"

    determinacy = {}
    for name in NAMES:
        if name in FAMILY_CONTRACTS:
            price_checks = {str(price): ambiguity_family(name, price, timeout_ms) for price in (101, 100)}
            statuses = [check["status"] for check in price_checks.values()]
            if any(status == "sat" for status in statuses):
                status = "sat"
                ambiguous = True
                witness = next(check["witness"] for check in price_checks.values() if check["status"] == "sat")
            elif any(status == "unknown" for status in statuses):
                status = "unknown"
                ambiguous = None
                witness = None
            else:
                status = "unsat"
                ambiguous = False
                witness = None
            info = {"status": status, "ambiguous": ambiguous, "price_checks": price_checks}
            if witness is not None:
                info["witness"] = witness
        else:
            info = ambiguity_pointwise(name, timeout_ms)
        if info.get("ambiguous") is True:
            determinacy_value = "AMBIGUOUS"
        elif info.get("ambiguous") is False and info.get("status") == "unsat":
            # For E/F the query only covers sampled prices; absence of a witness there
            # is not a global determinacy proof.
            determinacy_value = (
                "NO_AMBIGUITY_FOUND_IN_SAMPLE" if name in FAMILY_CONTRACTS else "DETERMINISTIC"
            )
        else:
            determinacy_value = "UNKNOWN"
        info["determinacy"] = determinacy_value
        determinacy[name] = info

    test_inputs = [(101, 50), (100, 20), (99, 10), (100, 0), (100, 100), (0, 50)]
    allowed = {}
    for name in NAMES:
        allowed[name] = {}
        for price_value, percent_value in test_inputs:
            key = f"{price_value},{percent_value}"
            allowed[name][key] = allowed_results(name, price_value, percent_value, timeout_ms)

    for name in NAMES:
        sat_check = contract_satisfiable(name, timeout_ms)
        determinacy[name]["satisfiable"] = sat_check["satisfiable"]
        determinacy[name]["satisfiability_status"] = sat_check["status"]
    family_ambiguity_witnesses = {
        "E_monotonic": family_witness_pair("E_monotonic", 101, 50, 0, 101, timeout_ms),
        "F_rounding": family_witness_pair("F_rounding", 101, 50, 50, 51, timeout_ms),
    }

    pairs = [compare_pair(old, new, timeout_ms) for old, new in permutations(NAMES, 2)]
    named_pairs = [(p["old"], p["new"]) for p in pairs
                   if (p["old"], p["new"]) in {
                       ("A_exact", "B_alternative"), ("A_exact", "C_bounds"),
                       ("E_monotonic", "F_rounding"), ("F_rounding", "A_exact"),
                       ("A_exact", "G_wrong_exact"),
                   }]
    pair_lookup = {(p["old"], p["new"]): p for p in pairs}
    named = {f"{old}->{new}": pair_lookup[(old, new)] for old, new in named_pairs}

    implementations = {}
    for state, (kind, contract) in {
        "correct_A": ("correct", "A_exact"),
        "buggy_A": ("buggy", "A_exact"),
        "buggy_C": ("buggy", "C_bounds"),
        "buggy_D": ("buggy", "D_endpoints"),
        "buggy_G": ("buggy", "G_wrong_exact"),
        "correct_B": ("correct", "B_alternative"),
        "correct_C": ("correct", "C_bounds"),
        "correct_D": ("correct", "D_endpoints"),
        "correct_F": ("correct", "F_rounding"),
        "alternative_B": ("alternative", "B_alternative"),
        "alternative_F": ("alternative", "F_rounding"),
        "correct_G": ("correct", "G_wrong_exact"),
    }.items():
        implementations[state] = {
            "implementation": kind,
            "contract": contract,
            **impl_satisfies(contract, kind, timeout_ms),
        }

    output = {
        "schema": "definitely-proved.discount-smt-audit.v1",
        "tool": f"z3 {z3.get_version_string()}",
        "domain": "price u32, percent u32, result u64, 0 <= percent <= 100, mathematical integers",
        "contracts": {name: name for name in NAMES},
        "determinacy": determinacy,
        "allowed_results": allowed,
        "family_ambiguity_witnesses": family_ambiguity_witnesses,
        "pair_comparisons": pairs,
        "named_pair_comparisons": named,
        "implementation_checks": implementations,
        "elapsed_seconds": round(time.time() - started, 2),
    }
    out_path.write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {out_path} in {output['elapsed_seconds']}s")
    for name in NAMES:
        print(name, determinacy[name]["determinacy"],
              {key: value.get("allowed", value.get("status")) for key, value in allowed[name].items()
               if key in ("101,50", "100,20", "99,10")})
    for key, pair in named.items():
        print(key, pair["classification"])
    print("agree sample:", {state: implementations[state]["accepted"] for state in implementations})


if __name__ == "__main__":
    main()
