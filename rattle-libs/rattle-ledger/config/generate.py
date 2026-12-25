#!/usr/bin/env python3
"""Generate a Rattle-native double-entry ledger package from a JSON chart config.

The configuration is compiled into Rattle source, AnTT specifications, and proof scaffolding.
Rattle then proves the trial-balance invariant for every configured posting template.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

BOUND = 1_000_000


def fail(message: str) -> None:
    raise SystemExit(f"ledger config: {message}")


def load_config(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    accounts = data.get("accounts")
    postings = data.get("postings")
    if not isinstance(accounts, list) or not accounts:
        fail("accounts must be a non-empty array")
    if not isinstance(postings, list) or not postings:
        fail("postings must be a non-empty array")
    seen_ids: set[int] = set()
    names: dict[str, dict] = {}
    for account in accounts:
        for key in ("id", "name", "kind", "side"):
            if key not in account:
                fail(f"account missing {key}: {account}")
        account_id = account["id"]
        if not isinstance(account_id, int) or account_id < 0:
            fail(f"invalid account id: {account_id!r}")
        if account_id in seen_ids:
            fail(f"duplicate account id: {account_id}")
        seen_ids.add(account_id)
        if not isinstance(account["name"], str) or not account["name"] or account["name"] in names:
            fail(f"invalid or duplicate account name: {account['name']!r}")
        if account["side"] not in ("debit", "credit"):
            fail(f"account {account['name']} side must be debit or credit")
        if not isinstance(account["kind"], int) or account["kind"] <= 0:
            fail(f"account {account['name']} kind must be a positive integer")
        opening = account.get("opening", 0)
        if not isinstance(opening, int) or opening < 0 or opening > BOUND:
            fail(f"account {account['name']} opening balance must be 0..{BOUND}")
        account["opening"] = opening
        names[account["name"]] = account
    ordered_ids = sorted(seen_ids)
    if ordered_ids != list(range(len(accounts))):
        fail("account ids must be contiguous 0..N-1")
    debit_total = sum(a["opening"] for a in accounts if a["side"] == "debit")
    credit_total = sum(a["opening"] for a in accounts if a["side"] == "credit")
    if debit_total != credit_total:
        fail(f"opening balances do not satisfy trial balance: debit {debit_total} != credit {credit_total}")
    functions = set()
    for posting in postings:
        for key in ("function", "debit", "credit"):
            if key not in posting:
                fail(f"posting missing {key}: {posting}")
        if posting["debit"] not in names or posting["credit"] not in names:
            fail(f"posting {posting['function']} references an unknown account")
        if posting["debit"] == posting["credit"]:
            fail(f"posting {posting['function']} must reference two different accounts")
        if posting["function"] in functions:
            fail(f"duplicate posting function {posting['function']}")
        functions.add(posting["function"])
    journal = data.get("journal", [])
    if not isinstance(journal, list):
        fail("journal must be an array when present")
    postings_by_function = {p["function"]: p for p in postings}
    balances = {a["id"]: a["opening"] for a in accounts}
    side_by_id = {a["id"]: a["side"] for a in accounts}
    resolved_journal = []
    seen_entry_ids: set[str] = set()
    for entry in journal:
        if not isinstance(entry, dict):
            fail(f"journal entry must be an object: {entry!r}")
        for key in ("id", "posting", "amount"):
            if key not in entry:
                fail(f"journal entry missing {key}: {entry}")
        entry_id = entry["id"]
        if not isinstance(entry_id, str) or not entry_id or entry_id in seen_entry_ids:
            fail(f"invalid or duplicate journal entry id: {entry_id!r}")
        seen_entry_ids.add(entry_id)
        if entry["posting"] not in postings_by_function:
            fail(f"journal entry {entry_id} references unknown posting {entry['posting']!r}")
        amount = entry["amount"]
        if not isinstance(amount, int) or amount < 0 or amount > BOUND:
            fail(f"journal entry {entry_id} amount must be 0..{BOUND}")
        posting = postings_by_function[entry["posting"]]
        debit = names[posting["debit"]]
        credit = names[posting["credit"]]
        balances[debit["id"]] += amount if side_by_id[debit["id"]] == "debit" else -amount
        balances[credit["id"]] += amount if side_by_id[credit["id"]] == "credit" else -amount
        for account in accounts:
            value = balances[account["id"]]
            if value < 0 or value > BOUND:
                fail(f"journal entry {entry_id} leaves {account['name']} out of bounds: {value}")
        debit_total = sum(balances[a["id"]] for a in accounts if a["side"] == "debit")
        credit_total = sum(balances[a["id"]] for a in accounts if a["side"] == "credit")
        if debit_total != credit_total:
            fail(f"journal entry {entry_id} breaks trial balance: debit {debit_total} != credit {credit_total}")
        resolved_journal.append({
            "id": entry_id,
            "posting": entry["posting"],
            "amount": amount,
            "balances": dict(balances),
        })
    data["_accounts"] = [account_by_id for account_by_id in sorted(accounts, key=lambda a: a["id"])]
    data["_names"] = names
    data["_journal"] = resolved_journal
    return data


def sig(n: int) -> str:
    return ", ".join(f"c{i}: u32" for i in range(n))


def tuple_type(n: int) -> str:
    return "(" + ", ".join("u32" for _ in range(n)) + ")"


def expr(accounts: list[dict], side: str) -> str:
    return " + ".join(f"c{a['id']}" for a in accounts if a["side"] == side)


def result_expr(accounts: list[dict], side: str) -> str:
    return " + ".join(f"result.{a['id']}" for a in accounts if a["side"] == side)


def generate(config: dict, config_path: Path) -> dict[str, str]:
    accounts = config["_accounts"]
    names = config["_names"]
    n = len(accounts)
    package = config["package"]
    target = config["target"]
    version = config["version"]
    license_name = config["license"]
    repository = config.get("repository", "")
    kinds = {a["id"]: a["kind"] for a in accounts}
    account_kind_spec = "0"
    for account_id in reversed(range(n)):
        account_kind_spec = (
            f"cond (leb account {account_id}) {kinds[account_id]} ({account_kind_spec})"
        )
    account_kind_rt = "0"
    for account_id in reversed(range(n)):
        account_kind_rt = (
            f"if account == {account_id} {{ {kinds[account_id]} }} else {{ {account_kind_rt} }}"
        )
    debit_expr = expr(accounts, "debit")
    credit_expr = expr(accounts, "credit")
    debit_result = result_expr(accounts, "debit")
    credit_result = result_expr(accounts, "credit")
    max_sum = n * BOUND
    specs = f"""from Prim.Native.Nat use ℕ, ◌+◌, ◌-◌, ◌*◌, ◌/◌, ◌%◌, ◌≤◌
