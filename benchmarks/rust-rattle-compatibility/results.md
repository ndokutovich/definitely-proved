# Rust → Rattle compatibility benchmark

Generated: 2026-12-31T05:40:45.598406+00:00. Method: `dp import` on the top 300 crates.io
crates (fixed list in `benchmarks/rust-rattle-compatibility/crates-300.json`), generated Bazel packages from original `.rs`
sources, unproved Rattle build in WSL with pinned Rattle, then proved build for crates whose
unproved build was accepted; failures classified by `dp import --diagnose-log`.

## Summary

- Imported (dependencies resolved): **300/300**
- Unproved build accepted: **55/300**
- Proved build accepted: **33/300**
- Unproved failures: 225, blockers: 20, timeouts: 0
- Root vs dependency attribution (failed/blocked/timeout): {'root': 111, 'dependency': 134, 'unknown': 0}

### Compatibility by dependency graph and platform

| Slice | Total | Unproved accepted | Proved accepted |
|---|---:|---:|---:|
| Dependency-free (`1` imported package) | 130 | 50 | 32 |
| With dependencies (`>1` imported packages) | 170 | 5 | 1 |
| Non-platform (excluding `windows*`) | 288 | 45 | 23 |

- Multi-package unproved failures: 147; without a root-package blocker: 134.
- The only accepted crate with dependencies: crc32fast, utf8_iter, want, wasm-bindgen-shared, windows-targets.

### Published buckets

| Bucket | Total | Unproved accepted | Proved accepted |
|---|---:|---:|---:|
| unchanged | 300 | 55 | 33 |
| automatically adapted | 16 | 16 | 1 |
| manually ported | 0 | 0 | 0 |

### Unproved blocker categories (crates affected)

| Category | Crates |
|---|---:|
| `unsized-type` | 42 |
| `unresolved-name` | 40 |
| `syntax-unsupported` | 39 |
| `importer-blocked-dependency` | 30 |
| `union-unsupported` | 25 |
| `importer_blocker` | 20 |
| `other` | 20 |
| `trait-resolution` | 20 |
| `generic-const` | 17 |
| `drop-bound-unsupported` | 15 |
| `unsized-pointer-cast` | 15 |
| `unsupported-attribute` | 15 |
| `final-trait-method-override` | 12 |
| `unsafe-required` | 12 |
| `unsupported-macro` | 7 |
| `dependent-error` | 6 |
| `macro-module` | 6 |
| `missing-method` | 6 |
| `pointer-type-mismatch` | 4 |
| `closure-type` | 1 |

### Proved blocker categories (crates affected)

| Category | Crates |
|---|---:|
| `proof-failure` | 12 |
| `unresolved-name` | 4 |
| `other` | 3 |
| `auto-trait-unsupported` | 2 |
| `unclassified` | 1 |
| `union-unsupported` | 1 |
| `unsupported-macro` | 1 |

### Packages blocking most crates

