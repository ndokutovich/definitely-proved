# Contributing contracts and Rattle-native libraries

Definitely Proved is a version-pinned registry, not a package mirror. A contribution is accepted
only when its source pin, contract, generated artifact, and evidence are reproducible and the
property itself is reviewed by a human.

## What can be contributed

| Package kind | Location | Description |
|---|---|---|
| Rattle external contract | `contracts/<name>/` | A pinned crates.io archive and source, an adapted Rattle function, AnTT specification and proof. New packages should use `contracts/<crate>-<version>/`; legacy names such as `contracts/rounded-div/` remain valid. |
| Kani external contract | `contracts/<crate>-<version>/` | A Kani harness crate depending directly on the pinned, unmodified upstream source. |
| Rattle-native library | `rattle-libs/<name>/` | Hand-written Rattle source, specifications, and proofs with no external upstream pin. |

One registry entry exists per `crate@version`. A new version is a new package directory, not an edit
to an old pin.

## Required files and policy

- `contract.json` and a non-empty `README.md`.
- For Rattle contracts: `src/lib.rt`, `proofs/Lib.antt`, `BUILD.bazel`, `upstream/`, and
  `specs/Lib.antt` whenever the contract references `specs.*`.
- For Kani contracts: `upstream/`, `kani/` with the manifest and harnesses declared in
  `contract.json`, and no `src/lib.rt`.
- For Rattle-native libraries: `src/lib.rt`, `specs/Lib.antt`, `proofs/Lib.antt`, and `BUILD.bazel`.
- A license from the allowlist: `MIT`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC`, `Zlib`,
  `MPL-2.0`, `Unicode-3.0`, `CC0-1.0`, `BSL-1.0`, `0BSD`, `Unlicense` (combinations separated by `/`, ` OR `, or ` AND `
  are allowed). The allowlist lives in `ALLOWED_LICENSES` in `tools/dp/src/contribution.rs`.
- New external packages should live at `contracts/<crate>-<version>/`; Rattle-native libraries live
  at `rattle-libs/<name>/`. One package per `crate@version`. `dp contract add` uses the versioned
  directory by default; with `--out DIR` it writes `DIR/<crate>`, so rename or pass a versioned
  `--out` target explicitly if needed. `dp contract add` may select a `pub fn` from a private
  module; verify that the function is part of the intended public API and document any limitation
  in `scope.note`.
- Every path in `contract.json` must be relative and stay inside the package.
- No symlinks, no `build.rs` outside `upstream/`, and no binary artifacts (`.exe`, `.dll`, `.so`,
  `.dylib`, `.bin`, `.o`, `.a`, `.wasm`) outside `upstream/`.
- No public API removal, no weakening of tests or contracts, no proc-macro or build-script
  emulation, and no edits to the pinned upstream source. Generated-copy-only rewrites must be
  documented in `contract.json.adaptation.rules`; new external Rattle packages should use the
  restricted `adapter: "ast"` path unless a maintainer adds a dedicated version-pinned adapter.
- Evidence must be current: `out/verify.json` with `accepted / theorem_verified` from the pinned
  Rattle commit and compiler SHA-256 for Rattle packages, or `out/kani.json` with all declared
  harnesses `verified / model_checked` for Kani packages. No report may be marked stale.
- Rattle contracts also need the bounded mutation report `out/<package-name>.proofslop.json`: it
  must match `source_sha256`, contain no failure witness, and contain no surviving mutant. The
  bounded evaluator in `ast_audit` understands single-line `specs/Lib.antt` definitions and the
  built-in `cond`/`ltb`/`eqb`/`some` forms; use those when authoring AST contracts.
- `dp check` mutation runs are sequential; AST mutation generation is deterministically capped
  at 64 variants so nested branch chains stay replayable. Run it before opening a PR, and state if a
  package is still too heavy for the local budget.
- The package must be present in `index.json` with matching `crate`, `version`, and a non-stale
  evidence entry. Run `dp index` after adding or refreshing evidence.

## Local workflow

From the repository root:

```sh
# create or update a package
dp contract add crate@version --symbol NAME --ensures "..." [--requires "..."] [--specs FILE]

# regenerate deterministic artifacts
dp generate contracts/<package>

# pin and schema checks
dp validate contracts/<package>

# proof and mutation evidence
dp verify --package contracts/<package> --rattle-dir /path/to/rattle
dp verify --package contracts/<package> --backend kani
dp check <package> --rattle-dir /path/to/rattle

# rebuild the static index
dp index
dp index --check

# contribution gate (static checks are fast and read-only)
dp check-contribution contracts/<package> --json
# semantic diff against the pull-request base
dp check-contribution contracts/<package> --diff-base origin/main --json

# backend replay gates (write fresh evidence, normally run in CI)
dp check-contribution contracts/<package> --replay-rattle --rattle-dir /path/to/rattle --json
dp check-contribution contracts/<package> --replay-kani --json
```

`dp check-contribution --all --json` checks the whole registry and is part of CI.
`--diff-base <git-ref>` compares changed packages with the base revision and rejects removed
properties/harnesses, changed `requires`/`ensures`, deleted proof/spec/source files, removed
`#[total]` attributes, newly added `proved = False`, `unproved`, `axioms`, `axiom` declarations,
and Kani `kani::assume` or removed assertions; semantic meaning/scope/adaptation changes are
reported as review warnings. `--replay-rattle` and `--replay-kani` rerun the respective backend
before evaluating evidence; they require the corresponding toolchain and write reports into the
package's `out/` directory.

## Automated gates and human review

The contribution workflow (`.github/workflows/contribution.yml`) runs on pull requests:

1. `static`: `dp check-contribution --all --diff-base <pull-request-base> --json`,
   `dp validate --all`, and `dp index --check`.
2. `rattle-replay`: changed packages with a Rattle backend are rebuilt with the pinned Rattle
   compiler; `adapter: "ast"` packages also rerun their mutation check.
3. `kani-replay`: changed Kani packages rerun every declared harness with the pinned Kani version.

All jobs run with read-only repository permissions, no secrets, and no write token on pull
requests. PRs from forks must not rely on `pull_request_target`, repository secrets, or network
services other than crates.io pins and the pinned public toolchains.

A green gate is necessary but not sufficient. Before merging, a maintainer reviews:

- whether `requires` and `ensures` express the **intended** behavior rather than merely restating
  the implementation;
- whether `scope`, preconditions, and limits are honest and no inputs were excluded just to make the
  proof pass;
- whether every adaptation rule is documented and preserves observable behavior;
- whether the evidence and trust boundaries are stated accurately.

The same standard applies to agent-written packages. An agent may prepare a branch, run the local
gate, and open a PR with the command outputs, but it cannot approve, merge, change registry policy,
or publish a release. Maintainers remain responsible for the semantic review.

## Publication and withdrawal

Merging a package into `main` does not by itself change what `dp check --locked` fetches for an
already-released CLI: the CLI uses the `index.json` from its matching `dp-v*` release tag. New
registry entries become published with the next `dp` release. If a contract is found wrong, open a
corrective PR, replace or mark the affected evidence stale, and publish a new release; do not
rewrite historical pins.
