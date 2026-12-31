# Rust → Rattle compatibility benchmark

How much of the top crates.io surface can Rattle compile unchanged? This directory contains the
fixed input list, raw results, adapted follow-up, and scripts used to produce the
[Rattle Compatibility Index](https://ndokutovich.github.io/definitely-proved/compat/).

## Files

- `crates-300.json` — fixed top-300 crate@version snapshot (rank, source, and selection are recorded
  in the file). Each entry is an exact crates.io crate and version; no floating version ranges.
- `results.json` — machine-readable 300-crate unchanged benchmark report
  (`definitely-proved.compat-benchmark.v1`), including per-crate statuses, diagnostics, durations,
  the unchanged/adapted/manual buckets, and the combined scoreboard.
- `results.md` — human-readable summary and full matrix rendered from `results.json`.
- `adapted-crates.json` — the subset exercised with `dp import --adapt`.
- `adapted-results.json` / `adapted-results.md` — automatically adapted bucket results.
- `aggregate.py` — summary aggregation and Markdown renderer shared by the runner.
- `run_benchmark.py` — reproducible Linux/WSL runner (`--adapt` switches to the adapted bucket).
- `render_site.py` — regenerates `site/compat/compat-data.js` from `results.json`.
- `port-crosswalk.json` / `port-crosswalk.md` — crosswalk between benchmark/registry crates and
  independent public Rattle port repositories (`build_port_crosswalk.py`); a port is a rewrite
  project, not an upstream contract.
- `resolved-dependencies.json` — resolved normal dependency versions for all 300 roots
  (`capture_dependencies.py`).
- `capture_dependencies.py` — regenerates `resolved-dependencies.json` from `crates-300.json` using
  `cargo metadata --filter-platform x86_64-unknown-linux-gnu`.
- `api-calls/` — follow-up Rattle app probe calling **20 APIs** across accepted `fastrand`,
  `rustc-hash`, and `strsim` crates; includes source, BUILD, expected output, and reproduction notes.
- `crates.json` — preserved top-100 snapshot from the previous benchmark revision.

## Method

1. Take the 300 root crates/versions from `crates-300.json` (crates.io top-download snapshot;
   overlapping crates keep the pinned versions from the top-100 snapshot).
2. For each root, run `dp import <crate>@<version> --out <work>/<crate>-<version> --json` with the
   default `x86_64-unknown-linux-gnu` platform. `dp import` resolves active normal Cargo
   dependencies via `cargo metadata --filter-platform`, copies original `.rs` sources unchanged,
   and writes a Bazel workspace with `root`, edition, resolved features, Cargo `crate_env`,
   normal dependency labels, and `const_eval = True`.
3. If the root has no import blocker, build the root Bazel target with the pinned Rattle checkout
   (`3237c1496bb7566637d2bacf51c67d8c984d4e56`), Bazel 9.3.1, a shared disk cache, and a
   120-second budget per build; run `bazel clean --expunge` after each build.
4. When the unproved build is accepted, import with `--proved` and run the proved build under the
   same budget. Rattle proved builds also prove `#[cfg(test)]` test modules; dev-dependencies are
   not in the normal import graph.
5. Classify failure logs with `dp import --diagnose-log`, attribute diagnostics to root vs
   dependency packages, and aggregate crates affected per category/package.
6. For the automatically adapted bucket, rerun `adapted-crates.json` with `--adapt`. Rules are
   version-pinned, deterministic, generated-copy-only, and recorded under `adaptations` in import
   reports; no public API is removed and no build script or proc-macro is emulated.
7. Run `combine_results.py` to merge the adapted bucket and combined scoreboard into `results.json`
   and `results.md`, then run `render_site.py` to update the public page data.

## Results snapshot (300 crates)

- Imported with dependencies resolved: **300/300** (no import errors/timeouts in the final run)
- **Unchanged** bucket: **55/300** unproved accepted, **33/300** proved accepted
- **Automatically adapted** bucket: **16/16** unproved accepted, **1/16** proved accepted
  (`ident_case`)
- **Combined scoreboard**: **71/300** unproved accepted (55 unchanged + 16 adapted), **34** proved
  accepted (33 unchanged + 1 adapted), **10** unproved accepted builds with dependencies, **20**
  verified API calls
- Manually ported: **0** counted (kept separate by policy)
- Dependency split (unchanged): dependency-free 130 total (50 unproved / 32 proved); with
  dependencies 170 total (5 unproved / 1 proved); non-platform excluding 12 `windows*` crates 288
  total (45 unproved / 23 proved); multi-package unproved failures 147, of which 134 had no
  root-package blocker

Adapted crates: `anstyle-parse 1.0.1`, `bit-set 0.11.1`, `bit-vec 0.10.2`, `form_urlencoded 1.2.3`,
`fixedbitset 0.5.9`, `foldhash 0.2.0`, `ident_case 1.0.1`, `itoa 1.0.19`, `lazy_static 1.5.1`, `libloading 0.9.1`,
`once_cell 1.21.4`, `percent-encoding 2.3.2`, `pin-project-lite 0.2.19`, `same-file 1.0.6`,
`slab 0.4.12`, `thread_local 1.1.10`.

Port crosswalk: **78/300** benchmark crates have a public Rattle port (78 repositories, all under
`jiayaoqijia`); **24** of our 71 unproved-accepted crates and **6** of 34 proved-accepted crates
also have a port. Proved build status across those 78 crates: **6** accepted, **18** tested and
failed, **54** not run; **54** ported crates are still blocked in our unproved import matrix;
**14** registry packages across **8** crates have a matching port. Matching preserves exact crate
spellings (hyphen/underscore); exact `<crate>-rattle` repository names are `confirmed`, while
description-only matches are `candidate` and excluded from confirmed counts. Infrastructure flakes
such as `sei40kr/nix-rattle` are excluded; the earlier `nix` and `bit-vec` crosswalk entries were
false matches removed here. See `port-crosswalk.md`.

Dependency-build blocklist for the combined scoreboard: unchanged — `crc32fast`, `utf8_iter`,
`want`, `wasm-bindgen-shared`, `windows-targets`; adapted — `anstyle-parse`, `bit-set`,
`form_urlencoded`, `libloading`, `thread_local`.

Top unchanged blocker categories (crates affected): `unsized-type` (42), `unresolved-name` (40),
`syntax-unsupported` (39), `importer-blocked-dependency` (30), `union-unsupported` (25),
`importer_blocker` (20), `other` (20), `trait-resolution` (20), `generic-const` (17),
`drop-bound-unsupported` (15), `unsized-pointer-cast` (15), `unsupported-attribute` (15). Top
blocking packages: `pin-project-lite` (15), `displaydoc` (10), `itoa` (10), `libc` (10),
`futures-core` (9), `memchr` (9), `zeroize` (7).

## Run it

Requirements: Linux x86-64 or WSL2 with `cargo`, Bazel 9.3.1, a pinned Rattle checkout, and a built
`dp` binary (`cargo build --bin dp`).

```sh
# from the repository root
python3 benchmarks/rust-rattle-compatibility/run_benchmark.py \
  --dp target/debug/dp \
  --rattle-dir /path/to/rattle-repo/rattle \
  --workers 2

# automatically adapted bucket
python3 benchmarks/rust-rattle-compatibility/run_benchmark.py \
  --crates benchmarks/rust-rattle-compatibility/adapted-crates.json \
  --dp target/debug/dp --rattle-dir /path/to/rattle-repo/rattle --adapt \
  --out-json benchmarks/rust-rattle-compatibility/adapted-results.json \
  --out-md benchmarks/rust-rattle-compatibility/adapted-results.md
```

Useful options: `--limit N`, `--timeout SECONDS`, `--work-dir DIR`, `--force`, `--adapt`,
`--out-json FILE`, `--out-md FILE`. Per-crate results are resumable under `<work-dir>/results/`.

## Limits

This benchmark measures Rust-dialect build compatibility, not functional correctness, callable API
fitness, or runtime behavior outside Rattle's model. `build.rs` is not executed; dev-dependencies
are outside the normal import graph; proved builds still prove `#[cfg(test)]` tests. The 300-crate
sample is a snapshot, not a claim about the whole ecosystem. Category counts overlap per crate,
and the unchanged matrix intentionally excludes recorded `--adapt` rewrites.
