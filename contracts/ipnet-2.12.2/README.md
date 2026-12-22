# ipnet-2.12.2 — IPv4 containment via Kani

Crate: [`ipnet` 2.12.2](https://crates.io/crates/ipnet) (author Kris Price, MIT OR Apache-2.0).
Repository: <https://github.com/krisprice/ipnet>.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `791930b43c0d5973160d90a8f3894509f2b273430f5c5c73b668636d0287c5c0` |
| `Cargo.toml` SHA-256 | `bdea4abbfc8d54f3b1ef43530abb5facd0bba113eee702a6a45439ad2cb23a07` |
| `src/ipnet.rs` SHA-256 | `4e06ef158eac44a601808ad8eae2b59c48eb5fb30d79616f936ef011ce428417` |
| Path | `upstream/ipnet-2.12.2/src/ipnet.rs` |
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

`out/kani.json` is produced by `dp verify --package contracts/ipnet-2.12.2 --backend kani` using
Kani 0.68.0 / CBMC 6.11.0. Both harnesses are expected to report `verified / model_checked`.

## Boundaries

IPv6 operations, parsing, aggregation, and all other `ipnet` methods are not covered. Kani is a
bounded model checker: results depend on harness assertions/assumptions, unwinding bounds and
Kani/CBMC tool trust. Evidence concerns the pinned Rust crate directly, not an adapted Rattle
source. `dp validate` verifies the pinned upstream archive and files; `dp generate` is a no-op
for the direct Kani harness.
