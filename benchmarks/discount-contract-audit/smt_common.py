#!/usr/bin/env python3
"""Function-agnostic SMT helpers used by the discount and clamp determinacy audits.

Contract predicates, preconditions and candidate result domains are supplied by each
experiment; this module only handles solver timeouts, model extraction, relation
classification and pointwise ambiguity queries.
"""
import z3


def solve_checked(solver, timeout_ms=10000):
    solver.set("timeout", timeout_ms)
    result = solver.check()
    if result == z3.sat:
        return "sat", solver.model()
    if result == z3.unsat:
        return "unsat", None
    return "unknown", None


def model_int(model, var):
    value = model.eval(var, model_completion=True)
    try:
        return value.as_long()
    except Exception:
        return str(value)


def classify_statuses(status_new, status_old):
    if status_new == "unknown" or status_old == "unknown":
        return "UNKNOWN"
    if status_new == "unsat" and status_old == "unsat":
        return "EQUIVALENT"
    if status_new == "sat" and status_old == "unsat":
        return "WEAKENED"
    if status_new == "unsat" and status_old == "sat":
        return "STRENGTHENED"
    return "INCOMPARABLE"


def check_pair_relation(constraints, old_expr, new_expr, timeout_ms=10000):
    solver_new = z3.Solver()
    solver_new.add(constraints)
    solver_new.add(z3.And(new_expr, z3.Not(old_expr)))
    status_new, model_new = solve_checked(solver_new, timeout_ms)

    solver_old = z3.Solver()
    solver_old.add(constraints)
    solver_old.add(z3.And(old_expr, z3.Not(new_expr)))
    status_old, model_old = solve_checked(solver_old, timeout_ms)

    return classify_statuses(status_new, status_old), status_new, model_new, status_old, model_old
