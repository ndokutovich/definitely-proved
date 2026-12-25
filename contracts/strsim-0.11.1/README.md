# strsim 0.11.1 — Kani contract

Crate: [strsim 0.11.1](https://crates.io/crates/strsim) (MIT).
Repository: https://github.com/rapidfuzz/strsim-rs.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `7da8b5736845d9f2fcb837ea5d9e2628564b3b043a70948a3f0b778838c5fb4f` |
| Source SHA-256 | `6f0b31f95526ccc0a88ed788b6be9b929bd8ee32fd0c3f38b0399cb7e63954e3` |
| Adapter | `kani` — direct harness on the vendored Rust crate |

## Properties

- `hamming_ascii_equal_length_matches_mismatches` — For every pair of 4-byte ASCII strings, hamming returns Ok(count of differing byte positions).
- `hamming_ascii_different_length_is_error` — For every 4-byte ASCII string and 3-byte ASCII string, hamming returns Err(DifferentLengthArgs).

## Boundaries

Direct Kani harness on the unmodified pinned source. Results depend on the bounded harness inputs,
unwinding bounds, and Kani/CBMC trust; other functions and inputs are not covered. Scope: Checked with Kani for every pair of 4-byte ASCII strings (equal length) and every pair of 4-byte and 3-byte ASCII strings (unequal length). Non-ASCII Unicode, other lengths, and generic_hamming are outside this contract.
