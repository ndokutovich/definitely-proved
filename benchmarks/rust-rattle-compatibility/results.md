# Rust → Rattle compatibility benchmark

Generated: 2026-12-23T04:29:15.126694+00:00. Method: `dp import` on the top 100 crates.io
crates (fixed list in `benchmarks/rust-rattle-compatibility/crates.json`), generated Bazel packages from original `.rs`
sources, unproved Rattle build in WSL with pinned Rattle, then proved build for crates whose
unproved build was accepted; failures classified by `dp import --diagnose-log`.

## Summary

- Imported (dependencies resolved): **100/100**
- Unproved build accepted: **18/100**
- Proved build accepted: **13/100**
- Unproved failures: 80, blockers: 2, timeouts: 0
- Root vs dependency attribution (failed/blocked/timeout): {'root': 38, 'dependency': 44, 'unknown': 0}

### Compatibility by dependency graph and platform

| Slice | Total | Unproved accepted | Proved accepted |
|---|---:|---:|---:|
| Dependency-free (`1` imported package) | 49 | 17 | 12 |
| With dependencies (`>1` imported packages) | 51 | 1 | 1 |
| Non-platform (excluding `windows*`) | 91 | 10 | 5 |

- Multi-package unproved failures: 48; without a root-package blocker: 44.
- The only accepted crate with dependencies: windows-targets.

### Unproved blocker categories (crates affected)

| Category | Crates |
|---|---:|
| `unsized-type` | 15 |
| `union-unsupported` | 13 |
| `syntax-unsupported` | 10 |
| `unresolved-name` | 8 |
| `trait-resolution` | 7 |
| `generic-const` | 6 |
| `importer-blocked-dependency` | 6 |
| `macro-module` | 6 |
| `unsupported-attribute` | 5 |
| `dependent-error` | 4 |
| `drop-bound-unsupported` | 4 |
| `unsafe-required` | 4 |
| `unsized-pointer-cast` | 4 |
| `unsupported-macro` | 4 |
| `missing-method` | 3 |
| `final-trait-method-override` | 2 |
| `importer_blocker` | 2 |
| `pointer-type-mismatch` | 2 |
| `closure-type` | 1 |

### Proved blocker categories (crates affected)

| Category | Crates |
|---|---:|
| `proof-failure` | 4 |
| `auto-trait-unsupported` | 1 |
| `module-file-missing` | 1 |

### Packages blocking most crates

| Package | Crates | Samples |
|---|---:|---|
| `serde_core-1.0.230` | 6 | serde, serde_json, time, toml, toml_datetime, toml_edit |
| `memchr-2.8.4` | 5 | aho-corasick, memchr, regex, regex-automata, winnow |
| `itoa-1.0.19` | 4 | http, http-body, itoa, serde_json |
| `libc-0.2.192` | 4 | errno, getrandom, libc, socket2 |
| `pin-project-lite-0.2.19` | 4 | hyper, pin-project-lite, rustls, tokio |
| `typenum-1.20.1` | 4 | block-buffer, crypto-common, digest, typenum |
| `cpufeatures-0.3.2` | 3 | cpufeatures, rand, sha2 |
| `proc-macro2-1.0.107` | 3 | proc-macro2, quote, syn |
| `smallvec-1.16.7` | 3 | parking_lot, parking_lot_core, smallvec |
| `clap_lex-1.1.2` | 2 | clap, clap_lex |
| `displaydoc-0.2.7` | 2 | idna, url |
| `either-1.19.0` | 2 | either, itertools |
| `futures-core-0.3.34` | 2 | futures-channel, futures-core |
| `linux-raw-sys-0.12.1` | 2 | linux-raw-sys, rustix |
| `log-0.4.35` | 2 | log, mio |
| `percent-encoding-2.3.2` | 2 | form_urlencoded, percent-encoding |
| `shlex-2.0.1` | 2 | cc, shlex |
| `zerocopy-0.8.66` | 2 | ppv-lite86, zerocopy |
| `anyhow-1.0.105` | 1 | anyhow |
| `autocfg-1.5.2` | 1 | autocfg |
| `base64-0.23.1` | 1 | base64 |
| `bytes-1.12.2` | 1 | bytes |
| `crossbeam-utils-0.8.23` | 1 | crossbeam-utils |
| `find-msvc-tools-0.1.18` | 1 | cc |
| `foldhash-0.2.0` | 1 | hashbrown |
| `futures-io-0.3.34` | 1 | futures-io |
| `futures-macro-0.3.34` | 1 | futures-util |
| `futures-sink-0.3.34` | 1 | futures-sink |
| `futures-task-0.3.34` | 1 | futures-task |
| `hashbrown-0.17.2` | 1 | indexmap |

