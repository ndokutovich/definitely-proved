# Spike: full-range overflow-free rounded division

Response to a rounding bug in upstream `rounded-div` 0.1.4 (also present on upstream `master` at
`fc8d726`): `unsigned_div_fn!` computes `remainder << 1` in the same unsigned type, so when
`divisor > 2^(N-1)` and `remainder >= 2^(N-1)` the high bit is discarded. For example:

```text
rounded_div_u32(2147483648, 2147483649)
upstream = 0
exact nearest rounding = 1
remainder = 2147483648  (remainder << 1 == 0)
```

The candidate fix compares without widening or shifting:

```rust
quotient + (remainder >= divisor - remainder) as $data
```

For any non-zero divisor, `remainder < divisor`, so `divisor - remainder` cannot underflow and the
predicate is equivalent to `2 * remainder >= divisor`, preserving round-to-nearest with ties upward
(away from zero for unsigned values). The expression remains `const`-compatible and introduces no
new dependencies.

## Full-range proof

`src/lib.rt` ports the corrected expression for all six unsigned widths (`u8`, `u16`, `u32`, `u64`,
`u128`, `usize`) with:

```text
requires { 0 < divisor }
ensures  { result ≡ specs.rounded_div dividend divisor }
```

`specs.rounded_div` is `dividend / divisor + (2 * (dividend % divisor) >= divisor ? 1 : 0)` over
natural numbers. The upper divisor bound is gone: the precondition is only `0 < divisor`.

Verified with `dp verify --package spikes/rounded-div-fix --target rounded_div_fix --rattle-dir ...`
using `build/rattle` SHA-256 `f33002fb…`:

- `//spikes/rounded-div-fix:rounded_div_fix` — `accepted / theorem_verified`.
- All six functions prove with the stock `auto` tactic; no axioms were added.

`out/verify.json` records the run. It has `"contract": null` because this spike is not a third-party
contract package; the contract clauses are in `src/lib.rt`, and the generic verification trust
boundary still applies.

## Native patch

The candidate upstream patch changes the macro to
`quotient + (remainder >= divisor - remainder) as $data` and adds
`tests/unsigned_high_divisor.rs` covering all six unsigned widths and tie rounding. Against upstream
`master`, the new tests fail on six widths before the patch and the full `cargo test --locked` suite
(112 tests) passes after it. The native reproducer is in
[`contracts/rounded-div/repro/`](../../contracts/rounded-div/repro/README.md).

## Boundaries

- Rattle proves the adapted Rattle functions about MIR, not the upstream Rust crate itself; the
  upstream fix is validated by native tests and by the matching formula.
- Only unsigned widths are proved here. The signed helpers delegate to the unsigned helpers only
  after reducing operands to magnitudes `≤ 2^(N-1)`, where `remainder < 2^(N-1)` and the original
  shift does not truncate; signed behavior is not formally proved in this spike.
