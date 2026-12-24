# Contract package format and static index

Every external contract package lives under `contracts/<crate>/` (new contributions should use
`contracts/<crate>-<version>/`) and is described by `contract.json` (schema
`definitely-proved.contract.v1`). `dp validate` / `dp verify` validate the manifest and verify the
archive/source checksums before any generation or verification runs. Contributions must also pass
`dp check-contribution <package-dir>` (or `--all`), which enforces package policy, generated-file
freshness, current evidence, and registry uniqueness; see [CONTRIBUTING.md](../CONTRIBUTING.md).

Rattle-native registry libraries live under `rattle-libs/<name>/` with `contract.json` schema
`definitely-proved.rattle-library.v1` (`crate`, `version`, `license`, `scope`, `contract`,
`properties`, and `rattle` metadata; no upstream archive pins). `dp index` includes them with
`kind: "rattle-library"` and their `rattle` file manifest.

## `contract.json`

| Field | Meaning |
|---|---|
| `schema` | `"definitely-proved.contract.v1"` |
| `crate`, `version` | crates.io name and exact pinned version |
| `license` | SPDX-style license string from `Cargo.toml` / crates.io metadata |
| `license_note` | optional note, e.g. when the crate archive ships no license files |
| `repository` | optional upstream repository URL |
| `crate_sha256` | SHA-256 of the downloaded `.crate` archive (matches crates.io checksum) |
| `archive` | path to the vendored `.crate` archive relative to the package |
| `manifest` | path to the extracted `Cargo.toml` |
| `source` | path to the adapted Rust source file |
| `source_sha256` | SHA-256 of the source file; this is the staleness pin |
| `files` | map of relative file path to SHA-256 for extracted files (`Cargo.toml`, source) |
| `symbol` | symbol being adapted (e.g. `clamp`, `IntegerSquareRoot::integer_sqrt`) |
| `scope` | `{ kind: "function" \| "crate", symbol, instantiation: { T: "u32", ... }, whole_crate: bool, note }` |
| `contract` | `{ requires, ensures, meaning }` — AnTT propositions and a plain-language meaning |
| `adaptation` | `{ kind, rules: [string, ...] }` — every specialization, dropped statement or algebraic normalization |
| `adapter` | optional generator adapter: `ast` (restricted AST subset), `integer-sqrt`, `checked-int-cast`, `checked-ops`, `rounded-div`; absent means inferred |
| `functions` | optional array of additional `{ symbol, ensures, meaning }` entries for a multi-function package (primary symbol stays in `symbol`/`contract`) |
| `native_tests` | optional auxiliary native-test pin `{ kind: "auxiliary", lock_file, lock_sha256, dependencies }`; lock hash is checked by `dp validate` / `dp verify` |
| `loop_adapter` | optional loop-proof configuration `{ kind: "while", variable, measure, invariant_file, invariant_names }`; checked against `proofs/Invariants.antt` |
| `known_failures` | optional array of `{ id, property, witness, detail }` counterexamples recorded for behavior outside the proved scope; indexed as `FAILED [witness; attested]` in consumer reports |
| `properties` | optional array of `{ id, meaning, harness? }` named properties; `harness` maps a property to a Kani harness result so each property has its own evidence status |
| `rattle` | optional Rattle consumer metadata `{ package?, target?, kind?, files?: [path, ...], dependencies?: ["crate@version", ...] }`; `package` points to an alternate Rattle library tree (e.g. `ports/use-arithmetic` for the full port), `target` overrides the Bazel target, `kind` is `rust-source` (original `.rs`, no contracts), `rust-annotated` (Rust dialect `.rt` with contracts) or `rattle-native`, `files` is the explicit package file manifest, and `dependencies` lists transitive Rattle library packages resolved by `dp add` |

Packages created by `dp contract add` additionally carry `src/lib.rt`, `proofs/Lib.antt`, `BUILD.bazel`,
`README.md`, optional `specs/Lib.antt`, generated `out/<crate>.rt` / bounded report, and after
verification `out/verify.json`; Rattle check runs add `out/rattle.json` and `out/variants/`.
`dp verify-adaptation` writes `out/adaptation.json`, `dp differential` writes `out/differential.json`,
and `dp native-tests` writes `out/native-tests.json`.

A loop proof adds `proofs/Invariants.antt` (see `contracts/integer-sqrt/proofs/Invariants.antt` for
`loop-<var>` and `loop-<var>-measure`). Dependency-bearing auxiliary native tests keep their pinned
lock at `native/Cargo.lock` (see `contracts/checked-ops/`).

## Static index (`index.json`)

`dp index` scans `contracts/*/contract.json`, records each Rattle package's `rattle` metadata
(`package`, `target`, `files`, `dependencies`) so consumers can materialize it without directory
listing, computes `rattle_compatible` and independent `support_levels` flags `L0`–`L6` for each
entry, reads each `out/rattle.json`
(if present), and writes the deterministic `index.json` at the repository root.
`dp index --check` fails if the committed index is stale.

Index entry fields: `crate`, `version`, `license`, `repository`, `symbol`, `scope`, `contract`, `pin`,
`package`, `readme`, and `evidence` (compiler commit and `build/rattle` SHA-256, Rattle status and
summary, native-test status, bounded-enumeration summary, per-mutant results and bounded witnesses,
adaptation and differential evidence when present).

This is a static, reviewable git index — no server or package manager yet. When several real crates
are covered, the same entries can be published as a registry without changing the package format.

## Version and staleness rules

- `source_sha256` in `contract.json` is the pin. When the upstream file changes, `dp generate` marks
  existing `out/*.proofslop.json` as `"stale": true`, explains why, and exits with code 1; it does not
  silently reuse old results.
- A version bump means a new pin, new checksums, updated adaptation and contract notes, regeneration,
  and fresh Rattle evidence. Old reports stay in history but are not current.
- `compiler.rattle_commit` and `compiler.rattle_binary_sha256` are recorded with every Rattle report
  so claims from different toolchains are not mixed.