## Matrix

| Crate | Version | Deps | Unproved | Unproved blockers | Proved | Proved blockers |
|---|---|---:|---|---|---|---|
| `aho-corasick` | 1.1.5 | 2 | failed | union-unsupported | — | — |
| `anyhow` | 1.0.105 | 1 | failed | syntax-unsupported, unsized-type | — | — |
| `autocfg` | 1.5.2 | 1 | failed | syntax-unsupported | — | — |
| `base64` | 0.23.1 | 1 | failed | unsupported-attribute | — | — |
| `bitflags` | 2.13.2 | 1 | accepted | — | failed | module-file-missing |
| `block-buffer` | 0.12.3 | 3 | failed | dependent-error, generic-const | — | — |
| `bytes` | 1.12.2 | 1 | failed | syntax-unsupported | — | — |
| `cc` | 1.15.0 | 3 | failed | missing-method, unresolved-name | — | — |
| `cfg-if` | 1.0.5 | 1 | accepted | — | accepted | — |
| `clap` | 4.6.10 | 11 | failed | unsized-type | — | — |
| `clap_lex` | 1.1.2 | 1 | failed | unsized-type | — | — |
| `cpufeatures` | 0.3.2 | 1 | failed | unsupported-macro | — | — |
| `crossbeam-utils` | 0.8.23 | 1 | failed | union-unsupported | — | — |
| `crypto-common` | 0.2.2 | 3 | failed | dependent-error, generic-const | — | — |
| `digest` | 0.11.3 | 5 | failed | dependent-error, generic-const | — | — |
| `either` | 1.19.0 | 1 | failed | unsized-type | — | — |
| `equivalent` | 1.0.3 | 1 | accepted | — | accepted | — |
| `errno` | 0.3.15 | 2 | failed | unsafe-required, unsupported-attribute | — | — |
| `fastrand` | 2.5.0 | 1 | accepted | — | accepted | — |
| `form_urlencoded` | 1.2.3 | 2 | failed | pointer-type-mismatch, unsized-type | — | — |
| `futures-channel` | 0.3.34 | 2 | failed | trait-resolution | — | — |
| `futures-core` | 0.3.34 | 1 | failed | trait-resolution | — | — |
| `futures-io` | 0.3.34 | 1 | failed | trait-resolution | — | — |
| `futures-sink` | 0.3.34 | 1 | failed | trait-resolution | — | — |
| `futures-task` | 0.3.34 | 1 | failed | unsized-type | — | — |
| `futures-util` | 0.3.34 | 10 | failed | importer-blocked-dependency | — | — |
| `generic-array` | 1.4.5 | 3 | failed | importer-blocked-dependency | — | — |
| `getrandom` | 0.4.4 | 3 | failed | unsafe-required, unsupported-attribute | — | — |
| `hashbrown` | 0.17.2 | 4 | failed | closure-type | — | — |
| `heck` | 0.5.0 | 1 | failed | unsized-type | — | — |
| `http` | 1.6.0 | 3 | failed | unsized-pointer-cast, unsized-type | — | — |
| `http-body` | 1.1.0 | 4 | failed | unsized-pointer-cast, unsized-type | — | — |
| `hyper` | 1.13.1 | 7 | failed | drop-bound-unsupported | — | — |
| `idna` | 1.1.0 | 30 | failed | importer-blocked-dependency | — | — |
| `indexmap` | 2.15.0 | 3 | failed | unsized-type | — | — |
| `itertools` | 0.16.0 | 2 | failed | unsized-type | — | — |
| `itoa` | 1.0.19 | 1 | failed | unsized-pointer-cast, unsized-type | — | — |
| `lazy_static` | 1.5.1 | 1 | failed | unresolved-name | — | — |
| `libc` | 0.2.192 | 1 | failed | unsafe-required, unsupported-attribute | — | — |
| `linux-raw-sys` | 0.12.1 | 1 | failed | union-unsupported | — | — |
| `lock_api` | 0.5.0 | 2 | failed | generic-const | — | — |
| `log` | 0.4.35 | 1 | failed | syntax-unsupported | — | — |
| `memchr` | 2.8.4 | 1 | failed | union-unsupported | — | — |
| `miniz_oxide` | 0.9.1 | 2 | failed | missing-method, trait-resolution, unsized-type | — | — |
| `mio` | 1.2.6 | 3 | failed | syntax-unsupported | — | — |
| `num-traits` | 0.2.19 | 1 | failed | generic-const | — | — |
| `once_cell` | 1.21.4 | 1 | failed | final-trait-method-override | — | — |
| `parking_lot` | 0.13.0 | 6 | failed | syntax-unsupported, union-unsupported | — | — |
| `parking_lot_core` | 0.10.0 | 3 | failed | syntax-unsupported, union-unsupported | — | — |
| `percent-encoding` | 2.3.2 | 1 | failed | pointer-type-mismatch, unsized-type | — | — |
| `pin-project-lite` | 0.2.19 | 1 | failed | drop-bound-unsupported | — | — |
| `ppv-lite86` | 0.2.21 | 2 | failed | union-unsupported | — | — |
| `proc-macro2` | 1.0.107 | 2 | failed | unresolved-name | — | — |
| `quote` | 1.0.47 | 3 | failed | unresolved-name | — | — |
| `rand` | 0.10.5 | 7 | failed | unsupported-macro | — | — |
| `rand_chacha` | 0.10.1 | 4 | failed | trait-resolution | — | — |
| `rand_core` | 0.1.1 | 1 | failed | syntax-unsupported | — | — |
| `regex` | 1.13.2 | 5 | failed | union-unsupported | — | — |
| `regex-automata` | 0.4.19 | 4 | failed | union-unsupported | — | — |
| `regex-syntax` | 0.8.12 | 1 | failed | trait-resolution | — | — |
| `rustc-hash` | 2.1.5 | 1 | accepted | — | accepted | — |
| `rustix` | 1.1.7 | 5 | failed | union-unsupported | — | — |
| `rustls` | 0.24.0-dev.4 | 9 | failed | drop-bound-unsupported, unresolved-name | — | — |
| `ryu` | 1.0.23 | 1 | accepted | — | failed | proof-failure |
| `scopeguard` | 1.2.0 | 1 | accepted | — | failed | auto-trait-unsupported, proof-failure |
| `semver` | 1.0.28 | 1 | accepted | — | failed | proof-failure |
| `serde` | 1.0.230 | 2 | failed | macro-module | — | — |
| `serde_derive` | 1.0.230 | 5 | blocked | importer_blocker | — | — |
| `serde_json` | 1.0.157 | 5 | failed | macro-module, unresolved-name, unsized-pointer-cast, unsized-type | — | — |
| `sha2` | 0.11.3 | 9 | failed | unsupported-macro | — | — |
| `shlex` | 2.0.1 | 1 | failed | missing-method | — | — |
| `slab` | 0.4.12 | 1 | failed | final-trait-method-override | — | — |
| `smallvec` | 1.16.7 | 1 | failed | syntax-unsupported, union-unsupported | — | — |
| `socket2` | 0.6.7 | 2 | failed | unsafe-required, unsupported-attribute | — | — |
| `strsim` | 0.11.1 | 1 | accepted | — | accepted | — |
| `syn` | 3.0.10 | 4 | failed | unresolved-name | — | — |
| `thiserror` | 2.0.21 | 6 | failed | importer-blocked-dependency | — | — |
| `thiserror-impl` | 2.0.21 | 5 | blocked | importer_blocker | — | — |
| `time` | 0.3.55 | 6 | failed | macro-module | — | — |
| `tokio` | 1.55.0 | 2 | failed | drop-bound-unsupported | — | — |
| `toml` | 1.2.3+spec-1.1.0 | 10 | failed | macro-module | — | — |
| `toml_datetime` | 1.1.3+spec-1.1.0 | 2 | failed | macro-module | — | — |
| `toml_edit` | 0.25.22+spec-1.1.0 | 10 | failed | macro-module | — | — |
| `tracing` | 0.1.45 | 8 | failed | importer-blocked-dependency | — | — |
| `tracing-core` | 0.1.37 | 1 | failed | syntax-unsupported | — | — |
| `typenum` | 1.20.1 | 1 | failed | dependent-error, generic-const | — | — |
| `unicode-ident` | 1.0.27 | 1 | accepted | — | failed | proof-failure |
| `url` | 2.5.9 | 35 | failed | importer-blocked-dependency | — | — |
| `version_check` | 0.9.5 | 1 | failed | unresolved-name | — | — |
| `windows-sys` | 0.101.0 | 2 | failed | unsupported-macro | — | — |
| `windows-targets` | 0.53.5 | 2 | accepted | — | accepted | — |
| `windows_aarch64_gnullvm` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_aarch64_msvc` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_i686_gnu` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_i686_msvc` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_x86_64_gnu` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_x86_64_gnullvm` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_x86_64_msvc` | 0.53.1 | 1 | accepted | — | accepted | — |
| `winnow` | 1.0.5 | 2 | failed | union-unsupported | — | — |
| `zerocopy` | 0.8.66 | 1 | failed | union-unsupported | — | — |
