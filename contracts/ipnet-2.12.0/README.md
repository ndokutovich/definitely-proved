# ipnet-2.12.0 — IPv4 containment via Kani

Crate: [`ipnet` 2.12.0](https://crates.io/crates/ipnet) (author Kris Price, MIT OR Apache-2.0).
Repository: <https://github.com/krisprice/ipnet>.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `d98f6fed1fde3f8c21bc40a1abb88dd75e67924f9cffc3ef95607bad8017f8e2` |
| `Cargo.toml` SHA-256 | `a3982779105a0905542614ff3f7d04a60ecbf9043a96f0ce3c73382d37a73fa9` |
| `src/ipnet.rs` SHA-256 | `74a6179545e0db8f33786ee3037e80553b9de8e0ba043d6f0c6101f3240b72b2` |
| Path | `upstream/ipnet-2.12.0/src/ipnet.rs` |
| Symbol | `Ipv4Net::contains` |
| Adapter | `kani` — direct harness on the vendored Rust crate; no Rattle source port |

## Properties checked

Two Kani harnesses in `kani/src/lib.rs` check the implementation directly against independent
prefix-mask formulas:

1. `ipv4_contains_addr_matches_mask`: `Ipv4Net::contains(&Ipv4Addr)` equals prefix-mask membership
   for every 32-bit address and prefix length `0..=32`.
2. `ipv4_contains_net_matches_mask`: `Ipv4Net::contains(&Ipv4Net)` equals prefix-length order plus
   equality of masked prefixes for every pair of IPv4 networks.

## Evidence

`out/kani.json` is produced by `dp verify --package contracts/ipnet-2.12.0 --backend kani` using
Kani 0.68.0 / CBMC 6.11.0. Both harnesses are expected to report `verified / model_checked`.

## Boundaries

IPv6 operations, parsing, aggregation, and all other `ipnet` methods are not covered. Kani is a
bounded model checker: results depend on harness assertions/assumptions, unwinding bounds and
Kani/CBMC tool trust. Evidence concerns the pinned Rust crate directly, not an adapted Rattle
source. `dp validate` verifies the pinned upstream archive and files; `dp generate` is a no-op
for the direct Kani harness.
