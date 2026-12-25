# utf8parse 0.2.2 — Kani contract

Crate: [utf8parse 0.2.2](https://crates.io/crates/utf8parse) (Apache-2.0 OR MIT).
Repository: https://github.com/alacritty/vte.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `06abde3611657adf66d383f00b093d7faecc7fa57071cce2578660c9f1010821` |
| Source SHA-256 | `161f74913ee618b6b059360122c5ca500c8f5d8521014ad06b558693e3a4f7d3` |
| Adapter | `kani` — direct harness on the vendored Rust crate |

## Properties

- `ascii_four_bytes_emit_identically_and_return_to_ground` — Every 4-byte ASCII sequence emits its bytes in order with no invalid sequence and leaves a fresh parser in the ground state.
- `valid_two_byte_sequences_emit_codepoint_and_return_to_ground` — Every valid 2-byte UTF-8 sequence (lead C2..DF, trail 80..BF) emits its expected codepoint once with no invalid sequence and returns a fresh parser to the ground state.

## Boundaries

Direct Kani harness on the unmodified pinned source. Results depend on the bounded harness inputs,
unwinding bounds, and Kani/CBMC trust; other functions and inputs are not covered. Scope: Checked with Kani for every 4-byte ASCII sequence and every valid 2-byte UTF-8 sequence starting from Parser::new(). Other multibyte lengths, malformed sequences, and non-initial parser states are outside this contract.
