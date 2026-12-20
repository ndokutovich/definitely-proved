# partial-min-max · external contract

Crate: [`partial-min-max` 0.4.0](https://crates.io/crates/partial-min-max) (author Nick Fitzgerald).
License: **MIT/Apache-2.0** (declared in `Cargo.toml`; the published `.crate` ships no license files).

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `6448add382c60bbbc64f9dab41309a12ec530c05191601042f911356ac09758c` |
| `Cargo.toml` SHA-256 | `1b927a2e9d655a20444fc4015be795f9340f8dffc012068f47a363a9dc1b86a1` |
| `src/lib.rs` SHA-256 | `0f48f65ca34e7a012b150d4792524660a96efddf1520bf1eae66224ec8f84760` |
| Path | `upstream/partial-min-max-0.4.0/src/lib.rs` |
| Symbol | `min` at `T = u32` |
| Scope | one function, all `u32` inputs; `max`, other `T`, and partial-order edge cases are not verified |

## Contract

```
ensures { result ≡ specs.min a b }
```

`specs/Lib.antt` defines `min a b = cond (ltb a b) a b`: `a` when `a < b`, otherwise `b`.
For `u32` this is the total-order minimum (`min a b`).

## Adaptation

The package was scaffolded live from crates.io by `dp add`. `contract.json` records the rules:
`min<T: PartialOrd>` is specialized to `T = u32`; the `if a < b { a } else { b }` body is copied
verbatim. The proof is closed by the stock `auto` tactic in `proofs/Lib.antt`.

## Checks

```sh
cargo run --quiet --bin dp -- generate contracts/partial-min-max
cargo run --quiet --bin dp -- validate contracts/partial-min-max
cargo run --quiet --bin dp -- verify --package contracts/partial-min-max --rattle-dir /path/to/rattle
```

Observed with `build/rattle` SHA-256 `f33002fb…` (full stages 0–5 bootstrap):

- `//contracts/partial-min-max:partial_min_max` — `accepted / theorem_verified`.
- `out/verify.json` records build status, compiler and trust boundaries; no bounded enumeration or
  mutant set is defined for this scaffolded package.

## Boundaries

Source-port with generic specialization; only `min` for `T = u32`; proofs are about MIR with the usual
trusted frontend/backend/model and compiler assumptions; the contract formula and scope were chosen by
a human.
