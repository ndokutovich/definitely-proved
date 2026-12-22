# rounded-div 0.1.5 — full-range rounded division contract

Crate: [`rounded-div` 0.1.5](https://crates.io/crates/rounded-div) (author Hoàng Văn Khải, MIT).

Upstream merged the overflow fix in [PR #35](https://github.com/KSXGitHub/rounded-div/pull/35) and
released `0.1.5` with the equivalent, constant-divisor-friendly form:

```rust
let quotient = dividend / divisor;
let remainder = dividend % divisor;
quotient + (remainder > (divisor - 1) / 2) as $data
```

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `e1df72bc2a0443ec3105f3cfb109434c9541864b3b5d60f29ada88b2cd7c5055` |
| `Cargo.toml` SHA-256 | `c93c3c85adb162bcadce4a2cd1d50d19bc52a3264dfb85073de722f824fc5989` |
| `src/lib.rs` SHA-256 | `38b67903a268b615d6cb7ff09ee533c2cdaab6c7237cc6c45138a139dd6748fe` |
| Path | `upstream/rounded-div-0.1.5/src/lib.rs` |
| Scope | `rounded_div_u32(dividend: u32, divisor: u32) -> u32` for all `u32` dividends and **all non-zero divisors** (`0 < divisor`) |

## Contract

```text
requires { 0 < divisor }
ensures  { result ≡ specs.rounded_div_u32 dividend divisor }
```

`specs.rounded_div_u32` is `dividend / divisor + (2 * (dividend % divisor) >= divisor ? 1 : 0)`.
The upper bound `divisor ≤ 2^31` from the 0.1.4 contract is gone.

## Evidence

- `//contracts/rounded-div-0.1.5:rounded_div` — `accepted / theorem_verified` with `build/rattle`
  SHA-256 `f33002fb…`.
- `//contracts/rounded-div-0.1.5/app:rounded_div_app` — `accepted / theorem_verified`; prints
  `rounded-div-0.1.5: 15 15 14 2 1` (the last value is the former bug witness pair
  `2147483648 / 2147483649 → 1`).
- Bounded enumeration: 441 boundary pairs; 6/6 mutants killed.
- `spikes/rounded-div-fix/` proves the same merged formula for all six unsigned integer types
  (`u8`, `u16`, `u32`, `u64`, `u128`, `usize`) with `requires { 0 < divisor }`.
- `contracts/rounded-div/` remains the historical 0.1.4 contract with the recorded
  `known_failures` witness; `contracts/rounded-div/repro/` reproduces the old bug natively.

## Boundaries

Source-port with macro expansion for `rounded_div_u32`; signed variants, other widths, and the
`RoundedDiv` trait are not verified in this package. Proofs are about MIR, with the usual trusted
frontend/backend/model and compiler assumptions.
