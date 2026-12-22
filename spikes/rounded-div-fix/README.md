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

Upstream merged the fix in PR #35 and released it in `rounded-div` 0.1.5. The maintainer
replaced our initial predicate with an equivalent form that lets compilers precompute the threshold
for constant divisors:

```rust
quotient + (remainder > (divisor - 1) / 2) as $data
```

For a non-zero divisor this is equivalent to `2 * remainder >= divisor`: it preserves
round-to-nearest with ties upward (away from zero for unsigned values), remains `const`-compatible,
and introduces no dependencies.

## Full-range proof

`src/lib.rt` ports the merged 0.1.5 expression `remainder > (divisor - 1) / 2` for all six unsigned
integer types (`u8`, `u16`, `u32`, `u64`, `u128`, `usize`) with:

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

The merged upstream patch (PR #35, released in 0.1.5) changes the macro to
`quotient + (remainder > (divisor - 1) / 2) as $data` and adds
`tests/unsigned_high_divisor.rs` covering all six unsigned integer types and tie rounding. Our
original patch used `remainder >= divisor - remainder`; the maintainer kept correctness and changed
only the comparison form for constant-divisor codegen. The native reproducer for the old 0.1.4 bug
is in [`contracts/rounded-div/repro/`](../../contracts/rounded-div/repro/README.md), and the new
full-range contract package is [`contracts/rounded-div-0.1.5/`](../../contracts/rounded-div-0.1.5/README.md).

## Boundaries

- Rattle proves the adapted Rattle functions about MIR, not the upstream Rust crate itself; the
  upstream fix is validated by native tests and by the matching formula.
- Only unsigned widths are proved here. The signed helpers delegate to the unsigned helpers only
  after reducing operands to magnitudes `≤ 2^(N-1)`, where `remainder < 2^(N-1)` and the original
  shift does not truncate; signed behavior is not formally proved in this spike.
