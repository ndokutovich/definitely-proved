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

## Generic AST mutations

`dp generate` evaluates the contract predicate and the AST over the bounded domain
`{0, 1, 2, 3}` (including literal boundaries) and generates 14 mutants from the body: parameter and
constant replacements, branch replacements and swap, comparison-operator mutations, and operand
swap. `dp check partial-min-max` materializes every mutant as a separate `.rt` crate under the same
contract and checks it with Rattle.

```sh
dp generate contracts/partial-min-max
dp validate contracts/partial-min-max
dp verify --package contracts/partial-min-max --rattle-dir /path/to/rattle
dp check partial-min-max --rattle-dir /path/to/rattle
```

Observed with `build/rattle` SHA-256 `f33002fb…` (full stages 0–5 bootstrap):

- `//contracts/partial-min-max:partial_min_max` — `accepted / theorem_verified`.
- Bounded enumeration: 16 valid cases, 14 mutants — 13 killed, 0 survived, 1 equivalent
  (`if a <= b { a } else { b }` is extensionally equal to `min` on `u32`).
- Rattle: original accepted; 13 non-equivalent mutants rejected as `proof_failure`; the equivalent
  mutant accepted as `theorem_verified`; 0 build/tool errors.
- Native `cargo test --offline` on the unmodified upstream crate: 3 tests passed.

## Boundaries

Source-port with generic specialization; only `min` for `T = u32`; proofs are about MIR with the usual
trusted frontend/backend/model and compiler assumptions; bounded cases are concrete witnesses only,
while Rattle checks are universal under the contract. The contract formula and scope were chosen by
a human.
