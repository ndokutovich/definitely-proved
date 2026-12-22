# ipnet-2.10.1 — IPv4 containment via Kani

Crate: [`ipnet` 2.10.1](https://crates.io/crates/ipnet) (author Kris Price, MIT OR Apache-2.0).
Repository: <https://github.com/krisprice/ipnet>.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `ddc24109865250148c2e0f3d25d4f0f479571723792d3802153c60922a4fb708` |
| `Cargo.toml` SHA-256 | `6c9559cfbc57dc1dc37c40c879abf1669693ba3fc662dc2040b4fc5b8369c659` |
| `src/ipnet.rs` SHA-256 | `789dc930db18c44b6f5edd679f4e561d67a9787aed6dfa31fea224622dfa8fa8` |
| Path | `upstream/ipnet-2.10.1/src/ipnet.rs` |
| Symbol | `Ipv4Net::contains` |
| Adapter | `kani` — direct harness on the vendored Rust crate; no Rattle source port |

## Properties checked

Two Kani harnesses in `kani/src/lib.rs` check IPv4 containment directly against independent
prefix-mask formulas:

1. `ipv4_contains_addr_matches_mask` — address membership for all 32-bit addresses and prefix
   lengths `0..=32`.
2. `ipv4_contains_net_matches_mask` — network containment by prefix length and masked prefix.

## Evidence

`out/kani.json` is produced by `dp verify --package contracts/ipnet-2.10.1 --backend kani` using
Kani 0.68.0 / CBMC 6.11.0. Both harnesses report `verified / model_checked`.

## Boundaries

IPv6 operations, parsing, aggregation, and all other `ipnet` methods are not covered. Kani is a
bounded model checker; results depend on harness assertions/assumptions, unwinding bounds and
Kani/CBMC trust. Evidence concerns the pinned Rust crate directly, not an adapted Rattle source.
