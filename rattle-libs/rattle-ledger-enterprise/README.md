# rattle-ledger-enterprise 0.1.0

Generated Rattle-native double-entry ledger core from `rattle-libs/rattle-ledger/config/enterprise.json`.

## Chart of accounts

| Id | Account | Kind | Side | Opening |
|---:|---|---:|---|---:|
| 0 | Cash | 1 | debit | 250000 |
| 1 | Receivable | 1 | debit | 40000 |
| 2 | Inventory | 1 | debit | 60000 |
| 3 | Expense | 2 | debit | 0 |
| 4 | Payable | 3 | credit | 50000 |
| 5 | TaxPayable | 3 | credit | 10000 |
| 6 | Equity | 5 | credit | 200000 |
| 7 | Revenue | 4 | credit | 90000 |

Opening balances satisfy the trial balance: debit 350000 = credit 350000.

## Posting templates

- `record_sale` — debit `Cash`, credit `Revenue`.
- `receive_receivable` — debit `Cash`, credit `Receivable`.
- `pay_expense_cash` — debit `Expense`, credit `Cash`.
- `incur_expense_credit` — debit `Expense`, credit `Payable`.
- `settle_payable` — debit `Payable`, credit `Cash`.
- `purchase_inventory_cash` — debit `Inventory`, credit `Cash`.
- `capital_injection` — debit `Cash`, credit `Equity`.
- `remit_tax` — debit `TaxPayable`, credit `Cash`.

## Journal scenario

- `sale-001` — `record_sale` for 12000.
- `expense-001` — `pay_expense_cash` for 3000.
- `inventory-001` — `purchase_inventory_cash` for 15000.
- `payable-001` — `settle_payable` for 5000.

Final balances: Cash 239000, Receivable 40000, Inventory 75000, Expense 3000, Payable 45000, TaxPayable 10000, Equity 200000, Revenue 102000.

## Invariant

`trial_balance` checks the sum of debit-normal balances equals the sum of credit-normal balances.
Every generated posting requires the incoming invariant and proves the exact new balances plus the
outgoing invariant.

## Regenerate

```sh
python3 rattle-libs/rattle-ledger/config/generate.py \
  rattle-libs/rattle-ledger/config/enterprise.json \
  rattle-libs/rattle-ledger-enterprise --force
```

Boundaries: configuration is compiled into the verified code; changing the chart means regenerating
and proving a new package. Balances are bounded `u32 <= 1000000`; persistence, reporting, period close,
multi-currency, and tax rules are application layers outside this kernel.
