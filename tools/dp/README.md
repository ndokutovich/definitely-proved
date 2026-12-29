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
    [--strict] [--fail-on failed,stale,build-error,tool-error,unchecked]
    [--fail-on-regression --baseline FILE]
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
`definitely-proved.consumer-report.v1` report plus a `policy` object (and `regressions` when
requested). Failure policies are explicit:

- default: exit non-zero for `FAILED`, `BUILD_ERROR`, or `TOOL_ERROR`. `STALE` is reported as a
  warning and does not fail CI; plain `UNCHECKED` dependencies do not fail either.
- `--strict`: default policy plus `STALE` (the previous all-status behavior).
- `--fail-on failed,tool-error`: replace the blocking set explicitly. Accepted names: `failed`,
  `stale`, `build-error`, `tool-error`, `unchecked`.
- `--fail-on-regression --baseline FILE`: add regression checks on top of the selected blocking
  policy, comparing against a saved `consumer-report.v1` JSON baseline (for example
  `dp check --locked --json > .dp-baseline.json`). A property that was passing (`PROVED`,
  `MODEL_CHECKED`, or `TESTED`) in the baseline and has a lower status rank or disappeared for a
  present instance fails as a regression. The key includes `package@version`, property, and method,
  so multiple versions of the same crate are checked independently; an upgrade preserving the
  property is not a regression; empty or malformed baselines are rejected. Without `--baseline`,
  `.dp-baseline.json` is used if present.

A composite GitHub Action is provided at the repository root (`action.yml`):

```yaml
- uses: ndokutovich/definitely-proved@dp-v0.1.13
  with:
    output: dp-report.json
```

## Build a Rattle project (experimental)

On Linux x86-64 or WSL2, with a pinned Rattle checkout (`--rattle-dir` or `RATTLE_DIR`) and Bazel
9.3.1 via Bazelisk:

```text
dp toolchain install [--dest DIR]
dp doctor [--rattle-dir <dir>]
dp new <project-dir> [--name NAME]
dp add crate@version [--registry index.json|URL]
dp install [--registry index.json|URL]
dp prove [--rattle-dir <dir>] [--registry index.json|URL]
dp build [--rattle-dir <dir>] [--registry index.json|URL]
dp run [--rattle-dir <dir>] [-- app-args...]
```

`dp toolchain install` clones the pinned Rattle commit and downloads the checksum-verified compiler.
`dp new` scaffolds `Rattle.toml`, `Rattle.lock`, a Bazel module, a `lib/` Rattle library package
(`src/lib.rt`, `specs/`, `proofs/`) and an `app/` binary package (`src/main.rt`, `proofs/`).
`dp add` resolves an exact contract and its transitive dependencies from `contract.json`
`rattle.dependencies`, rejects version conflicts and Kani-only contracts, verifies crate/source
pins, materializes the full multi-file Rattle package tree (`src/`, `specs/`, `proofs/`,
`lemmas/`) using the explicit `rattle.files` manifest in `index.json` into
`third_party/rattle/<crate>-<version>/`, records crate/source/tree hashes and dependencies in
`Rattle.lock`, and wires the generated `lib/`/`app/` and per-package Bazel deps. `dp install`
verifies locked trees and restores missing direct or transitive packages. `dp prove`/`dp build`/
`dp run` verify the Rattle checkout commit via `git -C <rattle> rev-parse HEAD` and the compiler
SHA-256 before invoking Bazel with `--override_module=rattle=<path>` and a shared disk cache
(`DP_BAZEL_DISK_CACHE`, default `$HOME/.cache/definitely-proved/bazel-disk`). `dp prove` writes
`out/prove.json` (`definitely-proved.prove.v1`: target, dependency scopes/properties, app
functions, assumptions, trust boundaries); `dp build` writes `out/<name>` and `dp run` passes
arguments after `--` to that executable. `dp doctor` checks platform, Bazel, checkout commit,
compiler SHA-256, and the `Rattle.toml` pin. `dp add use-arithmetic@0.0.6` installs the full
multi-file use-arithmetic Rattle port from the registry. `dp add rattle-budget@0.1.0` resolves the
composed Rattle-native graph (`rattle-budget` -> `rattle-allocation` -> `rattle-money` ->
`rounded-div`/`checked_ops`) to five locked packages. `dp index` scans both `contracts/*` and
`rattle-libs/*` for schema `definitely-proved.rattle-library.v1`. Rattle packages may use `src/lib.rt` or original `src/lib.rs` Rust-dialect roots; `rattle.kind` records `rust-source`, `rust-annotated`, or `rattle-native`.

