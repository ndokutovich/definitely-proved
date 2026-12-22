# ipnet-2.9.0 — IPv4 containment via Kani

Crate: [`ipnet` 2.9.0](https://crates.io/crates/ipnet) (author Kris Price, MIT OR Apache-2.0).
Repository: <https://github.com/krisprice/ipnet>.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `8f518f335dce6725a761382244631d86cf0ccb2863413590b31338feb467f9c3` |
| `Cargo.toml` SHA-256 | `3c716300c4c8a90b157e7b33679c8bd4daf604368677e9736f38dfc3c7bf0cb6` |
| `src/ipnet.rs` SHA-256 | `a2f2e2c6db97d231b1f07e630ae36b2d1073cb4e5cf8ca25428b595c5cc56a8f` |
| Path | `upstream/ipnet-2.9.0/src/ipnet.rs` |
| Symbol | `Ipv4Net::contains` |
| Adapter | `kani` — direct harness on the vendored Rust crate; no Rattle source port |

## Properties checked

Two Kani harnesses in `kani/src/lib.rs` check IPv4 containment directly against independent
prefix-mask formulas:

1. `ipv4_contains_addr_matches_mask` — address membership for all 32-bit addresses and prefix
   lengths `0..=32`.
2. `ipv4_contains_net_matches_mask` — network containment by prefix length and masked prefix.

## Evidence

`out/kani.json` is produced by `dp verify --package contracts/ipnet-2.9.0 --backend kani` using
Kani 0.68.0 / CBMC 6.11.0. Both harnesses report `verified / model_checked`.

## Boundaries

IPv6 operations, parsing, aggregation, and all other `ipnet` methods are not covered. Kani is a
bounded model checker; results depend on harness assertions/assumptions, unwinding bounds and
Kani/CBMC trust. Evidence concerns the pinned Rust crate directly, not an adapted Rattle source.
