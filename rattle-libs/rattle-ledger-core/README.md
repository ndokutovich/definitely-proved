# rattle-ledger-core 0.1.0 — pure ledger state machine

Rattle-native pure ledger core: four accounts (0,1 debit-normal; 2,3 credit-normal), bounded
`u32` balances `0..=1_000_000`, and a four-entry journal. `step` posts a two-leg transfer
(status 1), reverses a recorded entry by id (status 2), or returns the input ledger unchanged
(status 0) on rejection. Duplicate ids, zero ids, invalid accounts/amounts, full journal, bound
violations and already-reversed entries are rejected atomically.

## Properties

- `step_preserves_trial_balance` — every `step` preserves `a0 + a1 == a2 + a3`.
- `step_rejection_is_atomic` — status `0` returns the input ledger unchanged.
- `post_duplicate_id_rejected` — an id already in the journal is rejected.
- `post_appends_entry` — a successful post increments `count` by one.
- `reverse_rejection_is_atomic` — a failed reverse leaves the ledger unchanged.

## Boundaries

Single currency, fixed four-account chart, bounded journal capacity four and bounded `u32`
balances. No persistence, concurrency, multi-currency exchange, lots, or reporting; `step` is
pure and has no IO. Proofs are over Rattle source/MIR with the pinned toolchain; build and
proof trust boundaries are those in `out/verify.json`.
