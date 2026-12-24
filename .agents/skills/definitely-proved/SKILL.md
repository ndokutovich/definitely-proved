---
name: definitely-proved
description: Audit Rust dependencies with Definitely Proved (dp check --locked), interpret PROVED/MODEL_CHECKED/STALE/UNCHECKED reports, build a Rattle project with dp new/add/prove/build/run, import upstream crates with dp import for Rust-dialect diagnostics, and add or reverify external contracts with Rattle or Kani. Use when asked to verify a Cargo.lock, check dependency proofs, build a Rattle app, import a crate into Rattle, or work in a definitely-proved repository.
license: Apache-2.0
---

# Definitely Proved

`dp` checks an unmodified Rust project against version-pinned external contracts. It never edits
upstream sources. Reports are per property, not per crate: always carry the status, method, scope,
and verification mode together.

## Audit a project

Run from the Cargo project directory:

```sh
dp check --locked
dp check --locked --json        # schema definitely-proved.consumer-report.v1
```

If `dp` is not installed: `cargo install definitely-proved --locked`, or in a checkout of this
repository use `cargo run -q -p definitely-proved -- <args>`. Do not build Rattle or Kani just to
read attested evidence.

Registry resolution:

1. `--registry <path|URL>` when given.
2. A local `index.json` in the working directory, or in the project root.
3. Otherwise the registry pinned to this CLI version:
   `https://raw.githubusercontent.com/ndokutovich/definitely-proved/dp-v<version>/index.json`.

Modes:

- `attested` (default) — uses pinned evidence from the index; works with the remote registry.
- `local` — requires a local registry checkout; runs local Kani harnesses and Rattle package
  verification when `--rattle-dir` is supplied. Auxiliary native tests and mutant suites are not
  run here.
- `replay` — requires a local registry checkout and `--rattle-dir`; re-runs Rattle package
  verification (original proof and app build). Mutant suites are a separate `dp check <package>`.

Local and replay modes never fall back to registry evidence. If a local package is missing or the
tool fails to start, report `UNCHECKED` or `TOOL_ERROR`; do not silently report `MODEL_CHECKED`.

## Read the report correctly

| Status | Meaning | What to tell the user |
|---|---|---|
| `PROVED` | Rattle accepted the contract proof | Say what property is proved and its scope; do not imply whole-crate verification |
| `MODEL_CHECKED` | Kani verified the named harness | Name the harness, bounds, and scope |
| `FAILED` | Recorded counterexample witness | Report the witness inputs/expected/actual; it is a real counterexample, not a tool failure |
| `STALE` | No exact version, checksum mismatch, or stale evidence | Explain which version/pin differs; reverification is required |
| `UNCHECKED` | No contract or local evidence unavailable | It is not a passing verification; `--all` lists hidden dependencies |
| `BUILD_ERROR` / `TOOL_ERROR` | Verifier could not build or run | Fix setup; do not reinterpret as proof failure |
| `TESTED` | Auxiliary native tests only | Not a proof |

Positive statuses require a crates.io source in `Cargo.lock` and a checksum equal to the contract
pin. A missing/unknown source or checksum is `UNCHECKED`, never positive. Exit code is non-zero for
`FAILED`, `STALE`, `BUILD_ERROR`, and `TOOL_ERROR`; ordinary `UNCHECKED` dependencies do not fail.

Useful JSON fields: `package`, `version`, `property`, `status`, `method`, `verification_mode`,
`scope`, `detail`, `witness`. `--all` includes dependencies without contracts in human output.
Never collapse statuses into one green badge or turn repository reach into dependency/property
coverage. Use `dp coverage --json` for registry L0–L6 and separate verification vs Rattle
compatibility metrics, and `dp analyze crate@version` for heuristic public-API obstacle counts.

## Triage and next action

- `STALE` because the version is absent: check whether a pin for that exact version can be added.
  Never weaken `requires`/`ensures`, drop a property, or reuse an old proof to make it green.
- `STALE` because checksum or source changed: inspect the pin and source; reverify before trusting
  old evidence. Identity errors are real.
- `FAILED` known failure: the contract records a counterexample on purpose (for example
  `rounded-div` 0.1.4); report it and point to the fix/limited scope instead of hiding it.
- `UNCHECKED` in `local`/`replay`: missing package directory or unavailable Rattle replay. Retry
  with the right local registry checkout or `--mode attested` only if the user asked for attested
  evidence.
- `TOOL_ERROR`: check `cargo kani --version` / Kani setup, or Rattle/Bazel setup for replay.

## Build a Rattle project

