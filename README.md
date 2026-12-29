# Definitely Proved

[![crates.io](https://img.shields.io/crates/v/definitely-proved.svg?style=flat)](https://crates.io/crates/definitely-proved)
[![crates downloads](https://img.shields.io/crates/d/definitely-proved.svg)](https://crates.io/crates/definitely-proved)
[![release downloads](https://img.shields.io/github/downloads/ndokutovich/definitely-proved/total)](https://github.com/ndokutovich/definitely-proved/releases)
[![docs.rs](https://img.shields.io/docsrs/definitely-proved?style=flat)](https://docs.rs/definitely-proved)
[![ci](https://github.com/ndokutovich/definitely-proved/actions/workflows/ci.yml/badge.svg)](https://github.com/ndokutovich/definitely-proved/actions/workflows/ci.yml)
[![rattle](https://github.com/ndokutovich/definitely-proved/actions/workflows/rattle.yml/badge.svg)](https://github.com/ndokutovich/definitely-proved/actions/workflows/rattle.yml)
[![release](https://img.shields.io/github/v/release/ndokutovich/definitely-proved)](https://github.com/ndokutovich/definitely-proved/releases)
[![license](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

<p align="center">
  <img src="docs/cover.svg" alt="Definitely Proved — machine-checked Rust contracts, dependency verification and Rattle toolchain" width="100%">
</p>

**Dependency verification for Rust, without rewriting the dependency.**

Definitely Proved publishes version-pinned external contracts for existing crates and checks a normal
`Cargo.lock` against them. `dp` matches exact crate versions and crates.io checksums, then reports
what is proved, model-checked, stale, or unchecked — with the method, scope, and trust boundary for
each property. Upstream sources are left untouched.

[Website](https://ndokutovich.github.io/definitely-proved/) ·
[Rattle Compatibility Index](https://ndokutovich.github.io/definitely-proved/compat/) ·
[Articles](https://ndokutovich.github.io/definitely-proved/articles/) ·
[Case study](https://ndokutovich.github.io/definitely-proved/articles/rounded-div/) ·
[Guide](docs/guide.md) · [Contract format](docs/contract-schema.md) · [Registry index](index.json) ·
[crates.io](https://crates.io/crates/definitely-proved) · [Releases](https://github.com/ndokutovich/definitely-proved/releases) ·
[Issues](https://github.com/ndokutovich/definitely-proved/issues) ·
License: Apache-2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)).

## Check your project

Install the CLI:

```sh
cargo install definitely-proved --locked
```

Or download a release archive (`dp-v*`) for Linux x86-64, Windows x86-64, or macOS x86-64 and
verify it with the published `SHA256SUMS`.

Run from a Cargo project directory:

```sh
dp check --locked
```

`dp check --locked` reads `Cargo.lock` (or the lockfile derived from `--manifest-path`) and compares
every locked dependency with the matching registry entry. By default it fetches the registry pinned
to the CLI release tag, so a given `dp` version always uses the index it was released with. If a
local `index.json` exists, it is used instead; pass `--registry <path|URL>` to choose explicitly.
Dependencies without contracts are hidden by default; use `--all` to include them.

Example output:

```text
Dependency verification report
lockfile: /path/to/Cargo.lock
registry: https://raw.githubusercontent.com/ndokutovich/definitely-proved/dp-v0.7.0/index.json

hex 0.4.3
  MODEL_CHECKED Hex encode_to_slice followed by decode_to_slice preserves every byte of a 4-byte input array [kani; attested]
                Kani harness hex_encode_decode_roundtrip_4: verified
                scope: Checked with Kani: for every 4-byte input array, lowercase hex encode_to_slice followed by decode_to_slice round-trips to the original bytes. Other lengths, uppercase encoding, streaming/serde traits, and error-message variants are not verified.
ipnet 2.12.3
  MODEL_CHECKED Ipv4Net::contains(&Ipv4Addr) matches prefix-mask membership over all 32-bit IPv4 addresses and prefix lengths 0..=32 [kani; attested]
                Kani harness ipv4_contains_addr_matches_mask: verified
                scope: Checked with Kani: Ipv4Net::contains(&Ipv4Addr) and Ipv4Net::contains(&Ipv4Net) for all 32-bit IPv4 addresses and all prefix lengths 0..=32, against independent prefix-mask formulas. IPv6, parsing, aggregation, and all other methods are not verified.
...
1 dependencies without contracts hidden; rerun with --all to list them.

Summary: proved=0 model_checked=3 tested=0 failed=0 stale=0 unchecked=1 build_errors=0 tool_errors=0
```

Use `--json` for the machine-readable report (schema `definitely-proved.consumer-report.v1`).
By default the command exits non-zero for `FAILED`, `BUILD_ERROR`, or `TOOL_ERROR`; `STALE` is
reported without failing CI, and `UNCHECKED` dependencies without contracts do not fail. Use
`--strict` to add `STALE`, `--fail-on failed,stale,tool-error` to choose statuses explicitly, or
`--fail-on-regression --baseline .dp-baseline.json` to add loss checks on top of the normal blocking
policy after dependency updates (save the baseline with
`dp check --locked --json > .dp-baseline.json`).

### Verification modes

| Mode | Evidence source | Requires |
|---|---|---|
| `attested` (default) | Pinned evidence recorded in the registry index | Nothing beyond `dp` and the lockfile |
| `local` | Runs local Kani harnesses, and Rattle package verification when `--rattle-dir` is supplied | Local registry (`--registry index.json`) |
| `replay` | Re-runs Rattle package verification and the app build | Local registry and `--rattle-dir` |

`--local`, `--replay`, and `--attested` are accepted as aliases for `--mode`. Local and replay modes
never fall back to registry evidence: if local verification is missing or fails, the report says so.
These modes verify the pinned package itself; auxiliary native tests and mutant suites are separate
commands (`dp native-tests`, `dp check <package>`).

### GitHub Action

```yaml
steps:
  - uses: actions/checkout@v4
  - uses: ndokutovich/definitely-proved@dp-v0.7.0
    with:
      output: dp-report.json
      # args: '--registry index.json --mode attested'
```

The composite action installs `dp` from the action checkout, runs `dp check --locked --json`, prints
the report even when the check fails, and preserves the exit status. It requires a Rust toolchain on
the runner.

### Agent skill

Coding agents can load `.claude/skills/definitely-proved/SKILL.md` (Claude Code) or
`.agents/skills/definitely-proved/SKILL.md` (Codex and other `.agents/skills` clients): the skill
teaches the `dp check --locked` workflow, status and provenance rules, and the add/reverify loop
without weakening contracts.

## What is in the registry today

The registry is intentionally narrow and version-pinned. On `main` after `dp 0.7.0` it contains **29 registry
packages** — 23 external contract packages plus 6 Rattle-native libraries — and **85 recorded
properties** (44 on external packages, 41 Rattle-native):

| Crate | Version(s) | Method | Property |
|---|---|---|---|
| `clamp` | 0.1.0 | Rattle | `clamp` result is the value clamped to `[low, high]` |
| `integer-sqrt` | 0.1.5 | Rattle | `integer_sqrt` is `floor(sqrt(value))` for every `u32` |
| `checked-int-cast` | 1.0.0 | Rattle | `as_u8_checked` returns `Some(value as u8)` when it fits, otherwise `None` |
| `checked-ops` | 0.1.0 | Rattle | checked `add/sub/mul/div/rem` for `Option<u32>` |
| `partial-min-max` | 0.4.0 | Rattle | `min` over `u32` |
| `use-arithmetic` | 0.0.6 | Rattle | `checked_is_divisible_by` (`u64 -> Option<bool>`) and the full multi-file `ports/use-arithmetic` Rattle library through `rattle.package` |
| `rounded-div` | 0.1.4, 0.1.5 | Rattle | `rounded_div_u32` nearest rounding; 0.1.4 records the upstream overflow witness, 0.1.5 covers the merged fix over `0 < divisor` |
| `hex` | 0.4.3 | Kani | lowercase 4-byte encode/decode round-trip and exact lowercase encode output |
| `byteorder` | 1.5.1 | Kani | `BigEndian` and `LittleEndian` `read_u32` / `write_u32` match standard byte conversions |
| `adler2` | 2.0.1 | Kani | `adler32_slice` over 4-byte slices and `Adler32` streaming resume match the byte-wise Adler-32 definition |
| `fnv` | 1.0.7 | Kani | FNV-1a 64-bit hash of 4 bytes matches the standard definition |
| `strsim` | 0.11.1 | Kani | `hamming` over 4-byte ASCII strings counts mismatches and rejects unequal lengths |
| `rustc-hash` | 2.1.5 | Kani | `FxHasher::with_seed` finish rotates the seed; default finishes at zero |
| `colorchoice` | 1.0.6 | Kani | global color choice round-trips all four variants from the default `Auto` state |
| `utf8parse` | 0.2.2 | Kani | four ASCII bytes emit identically, and valid 2-byte UTF-8 sequences emit their codepoint and return to ground state |
| `ipnet` | 2.9.0, 2.10.1, 2.11.0, 2.12.0, 2.12.1, 2.12.2, 2.12.3 | Kani | `Ipv4Net` containment, netmask/hostmask, network and broadcast against prefix-mask formulas |
| `rattle-money` | 0.1.0 | Rattle-native | checked add/sub and rounded average, depending on `rounded-div` + `checked_ops` |
| `rattle-allocation` | 0.1.0 | Rattle-native | floor/remainder and rounded share, depending on `rattle-money` |
| `rattle-budget` | 0.1.0 | Rattle-native | capped rounded share, depending on `rattle-allocation` + `rattle-money` |
| `rattle-ledger` | 0.1.0 | Rattle-native | fixed chart of accounts and double-entry transitions preserving `Cash + Expense = Payable + Revenue` |
| `rattle-ledger-core` | 0.1.0 | Rattle-native | pure `step` state machine: four accounts, four-entry journal, duplicate/reversal, exact balance/journal/history effects, status limits, post-then-reverse restoration and 12/12 semantic mutants failing proof checking (11 counterexamples, 1 inconclusive) plus 1 surviving equivalent control |
| `rattle-ledger-enterprise` | 0.1.0 | Rattle-native | config-generated 8-account ledger with debit/credit sides, 8 posting templates, balance projections, opening balances, and a proven journal scenario preserving the trial balance |

A 30-repository survey of public `Cargo.lock` files produced at least one positive property result in
**21/30 repositories** with **0 stale**. That is repository reach, not broad depth: only **33 of
16,183** locked dependency instances matched a contract, across 2 crates and 8 crate versions — all
Kani-only (`hex`, `ipnet`), so Rattle-compatible coverage in that particular sample was **0/30**.
The registry grows by adding and verifying contracts, not by treating a match as whole-crate coverage.

`dp coverage [--registry index.json] [--json]` reports the inventory together with the two
independent metrics — **verification coverage** and **Rattle compatibility** — and per-entry
`L0`–`L6` support-level counts. `dp analyze crate@version [--archive FILE] [--out FILE]` scans a
crate's public functions into `directly_adaptable`, `requires_std_models`,
`requires_trait_reasoning`, `requires_heap_reasoning`, `requires_unsafe_models`, and `unsupported`
for measuring real coverage obstacles before adding models. `dp import crate@version` resolves a
crate's normal Cargo dependency graph and generates an experimental Rattle Bazel workspace from
unmodified `.rs` sources without executing a build; a separate `dp import-build <dir> --rattle-dir
DIR` step builds it and classifies failures into deduplicated Rust-dialect diagnostics
(`dp import --diagnose-log FILE` classifies saved logs offline). The public
[Rattle Compatibility Index](https://ndokutovich.github.io/definitely-proved/compat/) shows the
current top-300 snapshot: 300/300 crates imported, **55/300 unchanged** plus **16/16 automatically
adapted** unproved builds accepted (71 total), **34/300 proved** builds accepted (33 unchanged +
1 adapted), and **10**
unproved-accepted builds with dependencies. The fixed crate lists (`crates-300.json`,
`adapted-crates.json`), runner, raw/adapted results, resolved dependency snapshot, and site
generator live in [`benchmarks/rust-rattle-compatibility/`](benchmarks/rust-rattle-compatibility/).
The dependency breakdown is stark: unchanged dependency-free crates achieved 50/130 unproved and
32/130 proved, while crates with dependencies achieved 5/170 and 1/170; excluding 12 `windows*`
crates, 45/288 were unproved and 23/288 proved. Adapted crates are kept in a separate bucket with
recorded, generated-copy-only rules; manually ported crates are not counted. A separate
[port crosswalk](benchmarks/rust-rattle-compatibility/port-crosswalk.md) maps **78/300** benchmark
crates to independent Rattle rewrite ports (78 repositories, all under `jiayaoqijia`; 24 of our 71
unproved-accepted and 6 of 34 proved crates also have a port; proved runs on ported crates: 6
accepted, 18 tested and failed, 54 not run); a port is not an upstream contract or
source-equivalence certificate.

## Statuses and trust boundaries

Every property is reported separately; statuses are never collapsed into a single green badge.

| Status | Meaning |
|---|---|
| `PROVED` | Rattle accepted the contract proof |
| `MODEL_CHECKED` | Kani verified the named harness under its stated bounds |
| `TESTED` | Auxiliary native tests recorded for the package; not a proof |
| `FAILED` | A known counterexample witness is recorded for this property |
| `STALE` | No exact contract version, checksum mismatch, or contract evidence marked stale |
| `UNCHECKED` | No contract, or local evidence is unavailable in the selected mode |
| `BUILD_ERROR` / `TOOL_ERROR` | The verifier could not build or run |

Positive statuses require a crates.io registry source in `Cargo.lock` and a checksum matching the
contract pin; unknown or missing identity is reported as `UNCHECKED`, never as proved. Rattle proofs
concern the adapted source in the pinned package; Kani results are bounded model-checker results
depending on harness assumptions and unwinding bounds. Bounded enumeration, mutation reports, and
native tests are auxiliary evidence, not proofs. Each contract's `scope`, `trust_boundaries`, and
`out/*.json` state what is and is not covered — read them before treating a match as a guarantee.

The `rounded-div` case study shows both sides of the workflow: an explicit precondition surfaced the
upstream `u32` overflow, the failure was recorded as a witness, and the merged fix in `rounded-div`
0.1.5 was proved for the full non-zero `u32` domain in Rattle (and separately in the
[`spikes/rounded-div-fix/`](spikes/rounded-div-fix/README.md) spike for all six unsigned integer
types). Read the interactive write-up at
<https://ndokutovich.github.io/definitely-proved/articles/rounded-div/>.

## Build a Rattle project (experimental)

`dp` includes a thin Rattle toolchain for Linux x86-64 (WSL2 on Windows). It consumes the same
pinned registry and does not copy files into a Rattle checkout by hand:

```sh
dp toolchain install                        # clone pinned Rattle and fetch checksum-verified compiler
dp doctor                                   # check Linux/WSL, Bazel, checkout commit, compiler SHA-256
dp new my-app                               # Rattle.toml, Rattle.lock, Bazel module, lib/, app/
cd my-app
dp add rounded-div@0.1.5                    # resolve direct and transitive contracts, verify pins, update lock
dp prove                                    # prove app and pinned dependencies through Bazel/Rattle
dp build                                    # produce out/<name>
dp run -- <args...>                         # run the built executable with app arguments
```

`dp new` creates separate Rattle packages under `lib/` and `app/` (Rattle checks proofs per
package, so a library and binary cannot share one package directory). `dp add <crate>@<version>`
copies the full Rattle package tree (`src/lib.rt` or original `src/lib.rs` Rust-dialect roots, `specs/`, `proofs/`, `lemmas/`, multi-file modules)
under `third_party/rattle/<crate>-<version>/` using the explicit `rattle.files` manifest from
`index.json`, records crate/source/tree SHA-256 in `Rattle.lock`, and resolves transitive
dependencies declared in `contract.json` under `rattle.dependencies` (for example
`["rounded-div@0.1.5"]`). Conflicting versions of the same crate are rejected. Generated package,
`lib/` and `app/` Bazel targets wire the dependency graph; `dp install` verifies locked trees,
rejects tampering, and restores missing direct or transitive packages. The full multi-file
`use-arithmetic` port is available as an Rattle registry dependency (`dp add use-arithmetic@0.0.6`).
The generated Bazel module depends on the pinned Rattle checkout via `--rattle-dir` or `RATTLE_DIR`;
before every build `dp` verifies the checkout commit (always via `git -C <rattle> rev-parse HEAD`),
compiler SHA-256 (`f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0`), Bazel 9.3.1 via
Bazelisk, and the Linux x86-64 target. Kani-only contracts are rejected for Rattle dependencies.
Builds use a shared Bazel disk cache at `$HOME/.cache/definitely-proved/bazel-disk` by default
(override with `DP_BAZEL_DISK_CACHE=<dir>` or disable with `DP_BAZEL_DISK_CACHE=off`). The first
build in a fresh cache proves Rattle's `core` and `std` crates and can take several minutes.
`dp prove` writes `out/prove.json` (`definitely-proved.prove.v1`) with the verified target, pinned
dependency scopes/properties, scanned app functions, assumptions, and trust boundaries; the human
message is derived from that structured report.

The registry also includes six Rattle-native libraries under `rattle-libs/`:
`rattle-money` (checked money add/sub and rounded average, depending on `rounded-div` and
`checked_ops`), `rattle-allocation` (floor/remainder and rounded share, depending on
`rattle-money`), `rattle-budget` (capped rounded share, depending on `rattle-allocation` and
`rattle-money`), `rattle-ledger` (standalone double-entry ledger core: a fixed four-account
chart of accounts and five bounded posting transitions that preserve the trial balance equation),
and `rattle-ledger-enterprise` (generated from `rattle-libs/rattle-ledger/config/enterprise.json`
by `config/generate.py`: eight accounts, debit/credit sides, and eight bounded posting templates),
and `rattle-ledger-core` (pure bounded `step` state machine with journal, duplicate-id, reversal and
atomic rejection proofs).
`dp add rattle-budget@0.1.0` resolves the whole graph to five locked packages with transitive
dependency edges, and Rattle proves the composed application through the library contracts.

Contract authoring uses `dp contract add` (`dp add` with authoring flags remains a compatibility
alias). External contributions follow [CONTRIBUTING.md](CONTRIBUTING.md) and run
`dp check-contribution <package> --json` (CI adds `--diff-base` to reject weakened contracts,
proof deletion, new axioms/unproved markers and Kani assumptions); see the
[contributor skill](.claude/skills/definitely-proved-contributor/SKILL.md) for the agent workflow.

## Add or update a contract

Contracts are plain Rattle packages (`src/lib.rt`, `specs/`, `proofs/`) or pinned Kani packages, plus
metadata in `contract.json`. For the restricted AST subset, `dp contract add` pins a crate,
extracts the function, and scaffolds a package:

```sh
dp contract add crate@version --symbol fn --ensures "..." \
  [--requires "..."] [--instantiation T=u32] [--specs path/to/Lib.antt]
```

Then verify and index:

```sh
dp validate <package>
dp generate <package>
dp verify --package <package> --rattle-dir /path/to/rattle   # or: --backend kani
dp verify-adaptation --all
dp check-contribution <package> --json
dp index --check
```

Loops, invariants, normalization, and Kani harnesses are added as manual packages. See
[docs/guide.md](docs/guide.md) for the package format, staleness rules, evidence fields, and trust
boundaries; [docs/contract-schema.md](docs/contract-schema.md) documents `contract.json` and the
static index.

## Medium export

Medium's editor and importer do not support HTML tables. `npm run export:medium` is handled by the site
export script: it renders every `<table>` in an article to a 2x PNG with Playwright, replaces the
tables with images in a clean import-ready copy, converts relative links to absolute, and removes
site navigation and page chrome. Original article pages stay unchanged.

Requires Node and Playwright once:

```sh
npm install
npx playwright install chromium
npm run export:medium -- rust-rattle-compatibility
```

Outputs:

- `site/articles/<slug>/medium.html` and `medium.ru.html` (for EN/RU source pages);
- `site/articles/<slug>/medium/<lang>/table-N.png` at 2x device resolution.

The export pages carry `noindex` and a canonical link to the original article, and can be published
on Pages for Medium's import-by-URL flow. Set `CHROMIUM_PATH` to reuse an installed Chrome/Chromium
instead of installing Playwright's bundled browser. With no slug argument, every article is
exported.

## Repository layout

| Path | Contents |
|---|---|
| `tools/dp/` | Rust CLI `dp`: registry checks, validation, generation, staleness, verification, onboarding |
| `contracts/` | Pinned external contract packages, vendored upstream archives, specs, proofs, Kani harnesses, and evidence reports |
| `rattle-libs/` | Rattle-native registry libraries: `rattle-money`, `rattle-allocation`, `rattle-budget`, `rattle-ledger` |
| `std-contracts/` | Initial P0/P1 AnTT specification vocabulary for integers, Option, Result, sequences, and trait laws (validated with Rattle; not indexed yet) |
| `index.json` | Static registry index generated by `dp index` |
| `docs/` | User guide, contract schema, and cover |
| `spikes/rounded-div-fix/` | Full-range Rattle proof of the corrected formula for all six unsigned integer types |
| `ports/use-arithmetic/` | Full Rattle port of the `use-arithmetic` public API |
| `dp-demo/`, `rest-demo/`, `resume-demo/` | Rattle demos and the browser resume demo |
| `site/` | GitHub Pages static site and interactive case study |
| `scripts/` | Export, packaging, release-notes, Rattle bootstrap, and site/demo checks |
| `.claude/skills/` | Agent skills: vendored Rattle/AnTT skills plus the Definitely Proved workflow skill |

## Development

Requirements for local checks: Rust `1.93.1` (pinned in `rust-toolchain.toml`), Cargo, Bash (Git
Bash on Windows), and Node 22+ with a local Chrome/Chromium/Edge for the browser demo checks.

```sh
cargo test --workspace
cargo run -p definitely-proved -- validate --all
cargo run -p definitely-proved -- generate --all
cargo run -p definitely-proved -- verify-adaptation --all
cargo run -p definitely-proved -- differential --all
cargo run -p definitely-proved -- index --check
```

Rattle replay requires Linux x86-64 (or WSL2), a checkout of `anthropics/rattle` at
`3237c1496bb7566637d2bacf51c67d8c984d4e56`, Bazel 9.3.1 via Bazelisk 1.31.0, and the
checksum-verified `build/rattle` compiler asset (or the full bootstrap via
`scripts/rattle-bootstrap.sh`, which needs Rust nightly-2026-08-15). The Rattle CI workflow verifies
the checkout on pushes affecting contracts or CLI sources. Local Kani verification requires
`cargo kani` (Kani 0.68.0 / CBMC 6.11.0) on PATH.

Releases are cut by pushing a `dp-v<version>` tag matching `tools/dp/Cargo.toml`; the release
workflow builds Linux, Windows, and macOS archives with `SHA256SUMS`, publishes the crate to
crates.io, and extracts release notes from `tools/dp/CHANGELOG.md`.