## Import an upstream crate (experimental)

```text
dp import <crate>@<version> [--out DIR] [--platform TARGET] [--proved] [--adapt] [--json]
dp import --diagnose-log FILE [--json]
dp import-build <out-dir> [--rattle-dir DIR] [--strict] [--json]
```

`dp import` runs `cargo fetch` and `cargo metadata --filter-platform` for an exact crates.io
version (default target `x86_64-unknown-linux-gnu`, override with `--platform` or `DP_TARGET`),
resolves the normal dependency graph, copies each original package tree unchanged into
`<out>/crates/<crate>-<version>/` (tests/benches/examples are skipped), and generates
`BUILD.bazel` files with `root = "src/lib.rs"`, the crate edition, resolved crate features, normal
dependency labels, `const_eval = True`, and `proved = False` (or `True` with `--proved`). Generated Starlark string
values are escaped, and library roots must be relative paths inside the package directory (no
`..`, quotes, or control characters); invalid roots become blockers. `--out` refuses to overwrite a
non-empty directory unless it is identified as a previous `dp import` workspace
(`MODULE.bazel` with `dp_import_probe` plus `import-report.json`). `import-report.json`
(`definitely-proved.import.v1`) records the graph, features, warnings, blockers, and build status.
`build.rs` is reported as a warning because Rattle does not execute custom build scripts;
proc-macro-only crates, missing library targets, and duplicate target names are blockers.
`dp import` only fetches and writes the workspace: it never invokes Bazel or Rattle, and rejects
`--build`, `--strict`, and `--rattle-dir` with a hint to run the build as a separate command.
`--proved` only sets `proved = True` in generated rules and leaves `build_status` as `skipped`.
After importing, run `dp import-build <out-dir> [--rattle-dir DIR] [--strict] [--json]` as a
separate process: it reads `import-report.json`, runs Bazel with the pinned Rattle checkout on
Linux x86-64 or WSL2 (required `--rattle-dir`/`RATTLE_DIR`), updates `build_status`,
`verification_status`, and `build` in the report, and fails non-zero with `--strict` unless the
build is accepted. That second step does not download crates or resolve Cargo metadata.
Only active normal Cargo dependencies are imported (optional dependencies not enabled by resolved features are skipped). Generated rules also expose standard Cargo
`CARGO_PKG_*`/`CARGO_CRATE_NAME`/`CARGO_MANIFEST_DIR` values through `crate_env`, copy nested
`src/tests` source modules (skipping only package-root `tests`/`benches`/`examples`), and include
all package files via `srcs` when the library root lives outside `src/`. `--adapt` applies known
minimal compatibility rewrites only to the generated workspace copy (original cached source is
untouched) and records each change under `adaptations` in `import-report.json`; rules include
`itoa-slice-buffer-cast`, `percent-encoding-wide-pointer-debug-assert`,
`once-cell-clone-from-default`, `anstyle-parse-unsized-params-cast`,
`same-file-dyn-error-object`, `bit-vec-clone-from-default`, `bit-set-clone-from-default`,
`libloading-unsafe-extern`, `lazy-static-const-init-heap`, and
`thread-local-explicit-null-buckets`, `fixedbitset-clone-from-default`, `slab-clone-from-default`, and
`ident-case-legacy-ascii-ext-import`, `pin-project-lite-drop-bound`, and `event-listener-full-fence-fallback`. Failed builds include deduplicated `build.diagnostics` with category, package,
file, line, and message; known Rattle dialect categories include `macro-module`, `unsized-type`,
`final-trait-method-override`, `union-unsupported`, `generic-const`, `unsized-pointer-cast`,
`unresolved-name`, `module-file-missing`, `unsupported-attribute`, `unsafe-required`,
`closure-type`, `unsupported-macro`, `trait-resolution`, `proof-failure`, `dependent-error`,
`const-eval-required`, `codegen-interface`, `drop-bound-unsupported`, `missing-method`,
`importer-blocked-dependency`, `toolchain-crash`, `auto-trait-unsupported`,
`pointer-type-mismatch`, and `syntax-unsupported`. `dp import --diagnose-log FILE [--json]` classifies
an existing Rattle/Bazel build log offline. The report separates `proof_requested`,
`build_status` (`accepted`/`failed`/`skipped`), `verification_status`
(`theorem_verified`, `rattle_build_accepted`, `rejected`, or `not_run`), and
`functional_correctness: "unspecified"`; compilation or a Rattle build does not imply functional
correctness without a contract. `dp import-build --strict` makes the build step exit non-zero
when the build is not accepted. Import is intended for compatibility diagnostics and as a starting point for
contract packages: dev-dependencies are excluded, while Rattle proved builds also prove
`#[cfg(test)]` tests, so test-only dev-dependencies can still block a proved build.

