# rounded-div · rounded integer division contract

Crate: [`rounded-div` 0.1.4](https://crates.io/crates/rounded-div) (author Hoàng Văn Khải, 128k+ downloads).
License: **MIT** (`LICENSE.md` is shipped in the published `.crate`).

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `11dc1f50dc7944fb82cb7ac01b2e0b2356bf7d8b176547b92cd462262d7f8ec3` |
| `Cargo.toml` SHA-256 | `d214a01c8564f7b65a070272374f554cd612658d533ca6321f218e55c9c0db32` |
| `src/lib.rs` SHA-256 | `a99efb688399d7b2f213d169d2abc45a90c1fce13e729b84298ac1d8c3d42fed` |
| Path | `upstream/rounded-div-0.1.4/src/lib.rs` |
| Symbol | `rounded_div_u32(dividend: u32, divisor: u32) -> u32` |
| Scope | one unsigned function for all `u32` dividends and `0 < divisor ≤ 2147483648`; signed variants, other widths, the `RoundedDiv` trait, and `divisor > 2^31` are not verified |

## Contract

```
requires { 0 < divisor × divisor ≤ 2147483648 }
ensures  { result ≡ specs.rounded_div_u32 dividend divisor }
```

`specs.rounded_div_u32` is `dividend / divisor + (2 * (dividend % divisor) ≥ divisor ? 1 : 0)`:
integer division rounded to nearest, with ties rounded upward (away from zero for unsigned).

## Adaptation

`src/lib.rs` defines the function through `unsigned_div_fn!(rounded_div_u32 -> u32);`. The adapter
expands that macro for `u32`, keeps the `quotient` and `remainder` bindings, and normalizes

```rust
quotient + (remainder << 1 >= divisor) as u32
```

to `if remainder * 2 >= divisor { quotient + 1 } else { quotient }`. Under `0 < divisor ≤ 2^31`
this is equivalent and `2 * remainder < 2^32` fits in `u32`. For `divisor > 2^31` the upstream
`remainder << 1` can truncate in `u32`; that range is therefore outside this contract.

## Checks

```sh
dp generate contracts/rounded-div
dp validate contracts/rounded-div
dp verify --package contracts/rounded-div --rattle-dir /path/to/rattle
dp check rounded-div --rattle-dir /path/to/rattle
```

Observed with `build/rattle` SHA-256 `f33002fb…` (full stages 0–5 bootstrap):

- `//contracts/rounded-div:rounded_div` — `accepted / theorem_verified`.
- `//contracts/rounded-div/app:rounded_div_app` — `accepted / theorem_verified`; prints
  `rounded-div: 15 15 14 2` (`59/4`, `58/4`, `57/4`, `7/3`).
- Bounded enumeration: 378 valid `(dividend, divisor)` pairs; 6 mutants (`always-zero`,
  `floor-only`, `ceil-only`, `tie-down`, `threshold-wrong`, `wrong-increment`) — 6/6 killed.
- Rattle mutants: all 6 `rejected / proof_failure`; 0 build/tool errors.
- Native Cargo tests (`dp native-tests rounded-div`, auxiliary, pinned `native/Cargo.lock`): 0 unit
  tests and 2 doctests passed. Upstream declares `decimal-rs 0.1.43` as a dev-dependency (unused by
  `src/lib.rs`, but compiled by Cargo) with transitive `stack-buf 0.1.6`.

## Known upstream bug

The upper divisor bound is not cosmetic. Upstream `0.1.4` computes `remainder << 1` in the same
unsigned type; when `divisor > 2^31` and `remainder >= 2^31`, the shift discards the high bit.
Concrete witness:

```text
rounded_div_u32(2147483648, 2147483649) = 0
exact nearest rounding                   = 1
remainder = 2147483648, remainder << 1 = 0
```

The same defect is present on upstream `master` at commit `fc8d726` and affects all six unsigned
widths. [`repro/`](repro/README.md) contains native Rust regression tests that fail on the pinned
`0.1.4` source for those widths. The overflow-free formula
`remainder >= divisor - remainder` is proved over the full range `0 < divisor` for all six unsigned
widths in [`../../spikes/rounded-div-fix/`](../../spikes/rounded-div-fix/README.md).

## Boundaries

Source-port with macro expansion and shift normalization; only `rounded_div_u32` within the stated
divisor range; proofs are about MIR with the usual trusted frontend/backend/model and compiler
assumptions. Bounded witnesses are concrete only, while Rattle rejection is universal under the
contract.
