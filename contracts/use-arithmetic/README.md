# use-arithmetic · Option<bool> divisibility contract

Crate: [`use-arithmetic` 0.0.6](https://crates.io/crates/use-arithmetic) (RustUse Contributors, zero runtime dependencies).
License: **MIT OR Apache-2.0** (declared in `Cargo.toml`).

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `ff4fd7c19d02edb632eb4cbffb27a5f190166e86b648dadea1b570abef1a1708` |
| `Cargo.toml` SHA-256 | see `contract.json.files` |
| `src/divisibility.rs` SHA-256 | `2ed8e1d8661847fcd7aee620a757ddbb7a5b1b9b9ac6c6ca17f9b4f5694f1039` |
| Path | `upstream/use-arithmetic-0.0.6/src/divisibility.rs` |
| Symbol | `checked_is_divisible_by(value: u64, divisor: u64) -> Option<bool>` |
| Scope | one function for all `u64` inputs; `is_divisible_by`, `gcd`, `lcm`, other helpers and other widths are not verified |

## Contract

```
ensures { result ≡ specs.checked_is_divisible_by value divisor }
```

`specs/Lib.antt` defines the result as `Option Bool`: `None` when `divisor = 0`, otherwise
`Some(value % divisor == 0)`. This crate exercises the extended restricted AST: `u64`, `bool`,
`Option<bool>`, arithmetic `%`, comparisons, boolean constructors `Some`/`None`, and the
`is_multiple_of` method normalization.

## Adaptation

`contract.json` records the rules: the pinned function is parsed by the restricted AST parser;
`value.is_multiple_of(divisor)` is normalized to `value % divisor == 0`; the generated Rattle source
keeps the original `if divisor == 0 { None } else { Some(...) }` shape. `dp verify-adaptation`
recomputes `src/lib.rt` from the pinned source and checks the syntactic match.

## Checks

```sh
dp generate contracts/use-arithmetic
dp validate contracts/use-arithmetic
dp verify --package contracts/use-arithmetic --rattle-dir /path/to/rattle
dp check use-arithmetic --rattle-dir /path/to/rattle
```

Observed with `build/rattle` SHA-256 `f33002fb…` (full stages 0–5 bootstrap):

- `//contracts/use-arithmetic:use_arithmetic` — `accepted / theorem_verified`.
- Bounded enumeration: 16 pairs (`0..=3`), 22 mutants — 21 killed, 1 equivalent
  (`divisor <= 0` is equivalent to `divisor == 0` on `u64`).
- Rattle mutants: 21 non-equivalent mutants `rejected / proof_failure`; the equivalent mutant
  `accepted / theorem_verified`; 0 build/tool errors.
- Differential oracle: 16 inputs, 0 mismatches between pinned upstream Rust (release harness) and
  adapted AST semantics (`out/differential.json`).
- Native upstream tests are not run automatically because the manifest requires `rust-version`
  1.95.0, newer than the pinned verification toolchain 1.93.1 (`native_tests.status = not_run`).

## Rattle library

The registry entry also exposes the complete multi-file Rattle port from
[`ports/use-arithmetic`](../../ports/use-arithmetic/) through `rattle.package` in `contract.json`
(`rattle.target = "use_arithmetic"`). `dp add use-arithmetic@0.0.6` materializes all ten `src/*.rt`
modules, `specs/Lib.antt`, `proofs/Lib.antt`, `proofs/Invariants.antt`, and the app/README files;
the package is verified by Rattle and was clean-installed from an HTTP registry in the 0.2.1
stabilization check (`gcd=6 even=true`). The verification contract above remains scoped to
`checked_is_divisible_by`; the full port's wider proved API and its trust boundaries are described in
`ports/use-arithmetic/README.md`.

## Boundaries

Source-port with restricted AST extraction and `is_multiple_of` normalization; only
`checked_is_divisible_by` for `u64`; proofs are about MIR with the usual trusted
frontend/backend/model and compiler assumptions; bounded witnesses and differential checks are
empirical only, while Rattle rejection is universal under the contract.