## Analyze coverage and obstacles

```text
dp coverage [--registry index.json] [--json]
dp analyze <crate>@<version> [--archive FILE] [--out FILE] [--json]
```

`dp coverage` reads the registry index and reports inventory, verification coverage (formal L4
packages/crates/properties), Rattle compatibility (installable Rattle packages/crates/properties,
Kani-only packages), and independent `L0`–`L6` support-level counts. Registry entries carry
`rattle_compatible` and `support_levels` flags computed by `dp index`.

`dp analyze` downloads a crate from crates.io (or reads `--archive`), scans `pub fn` items in
`src/**/*.rs`, and writes a `definitely-proved.analyze.v1` report with category counts for
directly adaptable, std models, trait reasoning, heap reasoning, unsafe models, and unsupported
surface. Classification is lexical and heuristic; use it for roadmap measurement, not proof claims.

## Author and verify contracts

```text
dp contract add crate@version --symbol NAME --ensures "..." [--requires "..."]
    [--instantiation T=u32] [--specs FILE] [--meaning "..."]
    [--archive FILE] [--out DIR] [--force]

dp validate <package-dir> | --all
dp generate <package-dir> | --all
dp verify --package <dir> --rattle-dir <dir> [--target NAME]
dp strength <package> --rattle-dir <dir> [--plan FILE] [--out FILE] [--json] [--strict] [--require-counterexample]
dp strength --workspace <dir> --plan <FILE> [--rattle-dir <dir>] [--out FILE] [--json] [--strict] [--require-counterexample]
dp diff <base-strength-report.json> <head-strength-report.json> [--json] [--strict]
dp audit <package-dir> [--solver PATH] [--function NAME] [--timeout-ms N] [--out FILE] [--json]
dp verify --package <dir> --backend kani
dp verify-adaptation <package> | --all
dp differential <package> | --all
dp check <package> --rattle-dir <dir>
dp check-contribution <package-dir>... | --all [--diff-base <git-ref>] [--replay-rattle --rattle-dir <dir>] [--replay-kani] [--json]
dp index [--check]
dp native-tests <package>
```

- `contract add` pins a crate from crates.io (or a local `.crate` archive), verifies its checksum,
  and scaffolds a contract package for the restricted AST subset. `dp add` with `--symbol` /
  `--ensures` remains a compatibility alias; without authoring flags, `dp add <crate>@<version>`
  adds an application dependency inside a Rattle project.
- `validate` checks contract schema, archive/source/manifest hashes, and pins.
- `generate` regenerates adapted Rattle sources and bounded reports and marks stale results when
  the source pin no longer matches.
- `verify` writes `out/verify.json` with Rattle, or `out/kani.json` with `--backend kani` (requires
  `cargo kani` on PATH). For Rattle packages with `rattle.dependencies`, their transitive package
  trees are copied into the Rattle checkout before building; `dp check all` verifies the
  Rattle-native libraries as well as contract packages.
