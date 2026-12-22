# definitely-proved

The Definitely Proved CLI (`dp`) for validating, generating and checking machine-checked
external contracts for Rust libraries with Rattle.

**Like DefinitelyTyped, but for machine-checked proofs.**

[Project site](https://ndokutovich.github.io/definitely-proved/) ·
[Case study: What if Rust had a DefinitelyTyped for correctness proofs?](https://ndokutovich.github.io/definitely-proved/articles/rounded-div/) ·
[Guide](https://github.com/ndokutovich/definitely-proved/blob/main/docs/guide.md) ·
[Contract format](https://github.com/ndokutovich/definitely-proved/blob/main/docs/contract-schema.md) ·
[Registry index](https://github.com/ndokutovich/definitely-proved/blob/main/index.json)

Definitely Proved is an experiment in external, version-pinned contracts for existing Rust crates.
The repository contains pinned contract packages, a static index, and a worked case study in which
an explicit contract precondition surfaced a small rounding bug in `rounded-div`; the repository
includes a native reproducer, an upstream fix, and a full-range Rattle proof of the corrected
formula.

## Install

```sh
cargo install definitely-proved --locked
```

Or from a checkout of the repository:

```sh
cargo install --path tools/dp --locked
```

The crate installs the `dp` binary. Supported release targets: Linux x86-64, Windows x86-64 and
macOS arm64 (see the project's GitHub Releases with `SHA256SUMS`). Build toolchain: Rust `1.93.1`
(pinned by `rust-toolchain.toml` in the repository).

## Commands

```text
dp validate <package-dir> | --all
dp generate <package-dir> | --all
dp index [--check]
dp verify --package <dir> --rattle-dir <dir> [--target NAME]
dp verify --package <dir> --backend kani
dp verify-adaptation <package> | --all
dp differential <package> | --all
dp check <clamp|resume|dp-demo|integer-sqrt|checked-int-cast|checked-ops|rounded-div|use-arithmetic-port|rest-demo|package|all> --rattle-dir <dir>
dp check --locked [--manifest-path Cargo.toml|--lockfile Cargo.lock] [--registry index.json|URL]
    [--mode attested|local|replay] [--rattle-dir <dir>] [--all] [--json]
dp native-tests <package>
dp build-demo
dp check-public <dir>
dp add crate@version --symbol NAME --ensures "..." [--requires "..."]
    [--instantiation T=u32] [--specs FILE] [--meaning "..."]
    [--archive FILE] [--out DIR] [--force]
```

- `validate` checks contract schema, archive/source/manifest hashes and pins.
- `generate` adapts the pinned source, regenerates Rattle sources and bounded reports, and marks
  results stale when the source pin no longer matches.
- `index` builds the static registry index from contract packages and reports.
- `verify` installs a package into a Rattle checkout, builds it with Bazel and writes
  `out/verify.json`; with `--backend kani` it runs the package's Kani harnesses directly
  (`out/kani.json`, requires `cargo kani` on PATH).
- `verify-adaptation` regenerates AST/template adapters and writes `out/adaptation.json`.
- `differential` compares pinned upstream Rust execution with adapted AST semantics on the bounded
  domain and writes `out/differential.json`.
- `native-tests` runs auxiliary upstream tests with a pinned `Cargo.lock` (`out/native-tests.json`).
- `check` runs ProofSlop-style mutants and negative checks with Rattle, writing `out/rattle.json`
  or `out/e2e.json`. With `--locked`, it reads a consumer `Cargo.lock` and reports each matched
  property with method and provenance mode: `--mode attested` (default, index evidence),
  `--mode local` (run local Kani/native checks where available), or `--mode replay`
  (re-run Rattle proofs, requires `--rattle-dir`); `--json` emits the machine-readable report.
  The human report hides dependencies without contracts by default (use `--all` to list them).
  Without `--registry`, a local `index.json` is used when present, otherwise the index at the
  release tag matching this CLI version (`raw.githubusercontent.com/ndokutovich/definitely-proved/dp-v<version>/index.json`)
  is fetched over HTTPS;
  `--mode local`/`replay` require a local registry checkout. A composite GitHub Action is provided
  in `action.yml`.
- `build-demo` builds the browser demo; `check-public` scans an export for leaked internal paths
  and non-public text.
- `add` onboards a crate from crates.io (or `--archive`), verifies the checksum and scaffolds a
  contract package for the restricted AST subset.

Rattle verification requires Linux x86-64 (WSL2 works), a pinned Rattle checkout, Bazel `9.3.1`
via Bazelisk `1.31.0`, and the checksum-verified Rattle compiler release asset (or full bootstrap
with Rust nightly `2026-08-15`).

## License

Apache-2.0. See `LICENSE` and `NOTICE`.
