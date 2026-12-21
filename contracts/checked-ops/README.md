# checked-ops · Option-checked arithmetic contract

Crate: [`checked_ops` 0.1.0](https://crates.io/crates/checked_ops) (author KAMADA Ken'ichi, 54k+ downloads).
License: **BSD-2-Clause** (declared in `Cargo.toml`; the BSD notice is in `src/lib.rs`; the published
`.crate` ships no separate license file).

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `b491d76efc1d99d74de3c8529bee64c62312c275c7eb124f9185291de45801d5` |
| `Cargo.toml` SHA-256 | `0bedc77afb1b20ee01fe3158bf434ec43fbb951c1749744809a7bf1ac36caab7` |
| `src/lib.rs` SHA-256 | `f0848ecbf438c8a53185bd2a5cc6ed4bf7a88a39a68bfde6bed32a139def5f09` |
| Path | `upstream/checked_ops-0.1.0/src/lib.rs` |
| Symbols | `add`, `sub`, `mul`, `div`, `rem` at `T = u32` |
| Scope | five helper functions, all `Option<u32>` inputs; the `checked_ops!` macro, other `T`, and signed types are not verified |

## Contracts

`contract.json` keeps `add` as the primary symbol/contract and lists the other four in `functions`:

```
ensures { result ≡ specs.add a b }
sub: ensures { result ≡ specs.sub a b }
mul: ensures { result ≡ specs.mul a b }
div: ensures { result ≡ specs.div a b }
rem: ensures { result ≡ specs.rem a b }
```

`specs/Lib.antt` defines all five as `Option ℕ → Option ℕ → Option ℕ` by elimination on both
options: `Some(x)`/`Some(y)` return `Some` of the arithmetic result when it fits in u32 (for
division/remainder when `y ≠ 0`), otherwise `None`; any `None` input gives `None`.

## Adaptation

The upstream helpers are generic:

```rust
pub fn add<T>(a: Option<T>, b: Option<T>) -> Option<T> where T: CheckedAdd { a?.checked_add(&b?) }
// sub / mul / div / rem use checked_sub / checked_mul / checked_div / checked_rem
```

`contract.json` records the adaptation: `T = u32`; `?` and `checked_*` are expanded into explicit
nested `match` on both options; overflow/zero guards are:
- `add`: `x > 4294967295 - y` → `None`;
- `sub`: `x < y` → `None`;
- `mul`: `y == 0` → `Some(0)`, else `x > 4294967295 / y` → `None`;
- `div` / `rem`: `y == 0` → `None`.

All five proofs are closed by `auto` in `proofs/Lib.antt`. The same proof file contains a formally
checked AnTT lemma `checked_ops_add_guard` proving the overflow-guard equivalence
`(MAX - y < x) ↔ (MAX < x + y)` for `y ≤ MAX` (`omega`). `app/` calls all five helpers and the
overflowing add; expected output: `checked-ops: 5 true 5 42 4 1`.

## Checks

```sh
dp generate contracts/checked-ops
dp validate contracts/checked-ops
dp verify --package contracts/checked-ops --rattle-dir /path/to/rattle
dp check checked-ops --rattle-dir /path/to/rattle
dp native-tests checked-ops   # auxiliary, pinned Cargo.lock
```

Observed with `build/rattle` SHA-256 `f33002fb…` (full stages 0–5 bootstrap):

- `//contracts/checked-ops:checked_ops` — `accepted / theorem_verified` (all five functions).
- `//contracts/checked-ops/app:checked_ops_app` — `accepted / theorem_verified`; prints
  `checked-ops: 5 true 5 42 4 1`.
- Bounded enumeration: 400 pairs (`None` plus 19 boundary `Some` values, 20×20); 30 mutants
  (6 per helper) — 30/30 killed.
- Rattle mutants: all 30 `rejected / proof_failure`; 0 build/tool errors.
- Auxiliary upstream native tests: `dp native-tests checked-ops` with pinned `native/Cargo.lock`
  (SHA-256 `95e96aa2…`; `num-traits 0.2.19`, `autocfg 1.5.2`) — 8 unit tests + 3 doc tests passed
  (`out/native-tests.json`). This is auxiliary evidence, not part of the Rattle proof; the separate
  `native-tests` CI job runs it.

## Boundaries

Source-port with macro-free Option expansion; only `add`, `sub`, `mul`, `div`, `rem` for
`Option<u32>`; proofs are about MIR with the usual trusted frontend/backend/model and compiler
assumptions; bounded witnesses are concrete only, while Rattle rejection is universal under the
contracts. Native tests are auxiliary empirical evidence about the unmodified upstream crate, not
part of the proof. The contract formulas and scope were chosen by a human.