- `strength <package>` runs a declared semantic-mutation plan (`strength.json` in the package;
  `--plan FILE` overrides it):
  it first proves the unmodified package, then copies it for each mutant, applies the declared
  exact replacement, and runs Bazel/Rattle with a timeout. Results are written to
  `out/strength.json` (`definitely-proved.strength.v3`) with statuses `counterexample`,
  `proof_rejected`, `proof_inconclusive`, `survived`, `compile_error`, `timeout`, `tool_error`.
  `counterexample` requires an explicit Rattle witness/goal-failure assignment and requires theorem
  checking context; weak markers such as `has no field` only count with proof-file/record context,
  and ordinary compiler errors remain `compile_error`. Counterexample rows keep a `witnesses` array,
  one entry per failed goal (`goal_id`, `goal`, `kind`, `inputs`, `assignments`, `raw`,
  `preconditions_validated: false`, `independently_replayed: false`), with
  `witness_source: "verifier"`. Multi-goal diagnostics are never merged: repeated variable names in
  different goals stay separate. Assignments split across lines are preserved; conflicting values
  for the same term are kept in `conflicts` and mark the witness `ambiguous: true` rather than
  silently choosing one. Witness `kind` is `concrete_input` for concrete function arguments,
  `symbolic_assignment` for internal terms only, or `constant_contradiction` when no assignments
  are present. Each witness reports `witness_confidence`: `candidate` when Rattle adds a caveat or
  the assignments are ambiguous, `verifier_confirmed` when the verifier explicitly states that the
  hypotheses hold and the goal fails, and `replayed` only after independent reproduction (not
  implemented yet; `independently_replayed: false`). `--require-counterexample` requires a
  verifier-confirmed or replayed witness, not just a candidate. The witness is not yet replayed as
  a native test automatically. Mutant plans may mark `kind: "equivalent"` behavior-preserving
  controls; their outcomes are summarized separately under `summary.controls` and must survive,
  otherwise the command exits non-zero to flag proof sensitivity to implementation form. Exit
  policies: default accepts `proof_rejected` and `proof_inconclusive` as proof-check failures;
  `--strict` also rejects `proof_inconclusive`; `--require-counterexample` accepts only semantic
  `counterexample` results. Each mutant row keeps its `function`, `kind`, `description`,
  `definition_sha256` (source plan fingerprint), reason, witnesses, evidence excerpt, label,
  duration and full-log SHA-256. The report is a fixed suite, not an exhaustive mutation score.
- `strength --workspace <port-repo> --plan <file>` supports a standalone Bazel/Rattle workspace
  outside the registry (for example a third-party port with `MODULE.bazel`). The runner copies the
  workspace to a sibling directory so relative Rattle module overrides keep working, mutates one
  declared file at a time, restores it, and writes the same report shape. The original workspace is
  never modified; `--rattle-dir` is optional and only fills compiler metadata.
