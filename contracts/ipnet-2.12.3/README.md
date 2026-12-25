# ipnet 2.12.3 — IPv4 containment via Kani

Crate: [`ipnet` 2.12.3](https://crates.io/crates/ipnet) (author Kris Price, MIT OR Apache-2.0).
Repository: <https://github.com/krisprice/ipnet>.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `007d6e6b91097094791302ccc6cd0588e0700ddac5c6829035bcd71eff4dc433` |
| `Cargo.toml` SHA-256 | `2fdffa75b4150bb98d9d12e2b78a7d91ab78c9db2fab0742dbea7c00562d0058` |
| `src/ipnet.rs` SHA-256 | `e0ad1dea09b8f3fad30f18b465e19433570dbf7fed4ba7f4e6ce6e1e05ec35ba` |
| Path | `upstream/ipnet-2.12.3/src/ipnet.rs` |
| Symbol | `Ipv4Net::contains` |
| Adapter | `kani` — direct harness on the vendored Rust crate; no Rattle source port |

## Properties checked

Three Kani harnesses in `kani/src/lib.rs` check the implementation directly against independent
prefix-mask formulas:

1. `ipv4_contains_addr_matches_mask`: for all 32-bit `addr`, prefix lengths `0..=32` and 32-bit
   `other`, `Ipv4Net::new(addr, prefix).contains(other)` equals
   `(addr & mask(prefix)) == (other & mask(prefix))`.
2. `ipv4_contains_net_matches_mask`: for two IPv4 networks A and B, `A.contains(&B)` equals
   `B.prefix_len >= A.prefix_len` and `(B.addr & mask(A.prefix_len)) ==
   (A.addr & mask(A.prefix_len))`.
3. `ipv4_network_broadcast_netmask_match_prefix`: for every address and prefix length `0..=32`,
   `Ipv4Net::netmask`, `hostmask`, `network`, and `broadcast` equal `mask(prefix)`, `!mask(prefix)`,
   `addr & mask(prefix)`, and `addr | !mask(prefix)`.

## Evidence

`out/kani.json` records Kani `0.68.0` / CBMC `6.11.0` in WSL Ubuntu 24.04:

- `ipv4_contains_addr_matches_mask` — `verified / model_checked`;
- `ipv4_contains_net_matches_mask` — `verified / model_checked`;
- `ipv4_network_broadcast_netmask_match_prefix` — `verified / model_checked`.

`dp verify --package contracts/ipnet-2.12.3 --backend kani` runs all three harnesses.

## Boundaries

IPv6 operations, parsing, aggregation, and other `ipnet` methods are not covered. Kani is a
bounded model checker: results depend on harness assertions/assumptions, unwinding bounds and
Kani/CBMC tool trust. Evidence concerns the pinned Rust crate directly, not an adapted Rattle
source. `dp validate` verifies the pinned upstream archive and files; `dp generate` is a no-op for
the direct Kani harness.
