# Changelog

All notable changes to the `definitely-proved` crate are documented here. The release workflow
extracts the section matching the pushed tag (`dp-vX.Y.Z` → `## [X.Y.Z]`) and uses it as the
GitHub Release notes.

## [0.8.0] - 2026-12-30

- Added `dp audit <package-dir> [--solver PATH] [--function NAME] [--timeout-ms N] [--out FILE]
  [--json]`: scopes `requires`/`ensures` to the selected `pub fn` in `src/lib.rt`, loads
  `specs/Lib.antt`, encodes the supported integer/boolean contract fragment to SMT-LIB, and calls
  an external solver. Reports satisfiable, determinacy (`AMBIGUOUS`/`DETERMINISTIC` with
  `witness`), and totality (`TOTAL`/`INCOMPLETE` with `incompleteness_witness`), plus top-level
  status `AMBIGUOUS`/`INCOMPLETE`/`DETERMINISTIC`/`UNSATISFIABLE`/`UNKNOWN` under schema
  `definitely-proved.audit.v1`; comments are stripped before clause extraction and unrecognized
  solver replies fall back to `UNKNOWN`. This is determinacy/totality analysis, not intent checking.
- Split `dp import` into two operations: `dp import` now only fetches crates and writes the
  import workspace (no Bazel/Rattle execution; `--build`, `--strict`, and `--rattle-dir` are
  rejected with a hint), and `dp import-build <out-dir> --rattle-dir DIR [--strict] [--json]`
  runs the build separately from the existing `import-report.json`. `--proved` only configures
  generated rules and leaves `build_status: skipped`. This keeps download and subprocess
  execution out of a single `dp` invocation.
- Expanded Kani contracts for five benchmark crates: `adler2` streaming/resume checksum, exact
  lowercase `hex` encode output, `byteorder` little-endian `u32` read/write, `ipnet` IPv4
  netmask/hostmask/network/broadcast, and `utf8parse` valid two-byte UTF-8 sequences.
- Added the Rattle-native `rattle-ledger-core` package and strengthened its `post`/`reverse`/
  `step` contracts with valid-input acceptance, exact balance and journal/history effects, status
  limits, and a proved post-then-reverse balance-restoration composition. The registry now holds
  **29 packages / 85 recorded properties** (23 external + 6 Rattle-native).
- Added `dp strength` for declared semantic-mutation plans, in both registry-package mode
  (`dp strength <package> --rattle-dir <dir>`) and external workspace mode
  (`dp strength --workspace <dir> --plan <file>`): it proves the baseline, applies each exact
  replacement in an isolated copy (restoring/removing it afterwards), runs Bazel with a timeout,
  and writes `out/strength.json` (`definitely-proved.strength.v3`) with separate
  `counterexample`/`proof_rejected`/`proof_inconclusive`/`survived`/`compile_error`/`timeout`/
  `tool_error` accounting, per-row `function`/`kind`, reasons, evidence excerpts and log hashes.
  Counterexample rows keep a per-goal `witnesses` array (`goal_id`, `goal`, `kind`, `inputs`,
  `assignments`, `assignment_entries`, `conflicts`, `ambiguous`, `witness_confidence`,
  `verifier_caveat`, `raw`, `preconditions_validated`, `independently_replayed`) so multi-goal
  diagnostics are not merged; multiline assignments are parsed, conflicting values are preserved
  in `conflicts`, and witness confidence separates `candidate` from `verifier_confirmed` and
  `replayed`. Witness kinds distinguish `concrete_input`, `symbolic_assignment`, and
  `constant_contradiction`. `--require-counterexample` requires a verified witness, not a
  candidate. Equivalent behavior-preserving controls (`kind: equivalent`) are
  summarized separately and fail the run when a control does not survive. `rattle-ledger-core`
  ships `strength.json` with 12 semantic mutants plus one surviving equivalent control.
