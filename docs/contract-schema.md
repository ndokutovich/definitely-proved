# Contract package format and static index

Every external contract package lives under `contracts/<crate>/` and is described by `contract.json`
(schema `definitely-proved.contract.v1`). `lib/contract.js` validates the manifest and verifies the
archive/source checksums before any generation or verification runs.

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

Packages created by `scripts/add-contract.js` additionally carry `generate.sh`, `dp.config.js`,
`engine.js`, `src/lib.rt`, `proofs/Lib.antt`, `BUILD.bazel`, `test.js`, `README.md`, optional
`specs/Lib.antt`, and after verification `out/verify.json`.

A loop proof adds `proofs/Invariants.antt` (see `contracts/integer-sqrt/proofs/Invariants.antt` for
`loop-<var>` and `loop-<var>-measure`).

## Static index (`index.json`)

`node scripts/build-index.js` scans `contracts/*/contract.json`, reads each `out/rattle.json` (if
present), and writes the deterministic `index.json` at the repository root. `node scripts/build-index.js --check`
fails if the committed index is stale; `npm test` runs this check.

Index entry fields: `crate`, `version`, `license`, `repository`, `symbol`, `scope`, `contract`, `pin`,
`package`, `readme`, and `evidence` (compiler commit and `build/rattle` SHA-256, Rattle status and
summary, native-test status, bounded-enumeration summary, per-mutant results and bounded witnesses).

This is a static, reviewable git index — no server or package manager yet. When several real crates
are covered, the same entries can be published as a registry without changing the package format.

## Version and staleness rules

- `source_sha256` in `contract.json` is the pin. When the upstream file changes, `lib/dp.js` marks
  existing `out/*.proofslop.json` as `"stale": true`, explains why, and exits with code 1; it does not
  silently reuse old results.
- A version bump means a new pin, new checksums, updated adaptation and contract notes, regeneration,
  and fresh Rattle evidence. Old reports stay in history but are not current.
- `compiler.rattle_commit` and `compiler.rattle_binary_sha256` are recorded with every Rattle report
  so claims from different toolchains are not mixed.