from native.Bool use leb
from std.Bool use Bool, cond, ◌&&◌

abbrev pub account_kind : ℕ → ℕ
account_kind account = {account_kind_spec}

abbrev pub trial_balance : {" → ".join(["ℕ"] * n)} → Bool
trial_balance {" ".join(f"c{i}" for i in range(n))} =
  leb ({debit_expr}) ({credit_expr}) && leb ({credit_expr}) ({debit_expr})
"""
    lib = f"""#![dialect(Rust)]

// Generated from {config_path.name}. Account ids:
"""
    for account in accounts:
        lib += f"// {account['id']} = {account['name']} (kind {account['kind']}, {account['side']}-normal, opening {account['opening']})\n"
    lib += f"""
#[total]
pub fn account_kind(account: u32) -> u32
    ensures {{ result ≡ specs.account_kind account }}
{{
    {account_kind_rt}
}}

#[total]
pub fn trial_balance({sig(n)}) -> bool
    requires {{ {debit_expr} ≤ {max_sum} × {credit_expr} ≤ {max_sum} }}
    ensures {{ result ≡ specs.trial_balance {" ".join(f"c{i}" for i in range(n))} }}
{{
    ({debit_expr}) == ({credit_expr})
}}

#[total]
pub fn total_debit_balances({sig(n)}) -> u32
    requires {{ {debit_expr} ≤ {max_sum} }}
    ensures {{ result ≡ {debit_expr} }}
{{
    {debit_expr}
}}

