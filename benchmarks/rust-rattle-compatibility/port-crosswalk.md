# Rattle port crosswalk

Generated: 2026-12-26T12:08:35+00:00. Source snapshot: `internal/research/rattle-ecosystem/projects.json`.

This maps crates in our 300-crate benchmark and registry to independent public Rattle port
repositories. A port is a rewrite/proof project, not an upstream contract; presence of a port
does not imply source equivalence or replace a pinned contract.

## Summary

- Benchmark crates with at least one Rattle port: **78/300**
- Distinct port repositories: **78** (owners: `jiayaoqijia` 78)
- Of our 71 unproved-accepted crates: **24** have a Rattle port (16 unchanged + 8 adapted)
- Of our 34 proved-accepted crates: **6** have a Rattle port
- Proved build status across the 78 ported crates: **6** accepted, **18** tested and failed, **54** not run
- Registry packages with a matching port: **14** packages / 8 crates
- Ported crates still blocked in our import matrix: **54**
- Description-only candidates (not counted): **0** crates / 0 repositories

## Registry contracts ↔ Rattle ports

| Registry package | Crate | Rattle port |
|---|---|---|
| `contracts/adler2-2.0.1` | `adler2` | `jiayaoqijia/adler2-rattle` |
| `contracts/byteorder-1.5.1` | `byteorder` | `jiayaoqijia/byteorder-rattle` |
| `contracts/fnv-1.0.7` | `fnv` | `jiayaoqijia/fnv-rattle` |
| `contracts/hex-0.4.3` | `hex` | `jiayaoqijia/hex-rattle` |
| `contracts/ipnet-2.10.1` | `ipnet` | `jiayaoqijia/ipnet-rattle` |
| `contracts/ipnet-2.11.0` | `ipnet` | `jiayaoqijia/ipnet-rattle` |
| `contracts/ipnet-2.12.0` | `ipnet` | `jiayaoqijia/ipnet-rattle` |
| `contracts/ipnet-2.12.1` | `ipnet` | `jiayaoqijia/ipnet-rattle` |
| `contracts/ipnet-2.12.2` | `ipnet` | `jiayaoqijia/ipnet-rattle` |
| `contracts/ipnet-2.12.3` | `ipnet` | `jiayaoqijia/ipnet-rattle` |
| `contracts/ipnet-2.9.0` | `ipnet` | `jiayaoqijia/ipnet-rattle` |
| `contracts/rustc-hash-2.1.5` | `rustc-hash` | `jiayaoqijia/rustc-hash-rattle` |
| `contracts/strsim-0.11.1` | `strsim` | `jiayaoqijia/strsim-rattle` |
| `contracts/utf8parse-0.2.2` | `utf8parse` | `jiayaoqijia/utf8parse-rattle` |

## Our accepted crates that also have a port

| Crate | Our result | Port |
|---|---|---|
| `adler2` | proved | `jiayaoqijia/adler2-rattle` (0★) |
| `base64ct` | unproved (unchanged) | `jiayaoqijia/base64ct-rattle` (0★) |
| `bit-vec` | unproved (adapted) | `jiayaoqijia/bit-vec-rattle` (0★) |
| `byteorder` | unproved (unchanged) | `jiayaoqijia/byteorder-rattle` (0★) |
| `crc32fast` | unproved (unchanged) | `jiayaoqijia/crc32fast-rattle` (0★) |
| `data-encoding` | unproved (unchanged) | `jiayaoqijia/data-encoding-rattle` (0★) |
| `fastrand` | proved | `jiayaoqijia/fastrand-rattle` (0★) |
| `fixedbitset` | unproved (adapted) | `jiayaoqijia/fixedbitset-rattle` (0★) |
| `fnv` | proved | `jiayaoqijia/fnv-rattle` (0★) |
| `foldhash` | unproved (adapted) | `jiayaoqijia/foldhash-rattle` (0★) |
| `form_urlencoded` | unproved (adapted) | `jiayaoqijia/form_urlencoded-rattle` (0★) |
| `hex` | unproved (unchanged) | `jiayaoqijia/hex-rattle` (0★) |
| `httpdate` | proved | `jiayaoqijia/httpdate-rattle` (0★) |
| `itoa` | unproved (adapted) | `jiayaoqijia/itoa-rattle` (0★) |
| `matchit` | unproved (unchanged) | `jiayaoqijia/matchit-rattle` (0★) |
| `once_cell` | unproved (adapted) | `jiayaoqijia/once_cell-rattle` (0★) |
| `percent-encoding` | unproved (adapted) | `jiayaoqijia/percent-encoding-rattle` (0★) |
| `rustc-hash` | proved | `jiayaoqijia/rustc-hash-rattle` (0★) |
| `semver` | unproved (unchanged) | `jiayaoqijia/semver-rattle` (0★) |
| `slab` | unproved (adapted) | `jiayaoqijia/slab-rattle` (0★) |
| `strsim` | proved | `jiayaoqijia/strsim-rattle` (0★) |
| `unicode-ident` | unproved (unchanged) | `jiayaoqijia/unicode-ident-rattle` (0★) |
| `unicode-width` | unproved (unchanged) | `jiayaoqijia/unicode-width-rattle` (0★) |
| `utf8parse` | unproved (unchanged) | `jiayaoqijia/utf8parse-rattle` (0★) |

## Ported crates that our unchanged/adapted import still rejects

`ahash`, `aho-corasick`, `arrayvec`, `base64`, `bytes`, `chrono`, `der`, `either`, `encoding_rs`, `getrandom`, `gimli`, `half`, `hashbrown`, `heck`, `hmac`, `idna`, `indexmap`, `ipnet`, `itertools`, `libm`, `memchr`, `mime`, `miniz_oxide`, `num-bigint`, `num-integer`, `num-traits`, `object`, `ordered-float`, `petgraph`, `phf`, `quick-xml`, `rand_chacha`, `rand_core`, `regex-automata`, `regex-syntax`, `rustls-webpki`, `serde_json`, `sha1`, `sha2`, `shlex`, `siphasher`, `smallvec`, `subtle`, `time`, `tinyvec`, `toml`, `unicode-bidi`, `unicode-normalization`, `unicode-segmentation`, `url`, `uuid`, `winnow`, `zeroize`, `zmij`
