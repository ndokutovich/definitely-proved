# ipnet-2.11.0 — IPv4 containment via Kani

Crate: [`ipnet` 2.11.0](https://crates.io/crates/ipnet) (author Kris Price, MIT OR Apache-2.0).
Repository: <https://github.com/krisprice/ipnet>.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `469fb0b9cefa57e3ef31275ee7cacb78f2fdca44e4765491884a2b119d4eb130` |
| `Cargo.toml` SHA-256 | `4576040c6857ee3883c6ebd45f5f0dd1ed533d87343ffc190e44554172e8e29d` |
| `src/ipnet.rs` SHA-256 | `74a6179545e0db8f33786ee3037e80553b9de8e0ba043d6f0c6101f3240b72b2` |
| Path | `upstream/ipnet-2.11.0/src/ipnet.rs` |
| Symbol | `Ipv4Net::contains` |
| Adapter | `kani` — direct harness on the vendored Rust crate; no Rattle source port |

## Properties checked

Two Kani harnesses in `kani/src/lib.rs` check IPv4 containment directly against independent
prefix-mask formulas:

1. `ipv4_contains_addr_matches_mask` — address membership for all 32-bit addresses and prefix
   lengths `0..=32`.
2. `ipv4_contains_net_matches_mask` — network containment by prefix length and masked prefix.

## Evidence

`out/kani.json` is produced by `dp verify --package contracts/ipnet-2.11.0 --backend kani` using
Kani 0.68.0 / CBMC 6.11.0. Both harnesses report `verified / model_checked`.

## Boundaries

IPv6 operations, parsing, aggregation, and all other `ipnet` methods are not covered. Kani is a
bounded model checker; results depend on harness assertions/assumptions, unwinding bounds and
Kani/CBMC trust. Evidence concerns the pinned Rust crate directly, not an adapted Rattle source.
