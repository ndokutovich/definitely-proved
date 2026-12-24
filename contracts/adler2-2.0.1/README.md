# adler2 2.0.1 — Kani contract

Crate: [adler2 2.0.1](https://crates.io/crates/adler2) (0BSD OR MIT OR Apache-2.0).
Repository: https://github.com/oyvindln/adler2.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `320119579fcad9c21884f5c4861d16174d0e06250625266f50fe6898340abefa` |
| Source SHA-256 | `4acd41668fe30daffa37084e7e223f268957b816afc1864ffb3f5d6d7adf0890` |
| Adapter | `kani` — direct harness on the vendored Rust crate |

## Properties

- `adler32_4_matches_definition` — adler32_slice over every 4-byte slice equals the independent byte-wise Adler-32 definition.

## Boundaries

Direct Kani harness on the unmodified pinned source. Results depend on the bounded harness inputs,
unwinding bounds, and Kani/CBMC trust; other functions and lengths are not covered.
