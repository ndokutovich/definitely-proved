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
  <img src="docs/cover.svg" alt="Definitely Proved — external contracts for Rust libraries, verified with Rattle" width="100%">
</p>

**Like DefinitelyTyped, but for machine-checked proofs. External contracts for Rust libraries, verified with Rattle.**

The library source is left untouched: the contract, the adaptation and the proof live separately and
are re-checked whenever the upstream source changes.

[Website](https://ndokutovich.github.io/definitely-proved/) ·
[Case study](https://ndokutovich.github.io/definitely-proved/articles/rounded-div/) ·
[Guide](docs/guide.md) · [Contract format](docs/contract-schema.md) · [Registry index](index.json) ·
[crates.io](https://crates.io/crates/definitely-proved) · [Releases](https://github.com/ndokutovich/definitely-proved/releases) ·
[Issues](https://github.com/ndokutovich/definitely-proved/issues) ·
License: Apache-2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)).

## Two directions of proof

Definitely Proved covers the **external-contract** direction: unmodified Rust libraries are adapted
into Rattle and checked against contracts supplied from outside the crate. The **Rattle-native**
direction checks libraries written directly in Rattle against their own contracts and proofs;
community examples include [rattle-json](https://github.com/jtrefry/rattle-json) and
[rattle-semver](https://github.com/Zdgsd/rattle-semver). Both directions use Rattle and AnTT and
are complementary: one brings foreign Rust code under a contract, the other builds native Rattle
code with its contract from the start.

## Toolchain and CLI

| Task | Required tools |
|---|---|
| Build/use `dp` CLI | Rust `1.93.1` (pinned in `rust-toolchain.toml`) and Cargo; package `definitely-proved`, binary `dp` |
| Validate/generate/index locally | `dp` and Bash (Git Bash on Windows) |
| Re-check proofs with Rattle | Linux x86-64 (or WSL2), pinned Rattle checkout, Bazel `9.3.1` via Bazelisk `1.31.0`, verified `build/rattle` release asset (or full bootstrap with Rust nightly `2026-08-15`) |
| Auxiliary native tests | `dp native-tests <package>` with that package's pinned `Cargo.lock` (separate CI job; not part of the proof) |
| Browser demo model/UI check | Node 22+ and local Chrome/Chromium/Edge (no npm packages) |

Install the CLI once:

```sh
cargo install definitely-proved --locked   # from crates.io
cargo install --path tools/dp --locked    # or from this repository
```

Source, `Cargo.lock` and `rust-toolchain.toml` are committed; compiled binaries are not stored in git.
The release workflow (`.github/workflows/release.yml`) builds `dp` on Linux, Windows and macOS and
packages `dp-<version>-<host-triple>.tar.gz` (binary + `LICENSE` + `NOTICE`) with a combined
`SHA256SUMS` file. Pushing a tag `dp-v<version>` matching `tools/dp/Cargo.toml` publishes a GitHub
Release with those assets and publishes the crate `definitely-proved` to crates.io
(using the `CARGO_REGISTRY_TOKEN` repository secret; skipped if that version is already published).
Release notes are extracted from `tools/dp/CHANGELOG.md` by `scripts/release-notes.sh`
(the `## [X.Y.Z]` section matching the tag); a release fails if its section is missing.
`workflow_dispatch` produces the same files as workflow artifacts without publishing. Local
packaging equivalent:

```sh
cargo build --release -p definitely-proved --locked
bash scripts/package-dp.sh dist
```

The pinned Rattle compiler is already distributed as a checksum-verified release asset.

## Layout

| Path | Contents |
|---|---|
| `tools/dp/` | Rust CLI `dp`: validation, generation, staleness, registry index, onboarding, package verification, Rattle checks, public-tree check, demo build |
| `resume-demo/` | browser demo: `page.html` + `model.js` → `resume.html`, `examples/resume.rs`, `out/`; `test.js` runs the browser model under Node |
| `dp-demo/` | local Cargo crate `agent_days`, Rattle targets `bridge`/`app`, `run.sh`, `out/rattle.json` |
| `contracts/clamp/` | third-party crate `clamp` 0.1.0: `contract.json`, vendored upstream, AST adaptation, `specs/`, `proofs/`, `app/`, `out/` |
| `contracts/resume/` | the résumé multiplication formula: contract, consumer, `out/rattle.json`, `out/ui.json` |
| `contracts/integer-sqrt/` | third-party crate `integer-sqrt` 0.1.5: loop contract `result² ≤ value < (result+1)²` for `u32`, loop invariant, 8 mutants |
| `contracts/checked-int-cast/` | third-party crate `checked_int_cast` 1.0.0: Option-returning `as_u8_checked` for `u32`, specs + proofs, 6 mutants |
| `contracts/partial-min-max/` | third-party crate `partial-min-max` 0.4.0: `min` for `u32`, scaffolded live from crates.io by `dp add`, specs + generic AST mutant suite (14 mutants) |
| `contracts/checked-ops/` | third-party crate `checked_ops` 0.1.0: `add/sub/mul/div/rem` for `Option<u32>` with match, overflow/zero guards, app consumer, 30 mutants |
| `contracts/use-arithmetic/` | third-party crate `use-arithmetic` 0.0.6: `checked_is_divisible_by` (`u64 -> Option<bool>`), extended AST with arithmetic/boolean/Option, 22 mutants |
| `contracts/rounded-div/` | third-party crate `rounded-div` 0.1.4: `rounded_div_u32` with divisor-range precondition, 6 mutants, app consumer, recorded known failure |
| `contracts/rounded-div-0.1.5/` | merged upstream fix: `rounded_div_u32` over the full range `0 < divisor`, merged formula `remainder > (divisor - 1) / 2`, 6 mutants, app consumer |
| `contracts/hex-0.4.3/` | third-party crate `hex` 0.4.3: direct Kani harness for lowercase 4-byte encode/decode round-trip, pinned source, `out/kani.json` |
| `contracts/rounded-div/repro/` | native regression tests exposing upstream `rounded-div` 0.1.4 shift truncation for all unsigned integer types |
| `spikes/rounded-div-fix/` | full-range Rattle proof of overflow-free unsigned rounded division (`requires { 0 < divisor }`) for all six unsigned integer types |
| `contracts/ipnet-{2.9.0,2.10.1,2.11.0,2.12.0,2.12.1,2.12.2,2.12.3}/` | third-party crate `ipnet` pinned versions: direct Kani harnesses for `Ipv4Net::contains` (address + network), pinned sources, `out/kani.json` |
| `rest-demo/` | REST controller on Rattle: verified business logic (`api/`) + dialect HTTP server (`server/`), `out/e2e.json` |
| `ports/use-arithmetic/` | full Rattle port of `use-arithmetic` 0.0.6: all public functions contracted across 12 primitive types, gcd loop invariant, app consumer |
| `scripts/` | `check-site.js`, `check-resume-ui.js` (zero-dependency Chrome DevTools Protocol check), `export-standalone.sh`, `export-public.sh`, `rattle-bootstrap.sh` |
| `site/` | GitHub Pages static site: landing page and the interactive `rounded-div` case study |
| `.claude/skills/` | Rattle and AnTT Agent Skills vendored unchanged from the pinned Rattle commit (Apache-2.0) |
| `docs/guide.md` | user guide: consuming contracts, adding a contract, reading evidence and trust boundaries |
| `docs/contract-schema.md` | contract package format, staleness rules and static index |
| `index.json` | static registry index generated by `dp index` from packages and their reports |

## Case study: `rounded-div` overflow

Upstream `rounded-div` 0.1.4 returns `0` for `rounded_div_u32(2147483648, 2147483649)` although
`2147483648 / 2147483649` is `0.9999999995…` and should round to `1`: `remainder << 1` discards the
high bit in `u32`. The same bug affects `u8`, `u16`, `u64`, `u128`, and `usize` on upstream `master`
(`fc8d726`). The 0.1.4 contract limits `divisor ≤ 2^31` for exactly this reason and records the
known failure witness; [`contracts/rounded-div/repro/`](contracts/rounded-div/repro/README.md)
reproduces the failure natively. Upstream merged the fix in PR #35 and released `0.1.5` with
`remainder > (divisor - 1) / 2`; [`contracts/rounded-div-0.1.5/`](contracts/rounded-div-0.1.5/README.md)
and [`spikes/rounded-div-fix/`](spikes/rounded-div-fix/README.md) prove the corrected formula over
the full domain `0 < divisor` across all six unsigned integer types. The interactive case study is
published at <https://ndokutovich.github.io/definitely-proved/articles/rounded-div/>.

## Local checks (no Rattle needed)

Requirements: Rust `1.93.1` (`rust-toolchain.toml`), `dp` installed with `cargo install definitely-proved --locked` (or `cargo install --path tools/dp --locked`), Node 22+ for the browser demo tests
and UI check, a local Chrome/Chromium/Edge (or `CHROME_PATH`), Cargo for native `agent_days` tests.
No npm packages are used.

```sh
cargo test --workspace
dp validate --all
dp generate --all
dp verify-adaptation --all
dp differential --all
dp build-demo
dp index --check
node resume-demo/test.js
node scripts/check-resume-ui.js
cargo test --offline --manifest-path dp-demo/rust/agent-days/Cargo.toml
```

`generate --all` rewrites generated Rattle sources and bounded-enumeration reports from the pinned upstream
files; `validate --all` verifies schema/checksums/metadata; `index --check` fails if `index.json` is
stale. The UI check writes `contracts/resume/out/ui.json`, screenshots and `ui-print.pdf`.

One-command onboarding for the restricted AST subset (pin, checksum, scaffold):

```sh
dp add crate@version --symbol fn --ensures "..." \
  [--requires "..."] [--instantiation T=u32] [--specs path/to/Lib.antt]
dp verify --package contracts/<name> --rattle-dir /path/to/rattle-repo/rattle
```

See [docs/guide.md](docs/guide.md) for the package format, manual loop-proof path, and evidence fields.

## Checks with Rattle (Linux x86-64; WSL2 works)

Requirements: checkout of `anthropics/rattle` at `3237c1496bb7566637d2bacf51c67d8c984d4e56`,
full stages 0–5 bootstrap (`scripts/rattle-bootstrap.sh /path/to/rattle-repo`; produces `build/rattle`,
stages 4 and 5 must match byte for byte), Bazel 9.3.1 (via bazelisk), Rust nightly-2026-08-15 with
target `x86_64-unknown-linux-musl` for the embedded `cargo test` calls.

From the repository root:

```sh
# all checks: clamp, resume, dp-demo, integer-sqrt, checked-int-cast, checked-ops, use-arithmetic, rounded-div, use-arithmetic-port, rest-demo e2e, package verifies, index
dp check all --rattle-dir /path/to/rattle-repo/rattle
# single check
dp check clamp --rattle-dir /path/to/rattle-repo/rattle
```

Each check writes separate `.rt` variants (original + 6/8 body mutants under the same contract) to
`out/variants/` and into the Rattle checkout, builds them with Bazel, classifies every result
(`accepted` / `proof_failure` / `build_or_tool_error` / `tool_error`), runs native Cargo tests where
applicable, and records independent fields: `native_tests`, `bounded_enumeration`, `rattle_check`,
`mutation_results`, plus `compiler`, `trust_boundaries`, `assumptions`.

The committed reports were produced by the final compiler after the full bootstrap:

- `build/rattle`: 111 869 920 bytes, SHA-256 `f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0`
- stages 4 and 5 matched byte for byte (`diff --recursive --brief` is empty)

Rattle revalidation in GitHub Actions: `.github/workflows/rattle.yml` checks out the pinned Rattle
source, downloads the checksum-verified compiler asset from the `rattle-3237c14` prerelease, builds
`dp --release`, and runs `dp check all` (contracts, loop proofs, REST e2e, package verification).
It runs on `workflow_dispatch` and on pushes touching `contracts/`, `dp-demo/`, `rest-demo/`,
`tools/dp/`, `Cargo.toml`, `Cargo.lock`, `index.json` or the workflow itself.

Standalone copies for `bazel` / `run.sh` inside a Rattle checkout:

```sh
bash scripts/export-standalone.sh /tmp/dp-export
cp -r /tmp/dp-export/dp-demo                   /path/to/rattle-repo/rattle/dp-demo
cp -r /tmp/dp-export/contracts/clamp           /path/to/rattle-repo/rattle/contracts/clamp
cp -r /tmp/dp-export/contracts/resume          /path/to/rattle-repo/rattle/contracts/resume
cp -r /tmp/dp-export/contracts/integer-sqrt    /path/to/rattle-repo/rattle/contracts/integer-sqrt
cp -r /tmp/dp-export/contracts/checked-int-cast /path/to/rattle-repo/rattle/contracts/checked-int-cast
cp -r /tmp/dp-export/contracts/partial-min-max   /path/to/rattle-repo/rattle/contracts/partial-min-max
cp -r /tmp/dp-export/contracts/checked-ops        /path/to/rattle-repo/rattle/contracts/checked-ops
cp -r /tmp/dp-export/contracts/use-arithmetic     /path/to/rattle-repo/rattle/contracts/use-arithmetic
cp -r /tmp/dp-export/contracts/rounded-div        /path/to/rattle-repo/rattle/contracts/rounded-div
cp -r /tmp/dp-export/ports/use-arithmetic       /path/to/rattle-repo/rattle/ports/use-arithmetic
cp -r /tmp/dp-export/rest-demo                 /path/to/rattle-repo/rattle/rest-demo
cd /path/to/rattle-repo/rattle
bash dp-demo/run.sh                 # Agent-days: 1826
bash contracts/clamp/run.sh         # clamp: 16
bash contracts/resume/run.sh        # Agent-days: 1826
bash rest-demo/run.sh               # HTTP server on 127.0.0.1:8097
```

## Methods and boundaries

| Method | What it establishes | Boundaries |
|---|---|---|
| `cargo test --offline` / `dp native-tests` | native tests of the unmodified Rust crate; multi-function packages pin dependencies with `native/Cargo.lock` | auxiliary, not part of the proof; may be `not_run` or pinned separately |
| `bounded-enumeration` | finite-domain enumeration and body mutants (computed by `dp`) | finite domain only: 50 triples (`clamp`), 5000 pairs (`resume`), 1e6 pairs (`dp-demo`), 274/307/378 inputs, 16 `partial-min-max`/`use-arithmetic`, 400 `checked-ops` |
| `verify-adaptation` / `differential` | adapter drift check and bounded Rust-vs-AST oracle (`out/adaptation.json`, `out/differential.json`) | syntactic or empirical only; not a semantic proof |
| Rattle (`build/rattle`) | contract proofs about MIR (including loop invariants) and rejection of mutants | source port, trusted frontend, x86/Linux model; `build/rattle` statically links AnTT |
| Rattle mutants | universal rejection of each mutant (`proof_failure`) | concrete difference witnesses come from `bounded-enumeration` |

One function of `clamp` is verified at `T = u32` (other instantiations and the `PartialOrd` bound are
not covered); `integer-sqrt` verifies `integer_sqrt` for `u32` (signed and other widths are not
covered); `checked_int_cast` verifies `as_u8_checked` for `Self=u32` to `Option<u8>`; `checked_ops`
covers `add/sub/mul/div/rem` for `Option<u32>`; `partial-min-max` covers `min` at `T=u32`;
`use-arithmetic` covers `checked_is_divisible_by` for `u64 -> Option<bool>`; `rounded-div` covers `rounded_div_u32` for `0 < divisor ≤ 2^31`. Contracts for `resume`
and `dp-demo` hold only on their stated domains. Proofs are discharged by the stock `auto` tactic;
the loop invariant/measure in `integer-sqrt` and the formal overflow-guard lemma in `checked_ops`
are hand-written AnTT artifacts checked by Rattle. Bootstrap mode and compiler hashes are recorded
under `compiler` in every `out/rattle.json`.
