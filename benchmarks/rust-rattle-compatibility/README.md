# Rust → Rattle compatibility benchmark

How much of the top crates.io surface can Rattle compile unchanged? This directory contains the
fixed input list, raw results, and scripts used to produce the
[Rattle Compatibility Index](https://ndokutovich.github.io/definitely-proved/compat/).

## Files

- `crates.json` — fixed top-100 crate@version snapshot (selection and source are recorded in the
  file). Each entry is an exact crates.io crate and version; no floating version ranges.
- `results.json` — machine-readable benchmark report (`definitely-proved.compat-benchmark.v1`),
  including per-crate import/build statuses, diagnostics, durations, and summary breakdowns.
- `results.md` — human-readable summary and full matrix rendered from `results.json`.
- `aggregate.py` — summary aggregation and Markdown renderer shared by the runner.
- `run_benchmark.py` — reproducible Linux/WSL runner.
- `render_site.py` — regenerates `site/compat/compat-data.js` from `results.json`.
- `resolved-dependencies.json` — transitive normal dependency versions captured for each root crate
  at the snapshot using Cargo metadata (`capture_dependencies.py`).
- `capture_dependencies.py` — regenerates `resolved-dependencies.json` from `crates.json` using
  `cargo metadata --filter-platform x86_64-unknown-linux-gnu`.
- `api-calls/` — follow-up Rattle app probe calling **20 APIs** across accepted `fastrand`,
  `rustc-hash`, and `strsim` crates; includes source, BUILD, expected output, and reproduction
  notes.

## Method

1. Take the 100 root crates/versions from `crates.json` (crates.io top-download snapshot;
   selection method is recorded in the file).
2. For each root, run `dp import <crate>@<version> --out <work>/<crate>-<version> --json` with the
   default `x86_64-unknown-linux-gnu` platform. `dp import` resolves normal Cargo dependencies via
   `cargo metadata --filter-platform`, copies original `.rs` sources unchanged, and writes a Bazel
   workspace with `root = "src/lib.rs"`, edition, resolved features, normal dependency labels, and
   `const_eval = True`.
3. If the root has no import blocker, build the root Bazel target with the pinned Rattle checkout,
   Bazel 9.3.1, a shared disk cache, and a 120-second budget per build. After each build run
   `bazel clean --expunge` so per-workspace output bases do not accumulate.
4. When the unproved build is accepted, import with `--proved` and run the proved build under the
   same budget. Rattle proved builds also prove `#[cfg(test)]` test modules; dev-dependencies are
   not in the normal import graph.
5. Classify failure logs with `dp import --diagnose-log`, attribute diagnostics to root vs
   dependency packages, and aggregate crates affected per category/package.
6. Write `results.json` + `results.md`, then run `render_site.py` to update the public page data.

The published snapshot was produced with Rattle checkout commit
`3237c1496bb7566637d2bacf51c67d8c984d4e56`, compiler SHA-256
`f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0`, and Bazel 9.3.1.

## Run it

Requirements: Linux x86-64 or WSL2 with `cargo`, Bazel 9.3.1, a pinned Rattle checkout, and a built
`dp` binary (`cargo build --bin dp`).

```sh
# from the repository root
python3 benchmarks/rust-rattle-compatibility/run_benchmark.py \
  --dp target/debug/dp \
  --rattle-dir /path/to/rattle-repo/rattle \
  --workers 2
```

Useful options: `--limit N`, `--timeout SECONDS`, `--work-dir DIR`, `--force` (rerun existing
results), `--out-json FILE`, `--out-md FILE`. Per-crate results are resumable under
`<work-dir>/results/`.

If the fixed crate list is available but the workspace has no results, a clean run fetches and
builds all 100 crates. Resolved normal dependency versions for this snapshot are stored in
`resolved-dependencies.json` (captured by `capture_dependencies.py`); `cargo metadata` resolution is
also recorded in each import report when the benchmark is rerun.

## Results snapshot at a glance

- Imported with dependencies resolved: **100/100**
- Unproved build accepted: **18/100**
- Proved build accepted: **13/100**
- Dependency-free crates: 49 total, **17 unproved / 12 proved** accepted
- Crates with dependencies: 51 total, **1 unproved / 1 proved** accepted (`windows-targets`)
- Non-platform crates (excluding 9 `windows*` crates): 91 total, **10 unproved / 5 proved**
- Failed multi-package builds: 48, of which **44 had no root-package blocker**

Automatically adapted follow-up (kept separate from the unchanged matrix):
`dp import --adapt` applies recorded minimal rewrites only to generated copies. The
`itoa-slice-buffer-cast` rule makes `itoa 1.0.19` unproved-accepted (its proved build still has
14 open proof goals), and `percent-encoding-wide-pointer-debug-assert` makes both
`percent-encoding 2.3.2` and `form_urlencoded 1.2.3` unproved-accepted. `http` and `http-body`
remain blocked by `bytes` (`str`/slice trait impls) after adapting `itoa`.

Top unproved blocker categories: `unsized-type` (15 crates), `union-unsupported` (13),
`syntax-unsupported` (10), `unresolved-name` (8), `trait-resolution` (7), `generic-const` (6),
`importer-blocked-dependency` (6), `macro-module` (6). Top blocking packages: `serde_core` (6),
`memchr` (5), `itoa`/`libc`/`pin-project-lite`/`typenum` (4 each).

## Limits

This benchmark measures Rust-dialect build compatibility, not functional correctness, callable API
fitness, or runtime behavior outside Rattle's model. `build.rs` is not executed; dev-dependencies
are outside the normal import graph; proved builds still prove `#[cfg(test)]` tests. The 100-crate
sample is a snapshot, not a claim about the whole ecosystem. Category counts overlap per crate.
