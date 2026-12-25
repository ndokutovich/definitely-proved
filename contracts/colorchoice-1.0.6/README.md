# colorchoice 1.0.6 — Kani contract

Crate: [colorchoice 1.0.6](https://crates.io/crates/colorchoice) (MIT OR Apache-2.0).
Repository: https://github.com/rust-cli/anstyle.git.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `8f7f11958434c85b6efac08f8299dc08bd263184ce080232e2168940cda4368e` |
| Source SHA-256 | `9777ea67e426637377c2cb035ff41d2a4dd2a5bd6796d86e2afbfe70a8ba342d` |
| Adapter | `kani` — direct harness on the vendored Rust crate |

## Properties

- `global_choice_roundtrips_all_variants` — The initial global choice is Auto and write_global followed by global returns each of the four ColorChoice variants.

## Boundaries

Direct Kani harness on the unmodified pinned source. Results depend on the bounded harness inputs,
unwinding bounds, and Kani/CBMC trust; other functions and inputs are not covered. Scope: Checked with Kani for all four public ColorChoice variants in sequential single-threaded execution starting from the initial Auto state. Concurrent reads or writes and cross-process behavior are outside this contract.