#[total]
pub fn total_credit_balances({sig(n)}) -> u32
    requires {{ {credit_expr} ≤ {max_sum} }}
    ensures {{ result ≡ {credit_expr} }}
{{
    {credit_expr}
}}

#[total]
pub fn opening_balances() -> {tuple_type(n)}
""" + "\n".join(
        f"    ensures {{ result.{a['id']} ≡ {a['opening']} }}" for a in accounts
    ) + f"""
    ensures {{ {debit_result} ≡ {credit_result} }}
{{
    ({", ".join(str(a['opening']) for a in accounts)})
}}
"""
    properties = [
        {"id": "account_kind", "meaning": "configured account ids map to their declared kinds"},
        {"id": "trial_balance", "meaning": "sum of debit-normal balances equals sum of credit-normal balances"},
        {"id": "total_debit_balances", "meaning": "projection returns the sum of debit-normal balances"},
        {"id": "total_credit_balances", "meaning": "projection returns the sum of credit-normal balances"},
        {"id": "opening_balances", "meaning": "opening balance projection matches the configured opening balances and satisfies the trial balance"},
    ]
    for posting in config["postings"]:
        fn = posting["function"]
        debit = names[posting["debit"]]
        credit = names[posting["credit"]]
        deltas: dict[int, int] = {}
        deltas[debit["id"]] = (1 if debit["side"] == "debit" else -1)
        deltas[credit["id"]] = (-1 if credit["side"] == "debit" else 1)
        # A leg always changes its own account; a same-account posting is rejected by validation.
        requires = [f"({debit_expr}) ≡ ({credit_expr})"]
        for account in accounts:
            requires.append(f"c{account['id']} ≤ {BOUND}")
        for account_id, delta in sorted(deltas.items()):
            if delta > 0:
                requires.append(f"c{account_id} + amount ≤ {BOUND}")
            else:
                requires.append(f"amount ≤ c{account_id}")
        outputs = []
        for account in accounts:
            account_id = account["id"]
            delta = deltas.get(account_id, 0)
            if delta > 0:
                outputs.append(f"c{account_id} + amount")
            elif delta < 0:
                outputs.append(f"c{account_id} - amount")
            else:
                outputs.append(f"c{account_id}")
        ensures = []
        for account in accounts:
            account_id = account["id"]
            delta = deltas.get(account_id, 0)
            if delta > 0:
                ensures.append(f"result.{account_id} ≡ c{account_id} + amount")
            elif delta < 0:
                ensures.append(f"result.{account_id} ≡ c{account_id} - amount")
            else:
                ensures.append(f"result.{account_id} ≡ c{account_id}")
        ensures.append(f"{debit_result} ≡ {credit_result}")
        ensures_block = "\n".join(f"    ensures {{ {clause} }}" for clause in ensures)
        lib += f"""
#[total]
pub fn {fn}({sig(n)}, amount: u32) -> {tuple_type(n)}
    requires {{ {" × ".join(requires)} }}
{ensures_block}
{{
    ({", ".join(outputs)})
}}
"""
        properties.append({
            "id": fn,
            "meaning": f"debit {posting['debit']} and credit {posting['credit']} by amount, preserving the trial balance",
        })
    journal = config["_journal"]
    if journal:
        final_balances = journal[-1]["balances"]
        body_lines = ["    let s0 = opening_balances();"]
        previous = "s0"
        for index, entry in enumerate(journal, start=1):
            arguments = ", ".join(f"{previous}.{a['id']}" for a in accounts)
            body_lines.append(
                f"    let s{index} = {entry['posting']}({arguments}, {entry['amount']});"
            )
            previous = f"s{index}"
        body_lines.append(f"    {previous}")
        ensures = [f"result.{a['id']} ≡ {final_balances[a['id']]}" for a in accounts]
        ensures.append(f"{debit_result} ≡ {credit_result}")
        ensures_block = "\n".join(f"    ensures {{ {clause} }}" for clause in ensures)
        lib += f"""
