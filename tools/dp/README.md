# definitely-proved

`dp` is the CLI for Definitely Proved: version-pinned external contracts for existing Rust crates,
checked with Rattle proofs or Kani model checking.

Use it to audit a normal `Cargo.lock` against the registry, to install the workspace tooling, or to
author and verify new contract packages. Upstream sources are never modified.

**Like DefinitelyTyped, but for machine-checked proofs.**

[Project site](https://ndokutovich.github.io/definitely-proved/) ·
[Case study](https://ndokutovich.github.io/definitely-proved/articles/rounded-div/) ·
[Guide](https://github.com/ndokutovich/definitely-proved/blob/main/docs/guide.md) ·
[Contract format](https://github.com/ndokutovich/definitely-proved/blob/main/docs/contract-schema.md) ·
[Registry index](https://github.com/ndokutovich/definitely-proved/blob/main/index.json)

## Install

```sh
cargo install definitely-proved --locked
```

Or download a `dp-v*` release archive for Linux x86-64, Windows x86-64, or macOS x86-64 and verify
it with the published `SHA256SUMS`. Building from source uses Rust `1.93.1` (pinned by
`rust-toolchain.toml` in the repository).

## Check a project

Run from a Cargo project directory:

```sh
dp check --locked [--manifest-path Cargo.toml | --lockfile Cargo.lock]
    [--registry index.json|URL] [--mode attested|local|replay]
    [--rattle-dir <dir>] [--all] [--json]
```

`dp check --locked` reads `Cargo.lock`, matches each dependency by exact crate version and
crates.io checksum, and reports every matched property separately with its status, method, scope,
and verification mode. Without `--registry`, it uses a local `index.json` when present, otherwise it
fetches the registry pinned to this CLI release tag:

`https://raw.githubusercontent.com/ndokutovich/definitely-proved/dp-v<version>/index.json`

Modes:

- `attested` (default) — use pinned evidence from the registry index.
- `local` — require a local registry checkout; run local Kani harnesses and Rattle package
  verification when `--rattle-dir` is supplied. Rattle packages report `UNCHECKED` without a
  Rattle checkout. Auxiliary native tests and mutant suites are not run here.
- `replay` — require a local registry checkout and `--rattle-dir`; re-run Rattle package
  verification (original proof and app build). Mutant suites are a separate `dp check <package>`.

Human output hides dependencies without contracts by default; `--all` lists them. `--json` emits the
`definitely-proved.consumer-report.v1` report. The command exits non-zero for `FAILED`, `STALE`,
`BUILD_ERROR`, or `TOOL_ERROR` properties; plain `UNCHECKED` dependencies do not fail the check.

A composite GitHub Action is provided at the repository root (`action.yml`):

```yaml
- uses: ndokutovich/definitely-proved@dp-v0.1.13
  with:
    output: dp-report.json
```

## Author and verify contracts

```text
dp add crate@version --symbol NAME --ensures "..." [--requires "..."]
    [--instantiation T=u32] [--specs FILE] [--meaning "..."]
    [--archive FILE] [--out DIR] [--force]

dp validate <package-dir> | --all
dp generate <package-dir> | --all
dp verify --package <dir> --rattle-dir <dir> [--target NAME]
dp verify --package <dir> --backend kani
dp verify-adaptation <package> | --all
dp differential <package> | --all
dp check <package> --rattle-dir <dir>
dp index [--check]
dp native-tests <package>
```

- `add` pins a crate from crates.io (or a local `.crate` archive), verifies its checksum, and
  scaffolds a contract package for the restricted AST subset.
- `validate` checks contract schema, archive/source/manifest hashes, and pins.
- `generate` regenerates adapted Rattle sources and bounded reports and marks stale results when
  the source pin no longer matches.
- `verify` writes `out/verify.json` with Rattle, or `out/kani.json` with `--backend kani` (requires
  `cargo kani` on PATH).
- `verify-adaptation` and `differential` check adapter drift and the bounded Rust-vs-AST oracle.
- `check <package>` runs ProofSlop-style body mutants and negative checks with Rattle.
- `index` builds the static `index.json`; `--check` fails if it is stale.
- `native-tests` runs auxiliary upstream tests with a pinned `Cargo.lock`.

Workspace helpers:

```text
dp check --locked ...
dp check <clamp|resume|dp-demo|integer-sqrt|checked-int-cast|checked-ops|rounded-div|use-arithmetic-port|rest-demo|package|all> --rattle-dir <dir>
dp build-demo
dp check-public <dir>
```

Rattle verification requires Linux x86-64 (WSL2 works), a pinned Rattle checkout, Bazel `9.3.1` via
Bazelisk `1.31.0`, and the checksum-verified `build/rattle` release asset (or a full bootstrap with
Rust nightly-2026-08-15). Kani verification requires Kani 0.68.0 / CBMC 6.11.0.

## License

Apache-2.0. See `LICENSE` and `NOTICE` in the repository.
