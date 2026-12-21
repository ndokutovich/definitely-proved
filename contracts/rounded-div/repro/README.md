# Native regression reproducer

Tests the vendored upstream `rounded-div` 0.1.4 source against the rounding contract for the upper
half of the unsigned divisor range. Every test is expected to **fail** on unmodified 0.1.4:

- `rounded_div_u32(2147483648, 2147483649)` returns `0`, while `0.9999999995...` rounds to `1`.
- The same shift truncation occurs for `u8`, `u16`, `u64`, `u128`, and `usize`.

Run:

```sh
cargo test --manifest-path contracts/rounded-div/repro/Cargo.toml --offline --locked
```

`src/lib.rs` adapts `unsigned_div_fn!(... -> u32)` by expanding the macro and normalizing
`quotient + (remainder << 1 >= divisor) as u32` to an overflow-safe multiply-by-two comparison under
the contract precondition `0 < divisor ≤ 2^31`. The bug above is outside that contract and is the
reason for the upper bound.

Candidate upstream fix and full-range Rattle proof live in
[`../../../spikes/rounded-div-fix/`](../../../spikes/rounded-div-fix/README.md).