- Added `dp diff <base-strength-report.json> <head-strength-report.json> [--json] [--strict]`
  (schema `definitely-proved.diff.v2`). It separates `mutation_classification` from
  `contract_classification` (always `NOT_EVALUATED`; mutation evidence only, not an SMT proof).
  Infrastructure errors (`compile_error`, `timeout`, `tool_error`) never count as `survived` or as
  rejections; any new, resolved or persisting infrastructure error is `INCOMPARABLE` and fails.
  `counterexample_confirmed` is stronger than `counterexample_candidate` and a downgrade fails as
  `EVIDENCE_DOWNGRADED`; `proof_rejected` and `proof_inconclusive` are not ranked against each
  other. `dp strength` reports per-mutant `definition_sha256` computed from the source plan
  (`kind`/`function`/`file`/`find`/`replace`); `dp diff` compares those fingerprints, detects
  changed bodies with the same id, and treats missing fingerprints as `INCOMPARABLE` + failure
  instead of assuming equality. `target`/`crate`/schema/compiler mismatches make the comparison
  `INCOMPARABLE` and fail. `--strict` also fails on any plan change, including a removed mutation.
  Lost mutants carry previous witness summaries.
- `dp diff` now checks equivalent controls (`kind: equivalent`): a control that does not
  survive in the current or previous report makes the comparison `INCOMPARABLE`, is listed in
  `control_failures`/`previous_control_failures`, and exits non-zero.
- Split `dp check --locked` CI policies: default blocks `FAILED`/`BUILD_ERROR`/`TOOL_ERROR` but
  reports `STALE` without failing; `--strict` adds `STALE`; `--fail-on <list>` chooses blocking
  statuses explicitly; `--fail-on-regression --baseline <file>` blocks lost previously passing
  properties after dependency updates.
- Published a sanitized port-strength report (`benchmarks/rattle-ports-strength/`) with port
  commits, mutation metadata, categorized diagnostics and log hashes; source snippets remain
  internal. Counterexample rows now include structured per-goal `witnesses` metadata with
  `witness_source: "verifier"` and `independently_replayed: false`; `dp strength` adds `--strict`
  (reject `proof_inconclusive`) and `--require-counterexample`, and classifier proof markers require
  theorem-checking proof context.
- `dp check --locked --fail-on-regression` now keys properties by `package@version`, property and
  method: simultaneous versions of one crate are checked independently, status-rank downgrades and
  method changes are regressions, upgrades preserving a property are not, and empty/malformed
  baselines are rejected. Regression checks are additive to the selected blocking policy.
- Port crosswalk now separates `confirmed` repository-name matches from description-only
  `candidate` matches and excludes Nix build flakes; confirmed snapshot is 78/300 crates and
  78 repositories (all `jiayaoqijia`), with proved status 6 accepted / 18 failed / 54 not run.

## [0.7.0] - 2026-12-25

- Added `--diff-base <git-ref>` to `dp check-contribution`: a semantic diff against the package at
  a base revision rejects removed properties/Kani harnesses, changed `requires`/`ensures`,
  deleted proof/spec/source files, removed `#[total]` attributes, new `proved = False` /
  `unproved` / `axioms` / `rattle_logic` / `axiom` declarations, and new Kani `kani::assume` or
  removed assertions; meaning/scope/adaptation/license changes are review warnings. The PR static
  workflow passes the pull-request base commit.
- Added a version-pinned adaptation rule for `foldhash 0.2.0`
  (`foldhash-cell-and-function-entropy`: qualify `Cell` inside the `thread_local!` expansion and
  drop the unsupported function-item address mix; the seed still mixes stack, static, time, and
  allocator addresses). `foldhash 0.2.0` imports and builds unproved under Rattle; the compatibility
  snapshot is now 71 unproved-accepted crates (55 unchanged + 16 adapted) and 34 proved.
- Expanded the registry to 28 packages / 65 properties (23 external + 5 Rattle-native): added Kani
  contracts for `strsim 0.11.1`, `rustc-hash 2.1.5`, `colorchoice 1.0.6`, and `utf8parse 0.2.2`.
- Extended the ledger config generator with balance projections (`total_debit_balances`,
  `total_credit_balances`), `opening_balances`, and a configured `run_journal` scenario;
  regenerated `rattle-ledger-enterprise` (14 properties, Rattle `theorem_verified`).
- Added the English/Russian "How to contribute" site article and refreshed registry counts;
  guarded automatic workflows to the public repository and added self-hosted runner routing for
  internal jobs.

## [0.6.1] - 2026-12-25

