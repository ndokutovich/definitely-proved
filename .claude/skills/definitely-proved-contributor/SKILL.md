---
name: definitely-proved-contributor
description: Contribute a version-pinned contract or Rattle-native library to Definitely Proved. Use when asked to add or update a registry package, author a Rattle/Kani contract from a crates.io crate, prepare a contribution PR, or run the dp contribution gate.
license: Apache-2.0
---

# Definitely Proved contributor

Follow `CONTRIBUTING.md` and `docs/guide.md` as the authority. The registry accepts
reproducible, human-reviewed contract packages; a green proof or build is not enough on its own.

## Non-negotiable boundaries

- Pin the exact upstream `.crate`, version, source SHA-256, and license. Never edit the pinned
  upstream source, vendor a patched copy as upstream, or silently move a version pin.
- Only generated-copy changes are allowed and must be listed in `contract.json.adaptation.rules`.
  Do not remove public API, emulate `build.rs` or proc-macros, weaken tests, or narrow the input
  domain just to make a proof pass.
- No symlinks, no `build.rs` outside `upstream/`, no binaries, and no paths escaping the package.
- New external packages should live at `contracts/<crate>-<version>/`; Rattle-native libraries live
  at `rattle-libs/<name>/`. One package per `crate@version`.
- Never hand-edit generated `out/*` reports or `index.json`; regenerate them.
- A machine-checked proof proves the statement you wrote. If the contract is tautological, vacuous,
  or accepts an obvious `return 0`/off-by-one mutant, stop and strengthen it.
- Do not commit, approve, merge, or publish on behalf of a maintainer. Open a PR from a branch and
  leave the semantic review to a human.

## Workflow

Run from the repository root. If `dp` is not installed, use
`cargo run -q -p definitely-proved -- <command>`.

1. **Pick a small, honest target.** Prefer a pure function in the restricted AST subset from a
   crate that already imports cleanly (`dp import` / `dp analyze`). Avoid proc-macro crates,
   platform bindings, FFI, and whole-crate claims unless a maintainer scoped them.
2. **Scaffold and pin.**
   ```sh
   dp contract add crate@version --symbol fn_name --ensures "..." \
     [--requires "..."] [--instantiation T=u32] [--specs path/to/Lib.antt]
   ```
   Record `scope.note`, `contract.meaning`, and every adaptation rule truthfully. Put the
   specification in `specs/Lib.antt` and proofs in `proofs/Lib.antt` (or loop invariants in
   `proofs/Invariants.antt`). `dp contract add` writes the versioned directory by default; if you
   pass `--out DIR`, it writes `DIR/<crate>`. It may select a `pub fn` from a private module, so
   check public API exposure and document it. For AST bounded checks, keep `specs/Lib.antt`
   single-line and use `cond`/`ltb`/`eqb`/`some`; `leb` is available in AnTT proofs but not in the
   bounded evaluator.
3. **Generate and inspect.**
   ```sh
   dp generate contracts/<package>
   dp validate contracts/<package>
   ```
   Review the generated `.rt` against the upstream semantics; do not treat generation as
   equivalence proof.
4. **Prove and test.**
   ```sh
   # Rattle
   dp verify --package contracts/<package> --rattle-dir /path/to/rattle
   dp check <package> --rattle-dir /path/to/rattle
   dp verify-adaptation --all
   dp differential --all

   # Kani alternative
   dp verify --package contracts/<package> --backend kani
   ```
   Rattle/Kani need their pinned toolchains; see `docs/guide.md`. Final acceptance status is
   `accepted / theorem_verified` or Kani `verified / model_checked`, with stated scope and trust
   boundaries. AST mutation generation is deterministically capped at 64 variants; `dp check` is still
   sequential, so timebox it and report if it cannot finish.
5. **Refresh the index and run the gate.**
   ```sh
   dp index
   dp index --check
   dp check-contribution contracts/<package> --json
   ```
   For final replay on a machine with the backend:
   ```sh
   dp check-contribution contracts/<package> --replay-rattle --rattle-dir /path/to/rattle --json
   dp check-contribution contracts/<package> --replay-kani --json
   ```
   The JSON report uses `definitely-proved.contribution-check.v1`; every check must pass, and
   `human_review.required` stays true.
6. **Prepare the PR.** Fill `.github/PULL_REQUEST_TEMPLATE.md`, include the exact commands and
   report summaries, state the property and its limits, and call out anything a human must judge.
   Stage explicit paths only; use a conventional commit message.

## If something fails

- `generated` fails: run `dp generate` for that package and inspect the diff; never copy stale
  reports.
- `evidence` fails: rerun the matching verifier with the pinned toolchain; do not fabricate or
  downgrade evidence.
- `pins`/`paths`/`layout` fails: fix the package layout or pin; do not work around the gate.
- Proof fails or mutants survive: revise the contract or the adaptation only if it remains faithful
  to upstream behavior; report the blocker instead of inventing a stronger-sounding property.

## Report back

Return: package path, `crate@version`, property and scope, commands run with pass/fail, evidence
method and toolchain pin, remaining human-review concerns, and whether anything was left
uncommitted or unverified.
