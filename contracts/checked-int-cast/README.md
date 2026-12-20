# checked_int_cast · Option-returning contract

Crate: [`checked_int_cast` 1.0.0](https://crates.io/crates/checked_int_cast) from crates.io (~5.4M downloads).
License: **MIT** (declared in `Cargo.toml` and shipped as `LICENSE` in the crate archive).

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `17cc5e6b5ab06331c33589842070416baa137e8b0eb912b008cfd4a78ada7919` |
| `Cargo.toml` SHA-256 | `e642c969dd3a8f92d44cee3b6d912a573d1bb1b718ef23d9acde3330e3a65912` |
| `src/lib.rs` SHA-256 | `7870c0c7498b3151b8a2f76c39030974d4cfdda6ff66842f6d00857a45cc8eda` |
| `LICENSE` SHA-256 | `4cfd27d150fb9f51c03d08a0b2ad026562256b69ea3d385cff850f5e44f837b0` |
| Symbol | `CheckedIntCast::as_u8_checked` at `Self = u32` |
| Scope | one function, all `u32` inputs; other integer pairs are not verified |

## Contract

```
ensures { result ≡ specs.as_u8 value }
```

`specs/Lib.antt` defines `as_u8 value = cond (leb value 255) (some value) none` — `Option<u8>` is
compared as `Option ℕ`. This is the first contract with an **Option return type**.

## Adaptation

`contract.json` records the rules: instantiate `impl_unsigned_as_any!` for `u32 -> u8`; the
`f64` max-range comparison is constant true for `u32 -> u8`; the guard becomes `value > 255`; the body
returns `None` or `Some(value as u8)`. The `as u8` cast is proved safe under the branch guard.

## Proofs and checks

```sh
cargo run --quiet --bin dp -- generate contracts/checked-int-cast
cargo run --quiet --bin dp -- validate contracts/checked-int-cast
cargo run --quiet --bin dp -- verify --package contracts/checked-int-cast --rattle-dir /path/to/rattle
cargo run --quiet --bin dp -- check checked-int-cast --rattle-dir /path/to/rattle
```

Observed with `build/rattle` SHA-256 `f33002fb…` (full stages 0–5 bootstrap):

- `//contracts/checked-int-cast:checked_int_cast` — `accepted / theorem_verified` (Option contract).
- `//contracts/checked-int-cast/app:checked_int_cast_app` — `accepted`, stdout `checked-int-cast: 42 true`.
- 6 mutants (`always-none`, `always-some`, `threshold-254`, `threshold-256`, `wrong-value`,
  `off-by-one-low`) — all `rejected / proof_failure`; 0 build/tool errors.
- Bounded enumeration (`dp`): 307 inputs (`0..=300` + boundaries), 6/6 killed.
- Native Cargo tests: not applicable (upstream has no test target).

## Boundaries

Source-port with macro specialization; only `Self = u32 -> Option<u8>`; proofs about MIR with the
usual trusted frontend/backend/model and compiler assumptions; bounded witnesses come from the finite-domain enumeration;
Rattle rejection is universal under the contract.
