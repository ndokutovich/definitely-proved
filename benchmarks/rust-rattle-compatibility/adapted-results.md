# Rust → Rattle compatibility benchmark

Generated: 2026-12-24T00:27:34.951672+00:00. Method: `dp import` on the top 11 crates.io
crates (fixed list in `benchmarks/rust-rattle-compatibility/adapted-crates.json`), generated Bazel packages from original `.rs`
sources, unproved Rattle build in WSL with pinned Rattle, then proved build for crates whose
unproved build was accepted; failures classified by `dp import --diagnose-log`.

## Summary

- Imported (dependencies resolved): **11/11**
- Unproved build accepted: **11/11**
- Proved build accepted: **0/11**
- Unproved failures: 0, blockers: 0, timeouts: 0
- Root vs dependency attribution (failed/blocked/timeout): {'root': 0, 'dependency': 0, 'unknown': 0}

### Compatibility by dependency graph and platform

| Slice | Total | Unproved accepted | Proved accepted |
|---|---:|---:|---:|
| Dependency-free (`1` imported package) | 6 | 6 | 0 |
| With dependencies (`>1` imported packages) | 5 | 5 | 0 |
| Non-platform (excluding `windows*`) | 11 | 11 | 0 |

- Multi-package unproved failures: 0; without a root-package blocker: 0.
- The only accepted crate with dependencies: anstyle-parse, bit-set, form_urlencoded, libloading, thread_local.

### Published buckets

| Bucket | Total | Unproved accepted | Proved accepted |
|---|---:|---:|---:|
| unchanged | 0 | 0 | 0 |
| automatically adapted | 11 | 11 | 0 |
| manually ported | 0 | 0 | 0 |

### Unproved blocker categories (crates affected)

| Category | Crates |
|---|---:|

### Proved blocker categories (crates affected)

| Category | Crates |
|---|---:|
| `proof-failure` | 5 |
| `other` | 3 |
| `unsupported-macro` | 2 |
| `auto-trait-unsupported` | 1 |
| `syntax-unsupported` | 1 |

### Packages blocking most crates

| Package | Crates | Samples |
|---|---:|---|

## Matrix

| Crate | Version | Deps | Unproved | Unproved blockers | Proved | Proved blockers |
|---|---|---:|---|---|---|---|
| `anstyle-parse` | 1.0.1 | 2 | accepted | — | failed | unsupported-macro |
| `bit-set` | 0.11.1 | 2 | accepted | — | failed | proof-failure |
| `bit-vec` | 0.10.2 | 1 | accepted | — | failed | proof-failure |
| `form_urlencoded` | 1.2.3 | 2 | accepted | — | failed | other |
| `itoa` | 1.0.19 | 1 | accepted | — | failed | proof-failure |
| `lazy_static` | 1.5.1 | 1 | accepted | — | failed | auto-trait-unsupported, proof-failure |
| `libloading` | 0.9.1 | 2 | accepted | — | failed | other |
| `once_cell` | 1.21.4 | 1 | accepted | — | failed | syntax-unsupported |
| `percent-encoding` | 2.3.2 | 1 | accepted | — | failed | other |
| `same-file` | 1.0.6 | 1 | accepted | — | failed | unsupported-macro |
| `thread_local` | 1.1.10 | 2 | accepted | — | failed | proof-failure |