| Package | Crates | Samples |
|---|---:|---|
| `pin-project-lite-0.2.19` | 15 | axum-core, event-listener, futures-executor, h2, http-body-util, hyper, hyper-rustls, hyper-util |
| `displaydoc-0.2.7` | 10 | icu_collections, icu_locale_core, icu_normalizer, icu_properties, icu_provider, idna, idna_adapter, tinystr |
| `itoa-1.0.19` | 10 | http, http-body, http-body-util, hyper, hyper-rustls, hyper-util, itoa, serde_json |
| `libc-0.2.192` | 10 | errno, getrandom, is_terminal_polyfill, jobserver, libc, nix, num_cpus, ring |
| `futures-core-0.3.34` | 9 | axum-core, futures-channel, futures-core, futures-executor, h2, http-body-util, hyper-rustls, tokio-stream |
| `memchr-2.8.4` | 9 | addr2line, aho-corasick, backtrace, memchr, nom, object, quick-xml, regex |
| `zeroize-1.9.2` | 7 | rustls, rustls-native-certs, rustls-pemfile, rustls-pki-types, rustls-webpki, tokio-rustls, zeroize |
| `bytes-1.12.2` | 6 | bytes, http, http-body, hyper, hyper-util, tower-http |
| `crossbeam-utils-0.8.23` | 6 | crossbeam-channel, crossbeam-deque, crossbeam-epoch, crossbeam-utils, rayon, rayon-core |
| `log-0.4.35` | 6 | env_logger, hyper-rustls, log, mio, tokio-rustls, tracing-log |
| `serde_core-1.0.230` | 6 | serde, serde_core, serde_json, serde_spanned, serde_urlencoded, toml |
| `anstyle-parse-1.0.1` | 5 | anstream, anstyle-parse, clap, clap_builder, env_logger |
| `num-traits-0.2.19` | 5 | chrono, num-bigint, num-integer, num-traits, ordered-float |
| `once_cell-1.21.4` | 5 | ahash, once_cell, tempfile, tokio-rustls, tracing-log |
| `proc-macro2-1.0.113` | 5 | darling_core, quote, syn, synstructure, wasm-bindgen-macro-support |
| `smallvec-1.16.7` | 5 | addr2line, hyper-rustls, parking_lot, parking_lot_core, smallvec |
| `typenum-1.20.1` | 5 | block-buffer, crypto-common, digest, sha1, typenum |
| `const-oid-0.10.3` | 4 | const-oid, pkcs8, sha2, spki |
| `miniz_oxide-0.9.1` | 4 | backtrace, flate2, miniz_oxide, object |
| `percent-encoding-2.3.2` | 4 | form_urlencoded, percent-encoding, serde_urlencoded, tower-http |
| `anstream-1.0.1` | 3 | anstream, clap, env_logger |
| `clap_lex-1.1.2` | 3 | clap, clap_builder, clap_lex |
| `cpufeatures-0.3.2` | 3 | cpufeatures, rand, sha2 |
| `either-1.19.0` | 3 | either, itertools, rayon |
| `futures-sink-0.3.34` | 3 | futures-sink, h2, tokio-util |
| `hashbrown-0.17.2` | 3 | indexmap, proc-macro-crate, toml_edit |
| `lazy_static-1.5.1` | 3 | lazy_static, sharded-slab, tracing-subscriber |
| `phf_shared-0.14.0` | 3 | phf, phf_generator, phf_shared |
| `siphasher-1.0.6` | 3 | phf, phf_generator, phf_shared |
| `slab-0.4.12` | 3 | futures-executor, h2, slab |

## Matrix

