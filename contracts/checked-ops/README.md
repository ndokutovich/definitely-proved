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
| Symbol | `add` at `T = u32` |
| Scope | one helper function, all `Option<u32>` inputs; the `checked_ops!` macro, `sub`/`mul`/`div`/`rem`, other `T`, and signed types are not verified |

## Contract

```
ensures { result ≡ specs.add a b }
```

`specs/Lib.antt` defines `add : Option ℕ → Option ℕ → Option ℕ` by elimination on both options:
`Some(x)` and `Some(y)` give `Some(x + y)` when `x + y ≤ 4294967295`, otherwise `None`; any `None`
input gives `None`.

## Adaptation

The upstream helper is generic:

```rust
pub fn add<T>(a: Option<T>, b: Option<T>) -> Option<T> where T: CheckedAdd {
    a?.checked_add(&b?)
}
```

`contract.json` records the adaptation: `T = u32`; `?` and `checked_add` are expanded into explicit
nested `match` on both options; `u32::checked_add` fails exactly when `x > 4294967295 - y`, so the
adapted body guards `x + y` with that test. The proof is closed by the stock `auto` tactic in
`proofs/Lib.antt`; the separate `app/` consumer calls `add(Some(2), Some(3))` and
`add(Some(4294967295), Some(1))`.

## Checks

```sh
dp generate contracts/checked-ops
dp validate contracts/checked-ops
dp verify --package contracts/checked-ops --rattle-dir /path/to/rattle
dp check checked-ops --rattle-dir /path/to/rattle
```

Observed with `build/rattle` SHA-256 `f33002fb…` (full stages 0–5 bootstrap):

- `//contracts/checked-ops:checked_ops` — `accepted / theorem_verified`.
- `//contracts/checked-ops/app:checked_ops_app` — `accepted / theorem_verified`; prints
  `checked-ops: 5 true`.
- Bounded enumeration: 121 pairs (`None` plus 10 boundary `Some` values, 11×11); 6 mutants
  (`always-none`, `unchecked-add`, `threshold-ge`, `wrong-value`, `none-outer-some`,
  `none-inner-some`) — 6/6 killed, 0 survived, 0 equivalent.
- Rattle mutants: all 6 `rejected / proof_failure`; 0 build/tool errors.
- Native Cargo tests: not run offline because the upstream crate depends on `num-traits` 0.2.

## Boundaries

Source-port with macro-free Option expansion; only `add` for `Option<u32>`; proofs are about MIR
with the usual trusted frontend/backend/model and compiler assumptions; bounded witnesses are
concrete only, while Rattle rejection is universal under the contract. The contract formula and
scope were chosen by a human.