#[total]
pub fn run_journal() -> {tuple_type(n)}
{ensures_block}
{{
{chr(10).join(body_lines)}
}}
"""
        properties.append({
            "id": "run_journal",
            "meaning": "configured journal entries applied from opening balances produce the configured final balances and preserve the trial balance",
        })
    contract = {
        "schema": "definitely-proved.rattle-library.v1",
        "crate": package,
        "version": version,
        "license": license_name,
        "repository": repository,
        "symbol": package,
        "scope": {
            "kind": "crate",
            "symbol": package,
            "instantiation": {},
            "whole_crate": True,
            "note": f"Generated from {config_path.name}: {n} accounts with debit/credit sides and {len(config['postings'])} posting templates; balances bounded u32 <= {BOUND}.",
        },
        "contract": {
            "requires": "",
            "ensures": "",
            "meaning": "Configurable double-entry ledger core: posting templates preserve sum(debit-normal balances) = sum(credit-normal balances).",
        },
        "properties": properties,
        "rattle": {"target": target, "dependencies": []},
    }
    readme = f"""# {package} {version}

Generated Rattle-native double-entry ledger core from `{config_path.as_posix()}`.

## Chart of accounts

| Id | Account | Kind | Side | Opening |
|---:|---|---:|---|---:|
"""
    for account in accounts:
        readme += f"| {account['id']} | {account['name']} | {account['kind']} | {account['side']} | {account['opening']} |\n"
    readme += f"""
Opening balances satisfy the trial balance: debit {sum(a['opening'] for a in accounts if a['side'] == 'debit')} = credit {sum(a['opening'] for a in accounts if a['side'] == 'credit')}.

## Posting templates

"""
    for posting in config["postings"]:
        readme += f"- `{posting['function']}` — debit `{posting['debit']}`, credit `{posting['credit']}`.\n"
    if config["_journal"]:
        readme += "\n## Journal scenario\n\n"
        for entry in config["_journal"]:
            readme += f"- `{entry['id']}` — `{entry['posting']}` for {entry['amount']}.\n"
        final_balances = config["_journal"][-1]["balances"]
        readme += "\nFinal balances: " + ", ".join(
            f"{a['name']} {final_balances[a['id']]}" for a in accounts
        ) + ".\n"
    readme += f"""
## Invariant

`trial_balance` checks the sum of debit-normal balances equals the sum of credit-normal balances.
Every generated posting requires the incoming invariant and proves the exact new balances plus the
outgoing invariant.

## Regenerate

```sh
python3 rattle-libs/rattle-ledger/config/generate.py \\
  rattle-libs/rattle-ledger/config/{config_path.name} \\
  rattle-libs/{package} --force
```

Boundaries: configuration is compiled into the verified code; changing the chart means regenerating
and proving a new package. Balances are bounded `u32 <= {BOUND}`; persistence, reporting, period close,
multi-currency, and tax rules are application layers outside this kernel.
"""
    return {
        "BUILD.bazel": f'''load("//bazel:rules.bzl", "rattle_library")

rattle_library(
    name = "{target}",
    deps = [
        "//library/std",
    ],
)
''',
        "README.md": readme,
        "contract.json": json.dumps(contract, indent=2) + "\n",
        "src/lib.rt": lib,
        "specs/Lib.antt": specs,
        "proofs/Lib.antt": "pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic\n",
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("config", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    config = load_config(args.config)
    if args.out.exists() and not args.force:
        fail(f"output {args.out} exists; pass --force to overwrite")
    files = generate(config, args.config)
    args.out.mkdir(parents=True, exist_ok=True)
    for rel, text in files.items():
        path = args.out / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8", newline="\n")
    print(f"generated {args.out}: {len(config['_accounts'])} accounts, {len(config['postings'])} postings")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
