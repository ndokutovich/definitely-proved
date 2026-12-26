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
- `post_accepts_valid_transfer` — a valid fresh post returns status 1 and increments `count`.
- `post_updates_exact_balances` — a successful post changes exactly the debit and credit accounts by `amount` and leaves the others unchanged.
- `reverse_accepts_valid_entry` — a valid unreversed entry with sufficient bounds returns status 2, keeps `count`, and marks the entry reversed.
- `reverse_applies_opposite_posting` — a successful reverse applies the exact opposite transfer and leaves the other accounts unchanged.
- `post_journal_entry_exact` — a successful post records the exact entry contents and preserves previous entries.
- `reverse_preserves_history` — a successful reverse marks only the target entry, preserving other flags and historical fields.
- `status_limits` — `post` returns 0/1, `reverse` returns 0/2, `step` returns 0/1/2.
- `step_valid_dispatch` — valid kind-1/kind-2 operations through `step` return 1/2 with exact balance effects.
- `post_then_reverse_restores_balances` — valid post followed by immediate reverse restores the original balances and preserves history.

## Boundaries

Single currency, fixed four-account chart, bounded journal capacity four and bounded `u32`
balances. No persistence, concurrency, multi-currency exchange, lots, or reporting; `step` is
pure and has no IO. Proofs are over Rattle source/MIR with the pinned toolchain; build and
proof trust boundaries are those in `out/verify.json`. The public mutation plan `strength.json`
is executed by `dp strength rattle-ledger-core --rattle-dir <rattle>`; the current report
`out/strength.json` (schema `definitely-proved.strength.v2`) records **12/12 semantic mutations
failing proof checking** — 11 `counterexample` with explicit witnesses and 1 `proof_inconclusive`
— and 0 survived, 0 compile errors, 0 timeouts, 0 tool errors. The suite covers always-reject
post/reverse/step, ignored amount, duplicate id, status 42, wrong journal amount, erased history,
marking all entries reversed, wrong reversal direction, double reversal, and the composition
skip-reverse mutant. One equivalent control (commuting disjuncts of the `post` rejection guard)
survived. The plan is a fixed suite, not an exhaustive mutation score.
