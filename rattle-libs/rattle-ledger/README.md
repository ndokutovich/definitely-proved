# rattle-ledger 0.1.0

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

## Contribution gate

Run `dp check-contribution rattle-libs/rattle-ledger --json` (or `--replay-rattle` / `--replay-kani` in CI) before opening a PR.