- `diff <base.json> <head.json>` compares two saved `dp strength` reports without rerunning Rattle
  (schema `definitely-proved.diff.v2` with `--json`). It reports two separate dimensions:
  `mutation_classification` from the rejected semantic mutant set (`UNCHANGED`, `STRENGTHENED`,
  `WEAKENED`, `INCOMPARABLE`, `EVIDENCE_DOWNGRADED`, `EVIDENCE_STRENGTHENED`) and
  `contract_classification`, which is always `NOT_EVALUATED` because mutation results are not an
  SMT proof of the logical relation between contracts. `counterexample_confirmed` (a
  verifier-confirmed/replayed witness) is stronger than `counterexample_candidate`; a downgrade
  fails the check even though the mutant is still rejected. `proof_rejected` and
  `proof_inconclusive` are not ranked against each other. Infrastructure outcomes
  (`compile_error`, `timeout`, `tool_error`) are never treated as `survived` or as proof
  rejections: a new, resolved or persisting infrastructure error makes the comparison
  `INCOMPARABLE` and exits non-zero. Equivalent controls (`kind: equivalent`) that do not
  survive in either report also make the comparison `INCOMPARABLE` and exit non-zero via
  `control_failures`/`previous_control_failures`; a semantic score cannot be trusted when the
  control failed. Reports must have the same `target`, compatible `crate`
  metadata, schema and compiler metadata; a mismatch is `INCOMPARABLE` and exits non-zero.
  `dp strength` writes a per-mutant `definition_sha256` computed from the source plan
  (`kind`, `function`, `file`, `find`, `replace`); `dp diff` compares those fingerprints, so a
  changed mutation body with the same id is reported in `plan.changed_mutants`. Reports without
  a verifiable fingerprint (legacy rows lacking `definition_sha256` and body fields) are
  `INCOMPARABLE` via `plan.definition_missing_mutants` and exit non-zero. By default a plan change
  reports `INCOMPARABLE` but exits zero; `--strict` also fails on any plan change, including
  removed previously rejected mutants. Lost mutants carry the previous report's witness summary
  (`kind`, `inputs`, `confidence`) when available. Human output lists
  lost/gained/downgraded/upgraded mutation ids, evidence labels, plan changes and infrastructure
  errors.
- `audit <package-dir> [--solver PATH] [--function NAME] [--timeout-ms N] [--out FILE] [--json]`
  checks satisfiability, determinacy, and totality for one function in `src/lib.rt`. It selects
  the requested `pub fn` and extracts `requires`/`ensures` only from that function (not from
  sibling functions in the same file), ignores `//` and `/* ... */` comments before extraction,
  loads non-recursive `specs/Lib.antt` definitions,
  translates the supported integer/boolean fragment to SMT-LIB, and invokes an external solver
  (`--solver`, `DP_SOLVER`, `Z3`, or `z3` on PATH; e.g. `dp audit contracts/clamp --solver
  /path/to/z3`). Schema `definitely-proved.audit.v1` reports separate `satisfiable`,
  `determinacy`/`ambiguous`, and `totality`/`complete` fields, plus `witness` (two results for one
  input) and `incompleteness_witness` (an input with no allowed result). Top-level `status` is
  `AMBIGUOUS`, `INCOMPLETE`, `DETERMINISTIC`, `UNSATISFIABLE`, or `UNKNOWN`; any unrecognized
  solver reply falls back to `UNKNOWN`. Supported fragment:
  `u8`..`u128`, `+ - * / %`, comparisons, `×`/`∧`/`&&` (and), `∨`, `→`, `cond`,
  `ltb`/`leb`/`eqb`/`gtb`/`geb`, and the listed spec definitions. It does not handle loops,
  quantifiers in source contracts, options/results, field projections, floating point, or
  recursive specs. Audit checks determinacy and totality, not whether the contract matches
  developer intent.
- `verify-adaptation` and `differential` check adapter drift and the bounded Rust-vs-AST oracle.
- `check <package>` runs ProofSlop-style body mutants and negative checks with Rattle.
- `check-contribution` is the contributor gate: it checks package layout, path safety, manifest,
  license allowlist, upstream pins, generated-file freshness, evidence currency, registry/index
  uniqueness, and forbids symlinks, build scripts, and binaries outside `upstream/`. Add
  `--replay-rattle --rattle-dir <dir>` or `--replay-kani` to rerun the backend before evaluating
  evidence; `--json` emits `definitely-proved.contribution-check.v1`. It keeps semantic contract
  review explicitly human (`human_review` in the report).
- `--diff-base <git-ref>` adds a semantic diff against the package at that git revision. It
  rejects removed properties or Kani harnesses, changed `requires`/`ensures`, removed
  proof/spec/source files, removed `#[total]` attributes, newly added `proved = False`,
  `unproved`/`unproved_tests`, `axioms`/`rattle_logic`, `axiom` declarations, and Kani
  `kani::assume` or removed assertions. Changes to meaning, scope notes, adaptation rules, or
  license are reported as review warnings. New packages have no baseline and pass the diff check;
  CI supplies the pull-request base commit.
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