- Added version-pinned adaptation rules for `fixedbitset 0.5.9`, `slab 0.4.12`, `ident_case 1.0.1`,
  `pin-project-lite 0.2.19`, `bumpalo 3.20.4`, and `event-listener 5.4.2`
  (`fixedbitset-clone-from-default`, `slab-clone-from-default`, `ident-case-legacy-ascii-ext-import`,
  `pin-project-lite-drop-bound`, `bumpalo-layout-error-alias`, `event-listener-full-fence-fallback`);
  fixedbitset, slab, ident_case, and pin-project-lite import and build unproved under Rattle
  (ident_case also passes the proved build); event-listener reaches Rattle's pinned-pointer limit.
- Refreshed the 300-crate compatibility snapshot: 70 unproved-accepted crates (55 unchanged plus
  15 adapted) and 34 proved crates (33 unchanged plus 1 adapted), with 10 dependency builds and
  20 API calls.
- Narrowed `rattle.yml` path triggers to the ledger/contract inputs and added a shared Bazel disk
  cache (`--disk_cache` in `dp rattle`); contribution workflows cache Bazel/Kani/Cargo state.

## [0.6.0] - 2026-12-25

- Added `dp check-contribution <package-dir>... | --all [--json]` with layout, path-safety,
  manifest, license-allowlist, pin, generated-file freshness, evidence, registry-uniqueness, and
  human-review checks; `--replay-rattle --rattle-dir <dir>` and `--replay-kani` rerun the matching
  backend before evaluating evidence.
- Added the contribution process: `CONTRIBUTING.md`, pull-request template, code owners, a
  contributor skill (mirrored under `.claude/skills` and `.agents/skills`), and pull-request
  workflows for static checks plus Rattle/Kani replay of changed packages (read-only permissions,
  no secrets or write token, injection-safe output handling, Bazel/Kani caches).
- `dp contract add` now defaults to versioned `contracts/<crate>-<version>/` directories,
  includes package-root Rust sources, and only selects functions reachable through public modules
  or `pub use`; `dp analyze` also scans package-root Rust sources.
- Bounded AST mutation generation is deterministically capped at 64 variants; `dp index` falls
  back to `out/<package>.proofslop.json` for `bounded_enumeration`/`mutants` when `out/rattle.json`
  is absent; the bounded evaluator now understands `leb`.
- Expanded the registry to 24 packages / 55 recorded properties: added Kani contracts for
  `byteorder 1.5.1`, `adler2 2.0.1`, and `fnv 1.0.7`, plus the config-generated
  `rattle-ledger-enterprise 0.1.0` (eight-account ledger with eight posting templates). Added
  `rattle-libs/rattle-ledger/config/generate.py` and `enterprise.json`.

## [0.5.0] - 2026-12-24

- Fixed `dp import` to include only active normal dependencies (filters optional dependencies not
  enabled by resolved features), copy nested `src/tests` modules while skipping only package-root
  `tests`/`benches`/`examples`, expose Cargo `crate_env` values, and include all package files when
  a library root lives outside `src/`.
- Published the 300-crate compatibility snapshot: 300/300 dependency graphs resolved, 55 unchanged plus 11 automatically adapted unproved builds accepted, 33 proved accepted, and 10 unproved-accepted builds with dependencies; added `crates-300.json`, `adapted-crates.json`, adapted results, and updated the public Compatibility Index.
- Added opt-in `--adapt` rules `once-cell-clone-from-default`, `anstyle-parse-unsized-params-cast`,
  `same-file-dyn-error-object`, `bit-vec-clone-from-default`, `bit-set-clone-from-default`,
  `libloading-unsafe-extern`, `lazy-static-const-init-heap`, and
  `thread-local-explicit-null-buckets` (all recorded in `adaptations`; generated copy only; no
  public API removed, no `build.rs`/proc-macro emulation). The 300-crate benchmark reaches 66
  unproved accepted (55 unchanged + 11 adapted), 33 proved accepted, and 10 unproved-accepted
  builds with dependencies.

## [0.4.3] - 2026-12-24

- Added `percent-encoding-wide-pointer-debug-assert` adaptation rule for `percent-encoding 2.3.2`
  and `form_urlencoded 1.2.3`, unlocking both as unproved-accepted in the adapted bucket.