Inside a Rattle project (`Rattle.toml` present), on Linux x86-64/WSL with Bazel 9.3.1 and a pinned
Rattle checkout (`--rattle-dir` or `RATTLE_DIR`):

```sh
dp toolchain install
dp doctor
dp new my-app
cd my-app
dp add rounded-div@0.1.5
dp prove
dp build
dp run -- <app args...>
```

`dp toolchain install` clones the pinned Rattle commit and downloads the checksum-verified compiler
(or use `--rattle-dir`/`RATTLE_DIR` with an existing checkout). `dp new` scaffolds `Rattle.toml`,
`Rattle.lock`, `.bazelversion`, `MODULE.bazel`, a `lib/` package (`src/lib.rt`, `specs/`, `proofs/`)
and an `app/` package (`src/main.rt`, `proofs/`). Rattle checks proofs per package directory, so
library and binary stay separate. `dp add <crate>@<version>` resolves the exact contract and its
transitive `contract.json` `rattle.dependencies`, rejects version conflicts and Kani-only
contracts, materializes the full multi-file Rattle package tree (`src/`, `specs/`, `proofs/`,
`lemmas/`) using the `rattle.files` manifest from `index.json` into
`third_party/rattle/<crate>-<version>/`, records tree SHA-256 and dependency edges in
`Rattle.lock`, and updates per-package, `lib/` and `app/` Bazel targets. `dp install` verifies and
restores locked trees. `dp prove`/`dp build`/`dp run` verify the checkout commit via
`git -C <rattle> rev-parse HEAD` and compiler SHA-256, pass `--override_module=rattle=<path>` plus
the shared Bazel disk cache; the first build in a fresh cache proves Rattle `core`/`std` and is
slow. `dp prove` writes `out/prove.json` (`definitely-proved.prove.v1`) with target, dependency
scopes/properties, scanned app functions, assumptions, and trust boundaries; trust that report,
not a bare success message. `dp add rattle-budget@0.1.0` exercises a composed five-package graph
(`rattle-budget -> rattle-allocation -> rattle-money -> rounded-div/checked_ops`).
Rattle-native registry libraries live under `rattle-libs/` with schema
`definitely-proved.rattle-library.v1` and appear in `index.json` as `kind: rattle-library` with
explicit file manifests. `dp build` writes `out/<name>`; pass app arguments after `--`.

`dp import <crate>@<version> --out <dir>` resolves the normal Cargo dependency graph (default
platform `x86_64-unknown-linux-gnu`, override with `--platform`), keeps original `.rs` sources in
generated Bazel packages with edition/features/dependency labels, and writes
`import-report.json` (`definitely-proved.import.v1`). It reports `build.rs` and dependency aliases
as warnings and proc-macro/missing-library/duplicate-name package issues as blockers; `--proved`
and `--build`/`--rattle-dir` build through Rattle on Linux/WSL; failed builds record deduplicated
`build.diagnostics` categories and `dp import --diagnose-log FILE [--json]` classifies saved logs.
`--strict` exits non-zero when a requested build is not accepted; the report keeps
`proof_requested`, `build_status`, `verification_status`, and `functional_correctness` separate.
`--proved` implies `--build`, `--out` refuses to overwrite non-empty non-import directories, and
`--adapt` applies only known minimal rewrites to generated copies (recorded in `adaptations`).
Use it for Rust-dialect compatibility diagnostics; dev-dependencies are excluded while proved
builds also prove `#[cfg(test)]` tests.

## Add or update a contract

For a public function in the restricted AST subset:

```sh
dp contract add crate@version --symbol fn_name --ensures "..." \
  [--requires "..."] [--instantiation T=u32] [--specs path/to/Lib.antt]
dp generate <package>
dp validate <package>
dp verify --package <package> --rattle-dir /path/to/rattle
dp check <package> --rattle-dir /path/to/rattle
dp verify-adaptation --all
dp index --check
```

Legacy `dp add` with `--symbol`/`--ensures` still routes to contract authoring.

For a Kani package, add `kani/Cargo.toml`, `kani/src/lib.rs` with explicit harnesses, map each
property to its harness in `contract.json`, and run:

```sh
dp verify --package <package> --backend kani
```

For Rattle packages with loops/invariants/manual normalization, edit the package directly, keep
`contract.json` pins and adaptation rules truthful, and rerun generation, adaptation checks,
verifier, and `dp index`. `dp check --locked` consumes the committed `index.json`; never
hand-edit index entries. For external contributions follow `CONTRIBUTING.md` and the
`definitely-proved-contributor` skill, and run `dp check-contribution <package> --json` before
opening a PR. See `docs/guide.md` and `docs/contract-schema.md` in the project repository for the
evidence schema and trust boundaries.
