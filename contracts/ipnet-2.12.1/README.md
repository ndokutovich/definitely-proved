# ipnet-2.12.1 — IPv4 containment via Kani

Crate: [`ipnet` 2.12.1](https://crates.io/crates/ipnet) (author Kris Price, MIT OR Apache-2.0).
Repository: <https://github.com/krisprice/ipnet>.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `6a756c3fac73139e83f14c2d742155dd2b78d3ee56597b419a0579b7bdd6dd78` |
| `Cargo.toml` SHA-256 | `6098b1ed18aaa0c91c2459c40b82b5e3ed0ba5ff646054b5ce55d761d2fcba16` |
| `src/ipnet.rs` SHA-256 | `9ce4419dea178ed3a62c8765746d316f00047e47675a1049e2348b971303e8ab` |
| Path | `upstream/ipnet-2.12.1/src/ipnet.rs` |
| Symbol | `Ipv4Net::contains` |
| Adapter | `kani` — direct harness on the vendored Rust crate; no Rattle source port |

## Properties checked

Two Kani harnesses in `kani/src/lib.rs` check IPv4 containment directly against independent
prefix-mask formulas:

1. `ipv4_contains_addr_matches_mask` — address membership for all 32-bit addresses and prefix
   lengths `0..=32`.
2. `ipv4_contains_net_matches_mask` — network containment by prefix length and masked prefix.

## Evidence

`out/kani.json` is produced by `dp verify --package contracts/ipnet-2.12.1 --backend kani` using
Kani 0.68.0 / CBMC 6.11.0. Both harnesses report `verified / model_checked`.

## Boundaries

IPv6 operations, parsing, aggregation, and all other `ipnet` methods are not covered. Kani is a
bounded model checker; results depend on harness assertions/assumptions, unwinding bounds and
Kani/CBMC trust. Evidence concerns the pinned Rust crate directly, not an adapted Rattle source.
