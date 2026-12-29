#!/usr/bin/env python3
"""Count admissible function schedules f[0..100] for contract F by exact dynamic programming.

F constrains a whole family at one price p:
  f[0] = p, f[100] = 0, 0 <= f[d] <= p,
  f[d] >= f[d+1] (non-increasing as percent grows),
  |100*f[d] - p*(100-d)| < 100  (rounding tolerance < 1).

For every integer price in the tested range, enumerate candidate values per d exactly
(via integer inequalities, no floats) and count non-increasing sequences using big ints.
Also check the closed form N(p) = 2**(100 - gcd(p, 100)) for p >= 100.

Run: python count_schedules.py [output.json] [max_price]
"""
import json
import math
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def ceil_div(a, b):
    return -((-a) // b)


def candidates(price, percent):
    x = price * (100 - percent)
    lo = max(0, ceil_div(x - 99, 100))
    hi = min(price, (x + 99) // 100)
    out = []
    for value in range(lo, hi + 1):
        if 100 * value <= x + 99 and x <= 100 * value + 99:
            out.append(value)
    return out


def count_functions(price):
    if price == 0:
        return 1 if (100 * 0 <= 0 + 99 and 0 <= 100 * 0 + 99) else 0
    candidates_by_d = []
    for d in range(101):
        values = candidates(price, d)
        if d == 0:
            values = [v for v in values if v == price]
        if d == 100:
            values = [v for v in values if v == 0]
        candidates_by_d.append(values)
    dp = {v: 1 for v in candidates_by_d[0]}
    for d in range(1, 101):
        nxt = {}
        for current in candidates_by_d[d]:
            total = sum(count for previous, count in dp.items() if previous >= current)
            if total:
                nxt[current] = total
        dp = nxt
        if not dp:
            return 0
    return sum(count for value, count in dp.items() if value == 0)


def candidates_for_contract(contract, price, d):
    if contract == "A_exact":
        return [price - (price * d) // 100]
    if contract == "B_alternative":
        return [(price * (100 - d)) // 100]
    if contract == "C_bounds":
        return list(range(0, price + 1))
    if contract == "D_endpoints":
        if d == 0:
            return [price]
        if d == 100:
            return [0]
        return list(range(0, price + 1))
    if contract == "E_monotonic":
        return candidates_for_contract("D_endpoints", price, d)
    if contract == "F_rounding":
        values = [v for v in candidates(price, d) if 0 <= v <= price]
        if d == 0:
            values = [v for v in values if v == price]
        if d == 100:
            values = [v for v in values if v == 0]
        return sorted(set(values))
    if contract == "G_wrong_exact":
        return [(price * d) // 100]
    raise ValueError(contract)


def count_contract_functions(contract, price):
    candidates_by_d = [candidates_for_contract(contract, price, d) for d in range(101)]
    if contract not in {"E_monotonic", "F_rounding"}:
        total = 1
        for values in candidates_by_d:
            total *= len(values)
        return total
    dp = {v: 1 for v in candidates_by_d[0]}
    for d in range(1, 101):
        nxt = {}
        for current in candidates_by_d[d]:
            total = sum(count for previous, count in dp.items() if previous >= current)
            if total:
                nxt[current] = total
        dp = nxt
        if not dp:
            return 0
    return sum(count for value, count in dp.items() if value == 0)


def power_of_two_exponent(value):
    if value > 0 and value & (value - 1) == 0:
        return value.bit_length() - 1
    return None


def main():
    started = time.time()
    out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "count_schedules.json"
    max_price = int(sys.argv[2]) if len(sys.argv) > 2 else 1001
    counts = {}
    mismatches = []
    formula_checked = 0
    for price in range(0, max_price + 1):
        count = count_functions(price)
        counts[price] = count
        if price >= 100:
            expected = 2 ** (100 - math.gcd(price, 100))
            formula_checked += 1
            if count != expected:
                mismatches.append({
                    "price": price,
                    "dp_count": str(count),
                    "formula_count": str(expected),
                })
    price_101 = 101
    contract_counts = {
        "A_exact": ("1", lambda: 1),
        "B_alternative": ("1", lambda: 1),
        "C_bounds": ("102^101", lambda: 102 ** 101),
        "D_endpoints": ("102^99", lambda: 102 ** 99),
        "E_monotonic": ("C(200,99)", lambda: math.comb(200, 99)),
        "F_rounding": ("2^99", lambda: 2 ** 99),
        "G_wrong_exact": ("1", lambda: 1),
    }
    contracts_at_101 = {}
    for contract, (formula, expected_fn) in contract_counts.items():
        exact = count_contract_functions(contract, price_101)
        expected = expected_fn()
        contracts_at_101[contract] = {
            "value": str(exact),
            "approx": format(exact, ".3e"),
            "formula": formula,
            "formula_agrees": exact == expected,
        }
    selected_prices = [0, 1, 50, 99, 100, 101, 102, 103, 125, 150, 200, 500, 501, 1000, 1001]
    selected = {}
    for price in selected_prices:
        if price > max_price:
            continue
        count = counts[price]
        exponent = power_of_two_exponent(count)
        selected[str(price)] = {
            "value": str(count),
            "power_of_two_exponent": exponent,
        }
    output = {
        "schema": "definitely-proved.discount-schedule-count.v1",
        "contract": "F_rounding",
        "method": "exact DP over f[0..100], integer inequalities, Python big ints",
        "range": {"min_price": 0, "max_price": max_price, "prices_counted": max_price + 1},
        "formula": "for p >= 100: N(p) = 2 ** (100 - gcd(p, 100))",
        "formula_range": {"min_price": 100, "max_price": max_price, "checked": formula_checked,
                          "mismatches": mismatches},
        "contracts_at_price_101": contracts_at_101,
        "selected_prices": selected,
        "elapsed_seconds": round(time.time() - started, 3),
    }
    out_path.write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
    print(f"counted prices 0..{max_price}; formula checked {formula_checked}; mismatches {len(mismatches)}")
    for contract, item in contracts_at_101.items():
        print(contract, item["value"], item["approx"], item["formula"], item["formula_agrees"])
    for price in selected_prices:
        if price <= max_price:
            item = selected[str(price)]
            print(price, item["value"][:40] + ("..." if len(item["value"]) > 40 else ""),
                  "2^" + str(item["power_of_two_exponent"]) if item["power_of_two_exponent"] is not None else "")
    print(f"wrote {out_path}")


if __name__ == "__main__":
    main()