## [0.4.2] - 2026-12-23

- Fixed `dp import --out` to refuse overwriting non-empty directories unless they are a previous
  `dp import` workspace (verified `MODULE.bazel` + `import-report.json`), preserving user files.
- Made `dp import --proved` imply `--build`, so `--proved --strict` cannot succeed with a skipped
  build; added unit coverage for output-directory validation and build triggering.
- Published reproducible benchmark artifacts under `benchmarks/rust-rattle-compatibility/`: fixed
  crate list, runner, raw results, dependency-version snapshot, site generator, and breakdown by
  dependency graph/platform; updated the compatibility article with dependency-free vs
  with-dependencies and non-platform results.
- Added `dp import --adapt` with a recorded minimal adaptation rule (`itoa-slice-buffer-cast`)
  applied only to generated copies; documented the separate automatically-adapted result (`itoa`
  unproved accepted, proved still blocked by proof goals) and the 20-call Rattle API probe.

## [0.4.1] - 2026-12-23

- Fixed boolean switch parsing so `--proved`, `--build`, and `--strict` no longer consume adjacent
  flags; added unit and CLI permutation coverage.
- Added `dp import --strict` to fail when a requested build is not accepted, and separated
  `proof_requested`, `build_status`, `verification_status`, and `functional_correctness` in
  `import-report.json`.
- Strengthened `rattle-budget` from upper-bound ensures to the exact equality
  `result ≡ capped_rounded_share budget parts cap` (`min(cap, rounded_div_u32 budget parts)`),
  added a `return 0` mutant experiment proving the old contract accepted it and the new one
  rejects it, and recorded `out/verify.json` formal evidence for all three Rattle-native libraries.
- `dp verify` copies transitive `rattle.dependencies` package trees into the Rattle checkout, and
  `dp check all` now verifies the three Rattle-native libraries as well as contract packages.
- `dp import` emits `const_eval = True` in generated `BUILD.bazel` rules so crates with
  const-evaluated statics/constants (for example `ryu`) build under Rattle.
- Expanded `dp import --diagnose-log` / `build.diagnostics` categories for proof failures,
  dependent errors, unsupported macros/attributes, trait resolution, missing methods, const-eval
  and codegen-interface requirements, and related Rattle dialect limits.
- Added the public Rattle Compatibility Index (`site/compat/`) generated from the top-100
  crates.io benchmark: 100/100 crates imported, 18 unproved builds accepted, 13 proved builds
  accepted, with per-crate blocker categories and blocking packages.

## [0.4.0] - 2026-12-23

- Added `dp analyze crate@version` heuristic public-API obstacle classification and `dp coverage`
  reporting separate verification coverage, Rattle compatibility, and L0–L6 support-level counts.
- Added initial P0/P1 AnTT specification vocabulary under `std-contracts/` (`Lib`, `Nat`,
  `Option`, `Result`, `Seq`, `Traits`) with a Rattle-checked contract-use example.
- Rattle toolchain accepts original `src/lib.rs` Rust-dialect roots alongside `.rt` packages;
  `rattle.kind` records `rust-source`, `rust-annotated`, and `rattle-native` packages in the index.
- Added experimental `dp import <crate>@<version>`: resolves the normal Cargo dependency graph
  with `cargo metadata --filter-platform` (default `x86_64-unknown-linux-gnu`), copies original
  package sources into generated Bazel packages using `.rs` roots, edition, resolved crate
  features, and dependency labels, and writes `import-report.json`
  (`definitely-proved.import.v1`). Supports `--proved`, `--build`/`--rattle-dir`, `--platform`,
  and `--json`; `build.rs` and dependency aliases are warnings, proc-macro/no-library/duplicate
  names are blockers. Failed builds record deduplicated Rust-dialect diagnostics (macro modules,
  unsized types/pointer casts, final trait-method overrides, unions, generic consts, unresolved
  names, unsupported syntax), and `dp import --diagnose-log FILE` classifies saved logs offline.
  Escaped all generated Starlark string literals and rejected invalid/traversal library root
  paths in generated `BUILD.bazel` files. Documented import workflow and updated skills.

## [0.3.0] - 2026-12-23

