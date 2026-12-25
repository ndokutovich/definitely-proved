# byteorder 1.5.1 — Kani contract

Crate: [byteorder 1.5.1](https://crates.io/crates/byteorder) (Unlicense OR MIT).
Repository: https://github.com/BurntSushi/byteorder.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `34fb07aac3b9f547c7af8dc897dfe73c10847b6c71130c364bdd7891d979c816` |
| Source SHA-256 | `a6ecb378ad8a1fa52b7aaa180bea0f0088b504244c3c1004cd48c13c99dcd26a` |
| Adapter | `kani` — direct harness on the vendored Rust crate |

## Properties

- `read_u32_matches_from_be_bytes` — BigEndian::read_u32 over a 4-byte array equals u32::from_be_bytes.
- `write_u32_matches_to_be_bytes` — BigEndian::write_u32 writes value.to_be_bytes for every u32.
- `read_u32_matches_from_le_bytes` — LittleEndian::read_u32 over a 4-byte array equals u32::from_le_bytes.
- `write_u32_matches_to_le_bytes` — LittleEndian::write_u32 writes value.to_le_bytes for every u32.

## Boundaries

Direct Kani harness on the unmodified pinned source. Results depend on the bounded harness inputs,
unwinding bounds, and Kani/CBMC trust; other widths, other endian helpers, and IO traits are not covered.
