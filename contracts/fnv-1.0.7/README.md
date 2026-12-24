# fnv 1.0.7 — Kani contract

Crate: [fnv 1.0.7](https://crates.io/crates/fnv) (Apache-2.0 / MIT).
Repository: https://github.com/servo/rust-fnv.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `3f9eec918d3f24069decb9af1554cad7c880e2da24a9afd88aca000531ab82c1` |
| Source SHA-256 | `32bf17ff841b4c285985d9e9df79c5099318c11bf0436ee8582dec30fc9ec826` |
| Adapter | `kani` — direct harness on the vendored Rust crate |

## Properties

- `fnv1a_4_matches_definition` — FnvHasher::default writing 4 bytes equals the independent 64-bit FNV-1a definition.

## Boundaries

Direct Kani harness on the unmodified pinned source. Results depend on the bounded harness inputs,
unwinding bounds, and Kani/CBMC trust; other functions and lengths are not covered.
