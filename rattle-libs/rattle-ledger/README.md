# rattle-ledger 0.1.0

A pure bounded step state machine with a four-entry journal, duplicate-id rejection and reversal
lives in [`rattle-ledger-core`](../rattle-ledger-core/README.md).

Rattle-native double-entry ledger core over a fixed four-account chart of accounts.

## Model

| Id | Account | Kind | Normal balance |
|---:|---|---|---|
| 0 | Cash | Asset (kind 1) | debit |
| 1 | Expense | Expense (kind 2) | debit |
| 2 | Payable | Liability (kind 3) | credit |
| 3 | Revenue | Income (kind 4) | credit |

`account_kind` maps ids `0..3` to kinds `1..4` and unknown ids to `0`.

The core invariant is the rearranged accounting equation:

```text
trial_balance cash expense payable revenue
  = Cash + Expense == Payable + Revenue
```

## Transitions

All transitions are `#[total]` and take `u32` balances bounded by explicit preconditions:

- `post_payment` — pay Expense from Cash: `Cash -= amount`, `Expense += amount`;
- `post_revenue` — receive Revenue into Cash: `Cash += amount`, `Revenue += amount`;
- `incur_expense` — incur Expense on credit: `Expense += amount`, `Payable += amount`;
- `settle_payable` — pay Payable from Cash: `Cash -= amount`, `Payable -= amount`;
- `reverse_payment` — reverse part of a paid Expense: `Cash += amount`, `Expense -= amount`.

Each function requires the incoming trial balance and proves:

- exact updated balances (`result.0`..`result.3`);
- the outgoing trial balance `result.0 + result.1 ≡ result.2 + result.3`.

## Verify

```sh
dp verify --package rattle-libs/rattle-ledger --rattle-dir /path/to/rattle
```

`out/verify.json` records the pinned Rattle checkout, compiler SHA-256, and
`theorem_verified` result. The package is registered as `rattle-ledger@0.1.0`
in `index.json` (Rattle-native, L4/L5 met; L6 source equivalence is not claimed).

## Config-driven ledgers

`config/generate.py` compiles a JSON chart configuration into a new Rattle-native ledger package:
accounts with contiguous ids, kinds, debit/credit sides and opening balances; posting templates
naming a debit and a credit account; and an optional `journal` list of `{id, posting, amount}`
entries. It validates that opening balances satisfy the trial balance, simulates the journal against
those balances (rejecting negative, out-of-bounds, or unbalanced states), then emits `src/lib.rt`,
`specs/Lib.antt`, `proofs/Lib.antt`, `contract.json`, `BUILD.bazel`, and a README. Generated
functions include `account_kind`, `trial_balance`, balance projections (`total_debit_balances`,
`total_credit_balances`), `opening_balances`, each posting template, and `run_journal` when a journal
is configured. The generated functions require the incoming invariant and prove exact balances plus
the outgoing invariant under Rattle.

`config/enterprise.json` is the reference eight-account configuration (Cash, Receivable, Inventory,
Expense, Payable, TaxPayable, Equity, Revenue) with eight posting templates and a four-entry journal
scenario. It generates the registered `rattle-ledger-enterprise@0.1.0` package:

```sh
python3 rattle-libs/rattle-ledger/config/generate.py \
  rattle-libs/rattle-ledger/config/enterprise.json \
  rattle-libs/rattle-ledger-enterprise --force
dp verify --package rattle-libs/rattle-ledger-enterprise --rattle-dir /path/to/rattle
```

Configuration is compiled into the verified code: changing the chart, templates, or journal means
regenerating and re-proving a package. Balances remain bounded `u32 <= 1,000,000`; the journal is a
compile-time finite scenario, not a runtime persistence layer.