| Crate | Version | Deps | Unproved | Unproved blockers | Proved | Proved blockers |
|---|---|---:|---|---|---|---|
| `addr2line` | 0.27.1 | 19 | failed | other, syntax-unsupported, union-unsupported, unsized-type | — | — |
| `adler2` | 2.0.1 | 1 | accepted | — | accepted | — |
| `ahash` | 0.8.17 | 6 | failed | final-trait-method-override | — | — |
| `aho-corasick` | 1.1.5 | 2 | failed | union-unsupported | — | — |
| `allocator-api2` | 0.2.22 | 1 | failed | unresolved-name | — | — |
| `anstream` | 1.0.1 | 7 | failed | syntax-unsupported, unsized-pointer-cast, unsized-type | — | — |
| `anstyle` | 1.0.15 | 1 | accepted | — | failed | proof-failure |
| `anstyle-parse` | 1.0.1 | 2 | failed | unsized-pointer-cast, unsized-type | — | — |
| `anstyle-query` | 1.1.6 | 1 | accepted | — | accepted | — |
| `anyhow` | 1.0.105 | 1 | failed | syntax-unsupported, unsized-type | — | — |
| `arrayvec` | 0.7.9 | 1 | failed | syntax-unsupported | — | — |
| `async-trait` | 0.1.92 | 5 | blocked | importer_blocker | — | — |
| `atomic-waker` | 1.1.2 | 1 | accepted | — | failed | proof-failure |
| `autocfg` | 1.5.2 | 1 | failed | syntax-unsupported | — | — |
| `axum` | 0.8.9 | 46 | failed | importer-blocked-dependency | — | — |
| `axum-core` | 0.5.6 | 12 | failed | drop-bound-unsupported, other, trait-resolution, unresolved-name | — | — |
| `backtrace` | 0.3.77 | 10 | failed | missing-method, union-unsupported, unsized-type | — | — |
| `base64` | 0.23.1 | 1 | failed | unsupported-attribute | — | — |
| `base64ct` | 1.8.3 | 1 | accepted | — | failed | other |
| `bit-set` | 0.11.1 | 2 | failed | final-trait-method-override | — | — |
| `bit-vec` | 0.10.2 | 1 | failed | final-trait-method-override | — | — |
| `bitflags` | 2.13.2 | 1 | accepted | — | failed | other |
| `block-buffer` | 0.12.3 | 3 | failed | dependent-error, generic-const | — | — |
| `bumpalo` | 3.20.4 | 1 | failed | unresolved-name | — | — |
| `byteorder` | 1.5.1 | 1 | accepted | — | failed | unresolved-name |
| `bytes` | 1.12.2 | 1 | failed | syntax-unsupported | — | — |
| `cc` | 1.15.0 | 3 | failed | missing-method, unresolved-name | — | — |
| `cfg-if` | 1.0.5 | 1 | accepted | — | accepted | — |
| `cfg_aliases` | 0.2.2 | 1 | accepted | — | accepted | — |
| `chrono` | 0.4.46 | 3 | failed | generic-const | — | — |
| `clap` | 4.6.10 | 11 | failed | syntax-unsupported, unsized-pointer-cast, unsized-type | — | — |
| `clap_builder` | 4.6.10 | 10 | failed | unsized-pointer-cast, unsized-type | — | — |
| `clap_derive` | 4.6.9 | 6 | blocked | importer_blocker | — | — |
| `clap_lex` | 1.1.2 | 1 | failed | unsized-type | — | — |
| `colorchoice` | 1.0.6 | 1 | accepted | — | accepted | — |
| `const-oid` | 0.10.3 | 1 | failed | unsized-type | — | — |
| `convert_case` | 0.12.0 | 2 | failed | other | — | — |
| `core-foundation` | 0.10.1 | 3 | failed | other | — | — |
| `core-foundation-sys` | 0.8.7 | 1 | failed | other | — | — |
| `cpufeatures` | 0.3.2 | 1 | failed | unsupported-macro | — | — |
| `crc32fast` | 1.5.6 | 2 | accepted | — | failed | unsupported-macro |
| `crossbeam-channel` | 0.5.17 | 2 | failed | union-unsupported | — | — |
| `crossbeam-deque` | 0.8.8 | 3 | failed | union-unsupported | — | — |
| `crossbeam-epoch` | 0.9.21 | 2 | failed | union-unsupported | — | — |
| `crossbeam-utils` | 0.8.23 | 1 | failed | union-unsupported | — | — |
| `crypto-common` | 0.2.2 | 3 | failed | dependent-error, generic-const | — | — |
| `darling` | 0.24.1 | 9 | failed | importer-blocked-dependency | — | — |
| `darling_core` | 0.24.1 | 6 | failed | unresolved-name | — | — |
| `darling_macro` | 0.24.1 | 7 | blocked | importer_blocker | — | — |
| `data-encoding` | 2.11.1 | 1 | accepted | — | failed | proof-failure |
| `der` | 0.8.3 | 1 | failed | syntax-unsupported | — | — |
| `deranged` | 0.5.9 | 1 | failed | syntax-unsupported | — | — |
| `derive_more` | 2.1.1 | 6 | failed | importer-blocked-dependency | — | — |
| `digest` | 0.11.3 | 5 | failed | dependent-error, generic-const | — | — |
| `displaydoc` | 0.2.7 | 5 | blocked | importer_blocker | — | — |
| `either` | 1.19.0 | 1 | failed | unsized-type | — | — |
| `encoding_rs` | 0.8.44 | 6 | failed | importer-blocked-dependency | — | — |
| `env_logger` | 0.11.13 | 17 | failed | syntax-unsupported, unsized-pointer-cast, unsized-type | — | — |
| `equivalent` | 1.0.3 | 1 | accepted | — | accepted | — |
| `errno` | 0.3.15 | 2 | failed | unsafe-required, unsupported-attribute | — | — |
| `event-listener` | 5.4.2 | 3 | failed | drop-bound-unsupported | — | — |
| `fastrand` | 2.5.0 | 1 | accepted | — | accepted | — |
| `find-msvc-tools` | 0.1.18 | 1 | failed | unresolved-name | — | — |
| `fixedbitset` | 0.5.9 | 1 | failed | final-trait-method-override | — | — |
| `flate2` | 1.1.11 | 6 | failed | missing-method, other, trait-resolution, unsized-type | — | — |
| `fnv` | 1.0.7 | 1 | accepted | — | accepted | — |
| `foldhash` | 0.2.0 | 1 | failed | unresolved-name | — | — |
| `form_urlencoded` | 1.2.3 | 2 | failed | pointer-type-mismatch, unsized-type | — | — |
| `futures` | 0.3.34 | 16 | failed | importer-blocked-dependency | — | — |
| `futures-channel` | 0.3.34 | 2 | failed | trait-resolution | — | — |
| `futures-core` | 0.3.34 | 1 | failed | trait-resolution | — | — |
| `futures-executor` | 0.3.34 | 6 | failed | drop-bound-unsupported, final-trait-method-override, trait-resolution, unsized-type | — | — |
| `futures-io` | 0.3.34 | 1 | failed | trait-resolution | — | — |
| `futures-macro` | 0.3.34 | 5 | blocked | importer_blocker | — | — |
| `futures-sink` | 0.3.34 | 1 | failed | trait-resolution | — | — |
| `futures-task` | 0.3.34 | 1 | failed | unsized-type | — | — |
| `futures-util` | 0.3.34 | 10 | failed | importer-blocked-dependency | — | — |
| `generic-array` | 1.4.5 | 3 | failed | importer-blocked-dependency | — | — |
| `getrandom` | 0.4.4 | 3 | failed | unsafe-required, unsupported-attribute | — | — |
| `gimli` | 0.34.1 | 6 | failed | other | — | — |
| `glob` | 0.3.4 | 1 | failed | unsized-type | — | — |
| `h2` | 0.4.21 | 18 | failed | drop-bound-unsupported, final-trait-method-override, trait-resolution | — | — |
| `half` | 2.7.1 | 8 | failed | importer-blocked-dependency | — | — |
| `hashbrown` | 0.17.2 | 4 | failed | closure-type, unresolved-name | — | — |
| `heck` | 0.5.0 | 1 | failed | unsized-type | — | — |
| `hermit-abi` | 0.6.0 | 1 | failed | unsafe-required | — | — |
| `hex` | 0.4.3 | 1 | accepted | — | failed | unresolved-name |
| `hmac` | 0.13.0 | 8 | failed | unresolved-name | — | — |
| `http` | 1.6.0 | 3 | failed | syntax-unsupported, unsized-pointer-cast, unsized-type | — | — |
| `http-body` | 1.1.0 | 4 | failed | syntax-unsupported, unsized-pointer-cast, unsized-type | — | — |
| `http-body-util` | 0.1.5 | 7 | failed | drop-bound-unsupported, trait-resolution, unsized-pointer-cast, unsized-type | — | — |
| `httparse` | 1.10.1 | 1 | failed | other, unsized-type | — | — |
| `httpdate` | 1.0.4 | 1 | accepted | — | accepted | — |
| `hyper` | 1.13.1 | 7 | failed | drop-bound-unsupported, syntax-unsupported, unsized-pointer-cast, unsized-type | — | — |
| `hyper-rustls` | 0.27.11 | 39 | failed | drop-bound-unsupported, other, syntax-unsupported, trait-resolution, union-unsupported, unsized-pointer-cast, unsized-type | — | — |
| `hyper-util` | 0.1.22 | 8 | failed | drop-bound-unsupported, syntax-unsupported, unsized-pointer-cast, unsized-type | — | — |
| `iana-time-zone` | 0.1.65 | 1 | accepted | — | failed | proof-failure |
| `icu_collections` | 2.4.0 | 17 | failed | importer-blocked-dependency | — | — |
| `icu_locale_core` | 2.4.0 | 9 | failed | importer-blocked-dependency | — | — |
| `icu_normalizer` | 2.4.0 | 28 | failed | importer-blocked-dependency | — | — |
| `icu_normalizer_data` | 2.4.0 | 1 | failed | unsupported-macro | — | — |
| `icu_properties` | 2.4.0 | 25 | failed | importer-blocked-dependency | — | — |
| `icu_properties_data` | 2.4.0 | 1 | failed | unsupported-macro | — | — |
| `icu_provider` | 2.4.0 | 18 | failed | importer-blocked-dependency | — | — |
| `ident_case` | 1.0.1 | 1 | failed | unresolved-name | — | — |
| `idna` | 1.1.0 | 30 | failed | importer-blocked-dependency | — | — |
| `idna_adapter` | 1.2.2 | 27 | failed | importer-blocked-dependency | — | — |
| `indexmap` | 2.15.0 | 3 | failed | unsized-type | — | — |
| `ipnet` | 2.12.3 | 1 | failed | final-trait-method-override | — | — |
| `is_terminal_polyfill` | 1.48.2 | 3 | failed | unsafe-required, unsupported-attribute | — | — |
| `itertools` | 0.16.0 | 2 | failed | unsized-type | — | — |
| `itoa` | 1.0.19 | 1 | failed | unsized-pointer-cast, unsized-type | — | — |
| `jobserver` | 0.1.36 | 2 | failed | unsafe-required, unsupported-attribute | — | — |
| `js-sys` | 0.3.107 | 16 | failed | importer-blocked-dependency | — | — |
| `lazy_static` | 1.5.1 | 1 | failed | unresolved-name | — | — |
| `libc` | 0.2.192 | 1 | failed | unsafe-required, unsupported-attribute | — | — |
| `libloading` | 0.9.1 | 2 | failed | unsafe-required | — | — |
| `libm` | 0.2.16 | 1 | failed | dependent-error, generic-const, other | — | — |
| `linux-raw-sys` | 0.12.1 | 1 | failed | union-unsupported | — | — |
| `litemap` | 0.8.3 | 1 | failed | unsized-type | — | — |
| `lock_api` | 0.5.0 | 2 | failed | generic-const | — | — |
| `log` | 0.4.35 | 1 | failed | syntax-unsupported | — | — |
| `matchers` | 0.2.0 | 3 | failed | syntax-unsupported | — | — |
| `matchit` | 0.9.2 | 1 | accepted | — | failed | auto-trait-unsupported, proof-failure |
| `memchr` | 2.8.4 | 1 | failed | union-unsupported | — | — |
| `memoffset` | 0.9.1 | 1 | accepted | — | failed | union-unsupported |
| `mime` | 0.3.18 | 1 | failed | unresolved-name | — | — |
| `minimal-lexical` | 0.1.4 | 1 | failed | generic-const | — | — |
| `miniz_oxide` | 0.9.1 | 2 | failed | missing-method, trait-resolution, unsized-type | — | — |
| `mio` | 1.2.6 | 3 | failed | syntax-unsupported | — | — |
| `nix` | 0.31.4 | 4 | failed | unsafe-required, unsupported-attribute | — | — |
| `nom` | 8.0.0 | 2 | failed | union-unsupported | — | — |
| `nu-ansi-term` | 0.50.3 | 1 | failed | unsupported-attribute | — | — |
| `num-bigint` | 0.4.8 | 3 | failed | generic-const | — | — |
| `num-conv` | 0.2.2 | 1 | accepted | — | accepted | — |
| `num-integer` | 0.1.47 | 2 | failed | generic-const | — | — |
| `num-traits` | 0.2.19 | 1 | failed | generic-const | — | — |
| `num_cpus` | 1.17.0 | 2 | failed | unsafe-required, unsupported-attribute | — | — |
| `object` | 0.41.1 | 10 | failed | missing-method, other, trait-resolution, union-unsupported, unsized-type | — | — |
| `once_cell` | 1.21.4 | 1 | failed | final-trait-method-override | — | — |
| `openssl-probe` | 0.2.2 | 1 | failed | unresolved-name | — | — |
| `ordered-float` | 5.5.1 | 2 | failed | generic-const | — | — |
| `parking_lot` | 0.13.0 | 6 | failed | generic-const, syntax-unsupported, union-unsupported | — | — |
| `parking_lot_core` | 0.10.0 | 3 | failed | syntax-unsupported, union-unsupported | — | — |
| `paste` | 1.0.15 | 1 | blocked | importer_blocker | — | — |
| `percent-encoding` | 2.3.2 | 1 | failed | pointer-type-mismatch, unsized-type | — | — |
| `petgraph` | 0.8.3 | 7 | failed | importer-blocked-dependency | — | — |
| `phf` | 0.14.0 | 3 | failed | syntax-unsupported, unresolved-name | — | — |
| `phf_generator` | 0.14.0 | 4 | failed | syntax-unsupported, unresolved-name | — | — |
| `phf_shared` | 0.14.0 | 2 | failed | syntax-unsupported, unresolved-name | — | — |
| `pin-project` | 1.2.0 | 6 | failed | importer-blocked-dependency | — | — |
| `pin-project-internal` | 1.2.0 | 5 | blocked | importer_blocker | — | — |
| `pin-project-lite` | 0.2.19 | 1 | failed | drop-bound-unsupported | — | — |
| `pin-utils` | 0.1.1 | 1 | accepted | — | accepted | — |
| `pkcs8` | 0.11.0 | 4 | failed | unsized-type | — | — |
| `pkg-config` | 0.3.34 | 1 | failed | unresolved-name | — | — |
| `portable-atomic` | 1.15.0 | 1 | failed | union-unsupported | — | — |
| `potential_utf` | 0.1.6 | 2 | failed | other | — | — |
| `powerfmt` | 0.2.1 | 6 | failed | importer-blocked-dependency | — | — |
| `ppv-lite86` | 0.2.21 | 2 | failed | union-unsupported | — | — |
| `prettyplease` | 0.3.0 | 4 | failed | unresolved-name | — | — |
| `proc-macro-crate` | 3.5.0 | 8 | failed | unsized-type | — | — |
| `proc-macro2` | 1.0.107 | 2 | failed | unresolved-name | — | — |
| `prost` | 0.14.6 | 10 | failed | importer-blocked-dependency | — | — |
| `prost-derive` | 0.14.6 | 8 | blocked | importer_blocker | — | — |
| `prost-types` | 0.14.6 | 11 | failed | importer-blocked-dependency | — | — |
| `quick-xml` | 0.43.0 | 2 | failed | union-unsupported | — | — |
| `quote` | 1.0.47 | 3 | failed | unresolved-name | — | — |
| `r-efi` | 7.2.0 | 1 | failed | other, union-unsupported | — | — |
| `rand` | 0.10.5 | 7 | failed | trait-resolution, unsupported-macro | — | — |
| `rand_chacha` | 0.10.1 | 4 | failed | trait-resolution | — | — |
| `rand_core` | 0.1.1 | 1 | failed | syntax-unsupported | — | — |
| `rayon` | 1.12.0 | 6 | failed | union-unsupported, unsized-type | — | — |
| `rayon-core` | 1.13.0 | 4 | failed | union-unsupported | — | — |
| `redox_syscall` | 0.10.0 | 2 | failed | unresolved-name | — | — |
| `regex` | 1.13.2 | 5 | failed | union-unsupported | — | — |
| `regex-automata` | 0.4.19 | 4 | failed | union-unsupported | — | — |
| `regex-syntax` | 0.8.12 | 1 | failed | trait-resolution | — | — |
| `reqwest` | 0.13.5 | 94 | failed | importer-blocked-dependency | — | — |
| `ring` | 0.17.14 | 5 | failed | unsafe-required, unsupported-attribute | — | — |
| `rustc-demangle` | 0.1.28 | 1 | accepted | — | failed | unresolved-name |
| `rustc-hash` | 2.1.5 | 1 | accepted | — | accepted | — |
| `rustc_version` | 0.4.1 | 2 | failed | unresolved-name | — | — |
| `rustix` | 1.1.7 | 3 | failed | union-unsupported | — | — |
| `rustls` | 0.24.0-dev.4 | 9 | failed | drop-bound-unsupported, syntax-unsupported, unresolved-name | — | — |
| `rustls-native-certs` | 0.8.5 | 4 | failed | unresolved-name | — | — |
| `rustls-pemfile` | 2.2.0 | 3 | failed | unresolved-name | — | — |
| `rustls-pki-types` | 1.16.0 | 2 | failed | unresolved-name | — | — |
| `rustls-webpki` | 0.104.0-alpha.9 | 4 | failed | unresolved-name | — | — |
| `rustversion` | 1.0.23 | 1 | blocked | importer_blocker | — | — |
| `ryu` | 1.0.23 | 1 | accepted | — | failed | proof-failure |
| `same-file` | 1.0.6 | 1 | failed | syntax-unsupported | — | — |
| `schemars` | 1.2.3 | 16 | failed | importer-blocked-dependency | — | — |
| `scopeguard` | 1.2.0 | 1 | accepted | — | failed | auto-trait-unsupported, proof-failure |
| `semver` | 1.0.28 | 1 | accepted | — | failed | proof-failure |
| `serde` | 1.0.230 | 2 | failed | macro-module | — | — |
| `serde_core` | 1.0.230 | 1 | failed | macro-module | — | — |
| `serde_derive` | 1.0.230 | 5 | blocked | importer_blocker | — | — |
| `serde_json` | 1.0.157 | 5 | failed | macro-module, unresolved-name, unsized-pointer-cast, unsized-type | — | — |
| `serde_spanned` | 1.1.3 | 2 | failed | macro-module | — | — |
| `serde_urlencoded` | 0.7.1 | 7 | failed | macro-module, pointer-type-mismatch, unsized-pointer-cast, unsized-type | — | — |
| `sha1` | 0.10.7 | 8 | failed | dependent-error, generic-const | — | — |
| `sha2` | 0.11.3 | 9 | failed | unsized-type, unsupported-macro | — | — |
| `sharded-slab` | 0.1.7 | 2 | failed | unresolved-name | — | — |
| `shlex` | 2.0.1 | 1 | failed | missing-method | — | — |
| `signal-hook-registry` | 1.4.9 | 3 | failed | unsafe-required, unsupported-attribute | — | — |
| `signature` | 3.0.0 | 1 | accepted | — | accepted | — |
| `simd-adler32` | 0.3.10 | 1 | failed | unsupported-attribute | — | — |
| `siphasher` | 1.0.5 | 1 | failed | unresolved-name | — | — |
| `slab` | 0.4.12 | 1 | failed | final-trait-method-override | — | — |
| `smallvec` | 1.16.7 | 1 | failed | syntax-unsupported, union-unsupported | — | — |
| `socket2` | 0.6.7 | 2 | failed | unsafe-required, unsupported-attribute | — | — |
| `spin` | 0.12.3 | 3 | failed | generic-const | — | — |
| `spki` | 0.8.1 | 3 | failed | unsized-type | — | — |
| `stable_deref_trait` | 1.2.1 | 1 | failed | other | — | — |
| `static_assertions` | 1.1.0 | 1 | accepted | — | accepted | — |
| `strsim` | 0.11.1 | 1 | accepted | — | accepted | — |
| `strum` | 0.28.0 | 1 | accepted | — | accepted | — |
| `strum_macros` | 0.28.0 | 6 | blocked | importer_blocker | — | — |
| `subtle` | 2.6.1 | 1 | failed | unresolved-name | — | — |
| `syn` | 3.0.10 | 4 | failed | unresolved-name | — | — |
| `sync_wrapper` | 1.0.3 | 1 | failed | other | — | — |
| `synstructure` | 0.14.0 | 5 | failed | unresolved-name | — | — |
| `tempfile` | 3.27.0 | 9 | failed | final-trait-method-override | — | — |
| `termcolor` | 1.4.1 | 1 | accepted | — | accepted | — |
| `thiserror` | 2.0.21 | 6 | failed | importer-blocked-dependency | — | — |
| `thiserror-impl` | 2.0.21 | 5 | blocked | importer_blocker | — | — |
| `thread_local` | 1.1.10 | 2 | failed | generic-const | — | — |
| `time` | 0.3.55 | 5 | failed | syntax-unsupported | — | — |
| `time-core` | 0.1.9 | 1 | failed | syntax-unsupported | — | — |
| `time-macros` | 0.2.32 | 3 | blocked | importer_blocker | — | — |
| `tinystr` | 0.8.5 | 6 | failed | importer-blocked-dependency | — | — |
| `tinyvec` | 1.13.3 | 1 | failed | unsized-type | — | — |
| `tinyvec_macros` | 0.1.1 | 1 | accepted | — | accepted | — |
| `tokio` | 1.55.0 | 2 | failed | drop-bound-unsupported | — | — |
| `tokio-macros` | 2.7.2 | 5 | blocked | importer_blocker | — | — |
| `tokio-rustls` | 0.26.6 | 13 | failed | drop-bound-unsupported, final-trait-method-override, other, syntax-unsupported, unresolved-name | — | — |
| `tokio-stream` | 0.1.19 | 4 | failed | drop-bound-unsupported, trait-resolution | — | — |
| `tokio-util` | 0.7.20 | 6 | failed | drop-bound-unsupported, trait-resolution | — | — |
| `toml` | 1.2.3+spec-1.1.0 | 7 | failed | macro-module | — | — |
| `toml_datetime` | 1.1.3+spec-1.1.0 | 1 | accepted | — | accepted | — |
| `toml_edit` | 0.25.22+spec-1.1.0 | 8 | failed | unsized-type | — | — |
| `tower` | 0.5.3 | 3 | failed | trait-resolution | — | — |
| `tower-http` | 0.7.1 | 9 | failed | drop-bound-unsupported, pointer-type-mismatch, syntax-unsupported, trait-resolution, unsized-pointer-cast, unsized-type | — | — |
| `tower-layer` | 0.3.3 | 1 | failed | trait-resolution | — | — |
| `tower-service` | 0.3.3 | 1 | accepted | — | accepted | — |
| `tracing` | 0.1.45 | 8 | failed | importer-blocked-dependency | — | — |
| `tracing-attributes` | 0.1.32 | 5 | blocked | importer_blocker | — | — |
| `tracing-core` | 0.1.37 | 1 | failed | syntax-unsupported | — | — |
| `tracing-log` | 0.2.0 | 4 | failed | final-trait-method-override, syntax-unsupported | — | — |
| `tracing-subscriber` | 0.3.24 | 11 | failed | generic-const, unresolved-name, unsupported-attribute | — | — |
| `try-lock` | 0.2.5 | 1 | accepted | — | failed | proof-failure |
| `typenum` | 1.20.1 | 1 | failed | dependent-error, generic-const | — | — |
| `unicode-bidi` | 0.3.18 | 1 | failed | syntax-unsupported | — | — |
| `unicode-ident` | 1.0.27 | 1 | accepted | — | failed | proof-failure |
| `unicode-normalization` | 0.1.26 | 2 | failed | unsized-type | — | — |
| `unicode-segmentation` | 1.14.0 | 1 | failed | other | — | — |
| `unicode-width` | 0.2.3 | 1 | accepted | — | failed | unclassified |
| `unicode-xid` | 0.2.6 | 1 | accepted | — | accepted | — |
| `untrusted` | 0.9.0 | 1 | accepted | — | accepted | — |
| `url` | 2.5.9 | 33 | failed | importer-blocked-dependency | — | — |
| `utf8_iter` | 1.1.0 | 2 | accepted | — | failed | proof-failure |
| `utf8parse` | 0.2.2 | 1 | accepted | — | failed | proof-failure |
| `uuid` | 1.30.0 | 1 | failed | other | — | — |
| `vcpkg` | 0.2.15 | 1 | failed | unresolved-name | — | — |
| `version_check` | 0.9.5 | 1 | failed | unresolved-name | — | — |
| `walkdir` | 3.1.1 | 3 | failed | syntax-unsupported | — | — |
| `want` | 0.3.2 | 2 | accepted | — | failed | unresolved-name |
| `wasi` | 0.14.7+wasi-0.2.4 | 4 | failed | unsupported-attribute | — | — |
| `wasm-bindgen` | 0.2.130 | 10 | failed | importer-blocked-dependency | — | — |
| `wasm-bindgen-macro` | 0.2.130 | 8 | blocked | importer_blocker | — | — |
| `wasm-bindgen-macro-support` | 0.2.130 | 7 | failed | unresolved-name | — | — |
| `wasm-bindgen-shared` | 0.2.130 | 2 | accepted | — | failed | other |
| `webpki-roots` | 1.0.12 | 2 | failed | unsupported-macro | — | — |
| `winapi` | 0.3.9 | 1 | accepted | — | accepted | — |
| `windows-core` | 0.101.0 | 10 | failed | importer-blocked-dependency | — | — |
| `windows-link` | 0.101.0 | 1 | accepted | — | accepted | — |
| `windows-sys` | 0.101.0 | 2 | failed | unsupported-macro | — | — |
| `windows-targets` | 0.53.5 | 2 | accepted | — | accepted | — |
| `windows_aarch64_gnullvm` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_aarch64_msvc` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_i686_gnu` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_i686_gnullvm` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_i686_msvc` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_x86_64_gnu` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_x86_64_gnullvm` | 0.53.1 | 1 | accepted | — | accepted | — |
| `windows_x86_64_msvc` | 0.53.1 | 1 | accepted | — | accepted | — |
| `winnow` | 1.0.5 | 1 | failed | syntax-unsupported | — | — |
| `writeable` | 0.6.4 | 1 | failed | other | — | — |
| `yoke` | 0.8.4 | 3 | failed | other, syntax-unsupported | — | — |
| `yoke-derive` | 0.8.4 | 6 | blocked | importer_blocker | — | — |
| `zerocopy` | 0.8.66 | 1 | failed | union-unsupported | — | — |
| `zerocopy-derive` | 0.8.66 | 5 | blocked | importer_blocker | — | — |
| `zerofrom` | 0.1.8 | 1 | failed | syntax-unsupported | — | — |
| `zerofrom-derive` | 0.1.8 | 6 | blocked | importer_blocker | — | — |
| `zeroize` | 1.9.2 | 1 | failed | unresolved-name | — | — |
| `zerotrie` | 0.2.5 | 6 | failed | importer-blocked-dependency | — | — |
| `zerovec` | 0.11.9 | 2 | failed | syntax-unsupported | — | — |
| `zerovec-derive` | 0.11.7 | 5 | blocked | importer_blocker | — | — |
| `zmij` | 1.0.23 | 1 | failed | unresolved-name | — | — |