- Added Rattle-native registry libraries under `rattle-libs/` (`definitely-proved.rattle-library.v1`),
  indexed with `kind: rattle-library` and explicit file manifests; `dp index` scans both
  `contracts/` and `rattle-libs/`.
- Added composable libraries `rattle-money` (pinned `rounded-div` + `checked_ops`),
  `rattle-allocation` (depends on `rattle-money`), and `rattle-budget` (depends on
  `rattle-allocation` + `rattle-money`). `dp add rattle-budget@0.1.0` resolves five packages and
  four transitive dependency edges.
- Toolchain supports native Rattle library entries without upstream Rust pins; lock, install,
  prove report, docs, skills, and Rattle CI path triggers cover the composed graph.
- Added Windows CLI regression test for the five-package graph; validated end-to-end on the
  external `rattle-composed-budget` application (`share=1429 capped=1400`).

## [0.2.1] - 2026-12-23

- Fixed Rattle checkout revision verification: always run `git -C <rattle> rev-parse HEAD`
  (works when `.git` is in a parent directory); failure aborts `dp doctor` and builds.
- Added explicit `rattle.files` / `rattle.package` / `rattle.target` metadata to `index.json`;
  `dp add` materializes from the manifest and remote registries fail loudly instead of installing
  a partial fixed file list when enumeration fails.
- `dp prove` writes structured `out/prove.json` (`definitely-proved.prove.v1`) with target,
  dependency scopes and properties, scanned app functions, assumptions, and trust boundaries;
  the human summary is derived from that report.
- Exposed the full multi-file `use-arithmetic` Rattle port (`ports/use-arithmetic`) through the
  registry and documented it; clean install/proof from an HTTP registry validated.

## [0.2.0] - 2026-12-23

- Rattle toolchain: support multi-file Rattle library packages (`src/`, `specs/`, `proofs/`,
  `lemmas/`), transitive `contract.json` `rattle.dependencies`, version-conflict and cycle
  detection, lock format v2 dependency edges, and per-package Bazel dependency wiring.
- `dp install` verifies and restores missing direct and transitive packages, rejecting tampered
  trees; `dp add` resolves full dependency graphs and updates only direct manifest dependencies.
- Added `dp toolchain install`, pinned Rattle checkout commit verification and compiler SHA-256
  checks before every build, and a shared Bazel disk cache
  (`$HOME/.cache/definitely-proved/bazel-disk`, override with `DP_BAZEL_DISK_CACHE`).
- Updated README, guide, contract schema, and Claude/Codex skills. Validated on the external
  `rattle-budget` application with `rounded-div` 0.1.5 and `checked_ops` 0.1.0.

## [0.1.15] - 2026-12-23

- Added the experimental Rattle project toolchain: `dp doctor`, `dp new`, `dp install`,
  `dp prove`, `dp build`, and `dp run`. Projects use `Rattle.toml` / `Rattle.lock`, resolve
  exact registry contracts, materialize dependencies under `third_party/rattle/` with pinned
  tree hashes, and consume a local pinned Rattle checkout through Bazel `--override_module`.
- `dp add <crate>@<version>` now adds an application dependency inside a Rattle project;
  contract authoring is `dp contract add` (legacy `dp add --symbol ...` remains compatible).
- Documented the `lib/` + `app/` project layout, Rattle toolchain workflow, trust boundaries,
  and updated Claude/Codex agent skills. Validated end-to-end on an external budget-allocator
  project using `rounded-div` 0.1.5 and `checked_ops` 0.1.0.

## [0.1.14] - 2026-12-22

- Redirected Kani and Rattle verification progress messages to stderr so
  `dp check --locked --local --json` stdout remains valid JSON.
- Missing per-harness Kani results in a local report or registry evidence now report
  `UNCHECKED` with the missing harness name instead of inheriting the package status.
- Clarified `local` and `replay` mode docs: they verify pinned packages; auxiliary native
  tests and mutant suites remain separate commands.
- Mirrored the Definitely Proved agent skill at `.agents/skills/definitely-proved/SKILL.md`
  for Codex and other `.agents/skills` clients.

## [0.1.13] - 2026-12-22

- Fixed consumer status precedence and provenance: registry Kani harness results no
  longer override `STALE`, `TOOL_ERROR`, or `UNCHECKED`, and local/replay mode never falls
  back to registry harnesses when local evidence is absent or fails to run.
