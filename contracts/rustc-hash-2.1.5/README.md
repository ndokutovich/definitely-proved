# rustc-hash 2.1.5 — Kani contract

Crate: [rustc-hash 2.1.5](https://crates.io/crates/rustc-hash) (Apache-2.0 OR MIT).
Repository: https://github.com/rust-lang/rustc-hash.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `2af34bff64b5830c0d8e220b4e63492bc310b6abc7a97cd7dd4e28899b98ffbf` |
| Source SHA-256 | `cbe9acc21d7a3e1a5e1fd3d356ac6117239f9e1ba61777e31067ab37042c94d3` |
| Adapter | `kani` — direct harness on the vendored Rust crate |

## Properties

- `with_seed_finish_rotates_seed` — For every 64-bit usize seed, FxHasher::with_seed(seed).finish() equals seed.rotate_left(26).
- `default_finish_is_zero` — FxHasher::default().finish() equals zero.

## Boundaries

Direct Kani harness on the unmodified pinned source. Results depend on the bounded harness inputs,
unwinding bounds, and Kani/CBMC trust; other functions and inputs are not covered. Scope: Checked with Kani for FxHasher::with_seed and FxHasher::default finish behavior on 64-bit targets. Write methods, non-zero hash states, 32-bit targets, and hash-map integration are outside this contract.