- Recorded `known_failure` witnesses no longer override `STALE` evidence.
- Added regression tests for stale Kani evidence, local Kani setup errors and missing local
  packages.

## [0.1.12] - 2026-12-22

- Registry: added `rounded-div` 0.1.5 (merged upstream formula, full non-zero `u32`
  scope), `hex` 0.4.3 (Kani lowercase slice round-trip), and `ipnet` 2.9.0, 2.10.1,
  2.11.0, 2.12.1 packages. The updated 16-contract index raises the local 30-repository
  field sample to 21/30 positive with 0 stale.

## [0.1.11] - 2026-12-22

- Registry: added `ipnet` 2.12.0 and 2.12.2 contract packages with Kani harnesses alongside
  2.12.3; the default pinned registry now covers 12/30 repositories (up from 3/30) in the
  field-evaluation sample.

## [0.1.10] - 2026-12-22

- Human `dp check --locked` report now hides dependencies without contracts by default;
  `--all` lists every unchecked package. JSON output remains complete.

## [0.1.9] - 2026-12-22

- Pinned the default remote registry URL to the release tag matching the CLI version.
- Kani contract properties can name their harness; each property now receives its own
  `MODEL_CHECKED`/`FAILED` result instead of sharing one contract-level status.
- Fixed relative `--registry index.json` handling for local/replay mode.
- GitHub Action prints the JSON report even when `dp check --locked` exits non-zero, then
  preserves the exit status.

## [0.1.8] - 2026-12-22

- Strict dependency source identity: positive status now requires a crates.io registry source and
  a matching Cargo.lock package checksum; missing/unknown sources never become PROVED.
- Multi-property consumer reports: all `functions` and recorded `known_failures` are reported
  separately; `rounded-div 0.1.4` now shows both its scoped PROVED property and the recorded
  FAILED witness for unrestricted rounding.
- Remote registry fallback: without a local `index.json`, attested mode fetches the canonical
  registry over HTTPS; `--registry URL` is accepted explicitly.
- Added a composite GitHub Action (`action.yml`) for `dp check --locked`.

## [0.1.7] - 2026-12-22

- Added `--mode attested|local|replay` (and `--local`/`--replay` aliases) to
  `dp check --locked`: attested index evidence by default, local Kani/native verification, or
  Rattle proof replay with `--rattle-dir`.
- Added `--rattle-dir` support to consumer replay and local Kani execution through
  the contract package directory under the registry root.

## [0.1.6] - 2026-12-22

- Added `dp verify --package <dir> --backend kani` and `out/kani.json` reports.
- Added `contracts/ipnet-2.12.3`: direct Kani harness for IPv4 `Ipv4Net::contains`
  (address and network membership against independent prefix-mask formulas).
- Consumer report records evidence provenance mode alongside method and scope.
- Kani contract packages use the `kani` adapter and are indexed without a Rattle port.

## [0.1.5] - 2026-12-22

- Added backend-agnostic evidence schema (`definitely-proved.evidence.v1`).
- Added `dp check --locked` dependency report prototype over a local registry index
  (PROVED/UNCHECKED/STALE/FAILED); human and JSON output.
- Generalized staleness marking across generated reports; index and consumer report stale
  evidence instead of treating it as current.
- Added CHANGELOG extraction for GitHub Release notes and a docs.rs library target.

## [0.1.4] - 2026-12-21

- Added a library target with `README.md` documentation so docs.rs builds the crate.
- Docs badges refresh through updated README URLs.
- Updated README links (site, case study, guide, schema, index) and package notices.

## [0.1.3] - 2026-12-21

- Added `verify-adaptation`, `differential` and `native-tests` commands.
- Extended the AST adapter and added loop-adapter validation, bounded audit models and
  `rounded-div`, `checked-ops`, `use-arithmetic-port` checks.
- Refreshed README/NOTICE and added project/article links.

## [0.1.2] - 2026-12-21

- Added registry index, package verification hardening and onboarding improvements.
- Prepared release workflow and binary packaging.

## [0.1.1] - 2026-12-20

- Updated release packaging and documentation.

## [0.1.0] - 2026-12-20

- First published `definitely-proved` CLI (`dp`).
