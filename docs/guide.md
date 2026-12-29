# Guide: using and adding verified contracts

This guide has three parts:

1. [Use an existing contract](#1-use-an-existing-contract)
2. [Add a new contract](#2-add-a-new-contract)
3. [Read the evidence and trust boundaries](#3-read-the-evidence-and-trust-boundaries)

The published project site is <https://ndokutovich.github.io/definitely-proved/>; the interactive
worked case study is <https://ndokutovich.github.io/definitely-proved/articles/rounded-div/>.

## 0. Prerequisites

- **Local checks**: Rust `1.93.1` (pinned in `rust-toolchain.toml`; `dp` is a Cargo workspace member at `tools/dp`), Bash (Git Bash on Windows), Cargo for native tests. Install the CLI once with `cargo install definitely-proved --locked` (or `cargo install --path tools/dp --locked`), or download a release archive (`dp-v*` GitHub Releases, verified with `SHA256SUMS`). Node 22+ with a local Chrome/Chromium/Edge is needed only for the browser demo model test and the print/mobile UI check; no npm packages are used.
- **Rattle checks**: Linux x86-64 (WSL2 works), checkout of
  `anthropics/rattle` at `3237c1496bb7566637d2bacf51c67d8c984d4e56`, `build/rattle` from the
  checksum-verified `rattle-3237c14` release asset (or full stages 0–5 bootstrap via
  `scripts/rattle-bootstrap.sh /path/to/rattle-repo`), Bazel 9.3.1 via bazelisk, Rust
  nightly-2026-08-15 with target `x86_64-unknown-linux-musl`.
  Inside WSL, export `RUSTUP_TOOLCHAIN=nightly-2026-08-15` if that nightly is not the default.
- **UI checks** (optional): `node resume-demo/test.js` and `node scripts/check-resume-ui.js` (zero-dependency Chrome DevTools Protocol; set `CHROME_PATH` if Chrome is not found).

Rattle checks are recorded with the compiler commit and `build/rattle` SHA-256 under `compiler` in
every `out/rattle.json`.

## 1. Use an existing contract

### Check a Cargo.lock

The published registry is the static `index.json` at the release tag matching the `dp` version.
From any Cargo project:

```sh
dp check --locked                 # attested evidence from the pinned registry
dp check --locked --json          # machine-readable report
dp check --locked --registry index.json --mode local   # local Kani/Rattle package checks
dp check --locked --registry index.json --mode replay --rattle-dir "$RATTLE"

# CI policies
dp check --locked --strict                 # also fail on STALE (previous behavior)
dp check --locked --fail-on failed,tool-error
dp check --locked --json > .dp-baseline.json
dp check --locked --fail-on-regression --baseline .dp-baseline.json
```

For registry-level metrics use `dp coverage [--registry index.json] [--json]` (verification
coverage vs Rattle compatibility plus L0–L6 counts), and `dp analyze crate@version` to classify
public functions by likely Rust obstacle category. To test whether original upstream `.rs` sources
compile under Rattle's Rust dialect, `dp import crate@version --out <dir>` resolves the normal
Cargo dependency graph (default `x86_64-unknown-linux-gnu`, override with `--platform`) and
generates Bazel packages with original sources, edition, active features, normal dependency labels,
Cargo `crate_env`, and `const_eval = True`; active-only dependency resolution skips optional
dependencies not enabled by resolved features. `dp import` only resolves, copies, and writes the
workspace; it never invokes Bazel or Rattle, and rejects `--build`, `--strict`, and `--rattle-dir`.
`--proved` only sets `proved = True` in the generated rules. Build the workspace in a separate
step with `dp import-build <out-dir> --rattle-dir DIR` (or `RATTLE_DIR`); that command runs Bazel
with the pinned Rattle checkout and updates the report. It reports `build.rs` and dependency
aliases as warnings and proc-macro/no-library/duplicate names as blockers; failed builds record
deduplicated `build.diagnostics` categories with package/file/line, and
`dp import --diagnose-log FILE [--json]` classifies a saved log offline. `dp import-build --strict`
exits non-zero when the build is not accepted; the report keeps `proof_requested`, `build_status`,
`verification_status`, and `functional_correctness: "unspecified"` separate. `--out` refuses to
overwrite a non-empty directory unless it is a prior `dp import` workspace. `--adapt` applies
version-pinned deterministic rewrites only to the generated copy and records them under
`adaptations`; no public API is removed and no `build.rs`/proc-macro is emulated. The public
[Rattle Compatibility Index](https://ndokutovich.github.io/definitely-proved/compat/) shows a
searchable snapshot of the 300-crate matrix (`55` unchanged + `16` automatically adapted unproved
accepted, `34` proved accepted, `10` accepted builds with dependencies; `site/compat/`). The
reproducible crate lists, runner, raw/adapted results, and resolved dependency snapshot live in
`benchmarks/rust-rattle-compatibility/`.

Positive results require a crates.io source and a matching Cargo.lock checksum. By default
`FAILED`, `BUILD_ERROR`, and `TOOL_ERROR` block with a non-zero exit; `STALE` is reported without
failing, and `UNCHECKED` dependencies do not fail. `--strict` adds `STALE`;
`--fail-on failed,stale,tool-error` chooses statuses explicitly; `--fail-on-regression --baseline
<file>` adds regression checks on top of the selected blocking policy and fails if a previously
passing property is lost after a dependency update (save a baseline with
`dp check --locked --json > baseline.json`). `local` and `replay` modes never fall back to
registry evidence and do not run auxiliary native tests or mutant suites.

### Build a Rattle project

On Linux x86-64 or WSL2, with Bazel 9.3.1 via Bazelisk and a pinned Rattle checkout
(`--rattle-dir` or `RATTLE_DIR`), `dp` can scaffold and build a project that consumes registry
contracts without manual copying:

```sh
dp toolchain install
dp doctor
dp new my-app
cd my-app
dp add rounded-div@0.1.5
dp add checked_ops@0.1.0
dp prove
dp build
dp run -- 10000 3,2,1,1
```

`dp toolchain install` fetches the pinned Rattle checkout and compiler asset (or use an existing
checkout with `--rattle-dir`/`RATTLE_DIR`). `dp new` creates `Rattle.toml`, `Rattle.lock`,
`.bazelversion`, `MODULE.bazel`, and separate Rattle packages `lib/` (`src/lib.rt`, `specs/`,
`proofs/`) and `app/` (`src/main.rt`, `proofs/`). Rattle checks proofs per package directory, so a
library and binary cannot share one package directory. `dp add <crate>@<version>` resolves the exact
registry entry (local `index.json` or the pinned remote tag) and its transitive dependencies from
`contract.json` `rattle.dependencies`, rejects conflicting versions and Kani-only contracts,
verifies crate/source pins, materializes the full multi-file package tree (`src/`, `specs/`,
`proofs/`, `lemmas/`) under `third_party/rattle/<crate>-<version>/`, records SHA-256 tree hashes
and dependency edges in `Rattle.lock`, and updates the generated per-package, `lib/` and `app/`
Bazel targets. `dp install` verifies locked trees, rejects tampering, and restores missing direct
or transitive packages. Package contents come from the explicit `rattle.files` manifest in
`index.json` (falling back to local scanning; remote registries without a manifest require a
GitHub API tree listing and fail loudly if it cannot be listed). `dp prove`/`dp build`/`dp run`
verify the checkout commit via `git -C <rattle> rev-parse HEAD` and the compiler SHA-256, pass
`--override_module=rattle=<path>` to Bazel, and use the shared disk cache
(`$HOME/.cache/definitely-proved/bazel-disk`, override with `DP_BAZEL_DISK_CACHE`); the first build
in a fresh cache proves Rattle's `core`/`std` libraries and takes several minutes. `dp prove`
writes `out/prove.json` (`definitely-proved.prove.v1`) with the verified target, dependency
scopes/properties, scanned app functions, assumptions, and trust boundaries. `dp add
use-arithmetic@0.0.6` installs the full multi-file `ports/use-arithmetic` Rattle library declared
in the registry metadata. Rattle-native libraries live under `rattle-libs/` (schema
`definitely-proved.rattle-library.v1`); packages may also use original `.rs` roots (Rattle Rust
dialect, no contracts in `.rs`) or `.rt` dialect-Rust files with contracts. `dp add rattle-budget@0.1.0` resolves the five-package
graph `rattle-budget -> rattle-allocation -> rattle-money -> rounded-div/checked_ops`; `rattle-ledger@0.1.0` is a standalone double-entry ledger core whose five bounded transitions prove the trial balance invariant `Cash + Expense = Payable + Revenue`. `dp add`
with `--symbol` or `--ensures` remains a compatibility alias for `dp contract add`.

### Use Rattle packages directly

Kani contracts (`hex`, `ipnet`) are checked directly against their pinned upstream source and need
no import. Rattle contracts are plain crates (`src/lib.rt`, `specs/`, `proofs/`) plus Bazel targets;
use the standalone export to bring those packages into a Rattle checkout when you need the raw
Bazel packages rather than a `dp` project.

```sh
# from this repository root
bash scripts/export-standalone.sh /tmp/dp-export

RATTLE=/path/to/rattle-repo/rattle
cp -r /tmp/dp-export/contracts/clamp            "$RATTLE/contracts/clamp"
cp -r /tmp/dp-export/contracts/resume           "$RATTLE/contracts/resume"
cp -r /tmp/dp-export/contracts/integer-sqrt     "$RATTLE/contracts/integer-sqrt"
cp -r /tmp/dp-export/contracts/checked-int-cast "$RATTLE/contracts/checked-int-cast"
cp -r /tmp/dp-export/contracts/partial-min-max  "$RATTLE/contracts/partial-min-max"
cp -r /tmp/dp-export/contracts/checked-ops      "$RATTLE/contracts/checked-ops"
cp -r /tmp/dp-export/contracts/use-arithmetic   "$RATTLE/contracts/use-arithmetic"
cp -r /tmp/dp-export/contracts/rounded-div      "$RATTLE/contracts/rounded-div"
cp -r /tmp/dp-export/dp-demo                 "$RATTLE/dp-demo"
cp -r /tmp/dp-export/ports/use-arithmetic    "$RATTLE/ports/use-arithmetic"
cp -r /tmp/dp-export/rest-demo               "$RATTLE/rest-demo"
```

The export copies generated Rattle packages only; `run.sh` inside a checkout just builds and runs them
with Bazel. Generation and verification happen in the repository through `dp`.

Depend on a contract crate in a `BUILD.bazel`:

```starlark
load("//bazel:rules.bzl", "rattle_binary")

rattle_binary(
    name = "my_app",
    deps = [
        "//contracts/clamp:clamp",
        "//contracts/resume:experience",
        "//contracts/integer-sqrt:isqrt",
        "//library/std",
    ],
)
```

Call the function from plain Rattle. The callee's `requires` becomes a proof obligation for the
caller; guard inputs or pass constants the prover can check:

```rattle
#[total]
fn clamped_middle() -> u32
    ensures { result ≡ 5 }
{
    clamp::clamp(1, 5, 10)
}

#[total]
fn sample_days() -> u32
    ensures { result ≡ 1826 }
{
    experience::experience(2, 913)
}

#[unconfined]
fn main() {
    println!("{} {}", clamped_middle(), sample_days());
    println!("{}", isqrt::integer_sqrt(15)); // 3
}
```

Add `proofs/Lib.antt` with `pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic` if the
caller leaves arithmetic goals to the stock tactic. From a dialect file (`#![dialect(Rust)]`) calls with
`requires` are still checked; guard them and keep the same `proofs/Lib.antt` line (see `rest-demo/server`).

Run the packaged examples inside the checkout:

```sh
cd "$RATTLE"
bash contracts/clamp/run.sh    # clamp: 16
bash contracts/resume/run.sh   # Agent-days: 1826
bash rest-demo/run.sh          # HTTP controller on 127.0.0.1:8097
```

What is guaranteed for each package is in its `README.md` and `contract.json`; what is not is in
`trust_boundaries` and `assumptions` of `out/rattle.json`.

## 2. Add a new contract

### One-command path (restricted AST subset)

For a public function whose body fits the restricted AST subset (optional generics, parameters,
`if / else if / else`, comparisons, literals), the onboarding command does the pin, metadata check,
extraction, source parse and package scaffold in one step:

```sh
dp contract add midpoint@0.1.5 \
  --symbol naive_midpoint \
  --requires "0 < a" \
  --ensures "..." \
  --instantiation T=u32 \
  [--specs path/to/Lib.antt] \
  [--meaning "one sentence"] \
  [--archive local.crate]   # offline mode; otherwise crates.io is queried
```

What it does:

- fetches crate metadata from crates.io (or reads a local `.crate` archive with `--archive`) and
  verifies the `.crate` SHA-256 against crates.io's checksum;
- copies the archive and extracted upstream files into `contracts/<crate>/upstream/`;
- reads `Cargo.toml` for name/version/license/repository and records SHA-256 of `Cargo.toml` and the
  source file;
- finds `pub [const] fn <symbol>` in `src/**/*.rs`, parses it with the restricted AST parser in
  `tools/dp/src/ast.rs`; **unsupported shapes fail explicitly** (e.g. `impl` methods, loops, slices,
  macros, `if let`, early `return`, multiple `let` bindings are rejected);
- writes `contract.json` (pin, scope, contract, adaptation rules with `adapter: "ast"`), `src/lib.rt`,
  `proofs/Lib.antt`, `BUILD.bazel`, `README.md`, and copies `--specs` to `specs/Lib.antt` when given;
- runs generation immediately, producing `out/<crate>.rt` and `out/<crate>.proofslop.json` with the
  bounded enumeration and AST-derived mutant suite.

Human input stays human: the command requires `--ensures` (and optionally `--requires`) because the
property is a decision, not something inferred from code. The generic AST adapter supports unsigned
integer widths (`u8`, `u16`, `u32`, `u64`), `bool`, `Option<T>` and `Result<T,E>` types, arithmetic,
comparisons, boolean logic, `if`, `match` on Option/Result, `Some`/`None`, and `is_multiple_of`
normalization. For any AST package, `dp generate` parses `contract.requires`/`contract.ensures` and
`specs/Lib.antt`, enumerates a small finite domain including literal boundaries, and generates
typed mutants from the AST (`tools/dp/src/ast_audit.rs`); `dp check <package>` builds every mutant as
a separate Rattle variant. The older specialized adapters (`clamp`, `integer-sqrt`,
`checked-int-cast`, `checked-ops`, `rounded-div`) keep their dedicated bounded models and mutant sets.

Then verify it:

```sh
dp generate contracts/<crate>
dp validate contracts/<crate>
dp verify --package contracts/<crate> --rattle-dir "$RATTLE"
dp check <crate> --rattle-dir "$RATTLE"
# verify writes out/verify.json; check writes out/rattle.json with bounded and Rattle mutation results
```

### Manual path (loops, invariants, normalization)

If the function needs more than the restricted subset, follow the existing packages:

- `contracts/clamp/` — AST parsing, generic specialization, specs (`specs/Lib.antt`), app + negative test.
- `contracts/integer-sqrt/` — loop function: adapted `src/lib.rt`, `proofs/Invariants.antt` with
  `loop-<var>` and `loop-<var>-measure`, checked by `dp check integer-sqrt` for original + 8 mutants.
- `contracts/checked-int-cast/` — `Option`-returning function: `specs/Lib.antt` defines
  `as_u8 : ℕ → Option ℕ`; `dp check checked-int-cast` checks 6 mutants.
- `contracts/checked-ops/` — `Option<u32>` inputs/returns, nested `match`, overflow/zero guards; five
  helpers (`add`, `sub`, `mul`, `div`, `rem`, declared via `functions` in `contract.json`), app
  consumer; `dp check checked-ops` checks 30 mutants.
- `contracts/use-arithmetic/` — extended AST (`u64`, `bool`, `Option<bool>`, `%`, comparisons,
  `Some`/`None`, `is_multiple_of` normalization); `dp check use-arithmetic` and differential oracle.
- `contracts/rounded-div/` — `rounded_div_u32` 0.1.4 with divisor-range precondition, known failure
  witness, 6 mutants and app consumer; `dp check rounded-div`. `contracts/rounded-div/repro/`
  reproduces the upstream shift-truncation bug natively for all six unsigned integer types;
  `contracts/rounded-div-0.1.5/` covers the merged upstream formula `remainder > (divisor - 1) / 2`
  over the full range `0 < divisor`; `spikes/rounded-div-fix/` proves it for all six unsigned
  integer types.
- `contracts/ipnet-{2.9.0,2.10.1,2.11.0,2.12.0,2.12.1,2.12.2,2.12.3}/` — direct Kani harnesses for
  `Ipv4Net::contains` on pinned `ipnet` releases; `dp verify --package contracts/ipnet-<version> --backend kani`.
  IPv6 is out of scope.
- `contracts/hex-0.4.3/` — direct Kani harness for the lowercase `encode_to_slice` + `decode_to_slice`
  round-trip on 4-byte inputs; `dp verify --package contracts/hex-0.4.3 --backend kani`.
- `ports/use-arithmetic/` — full port of the whole crate public API (generic checked/saturating/
  wrapping wrappers across all 12 primitive integer types, divisibility/parity, gcd/lcm with loop
  invariant, signed floor division) plus a compiled consumer app; `dp check use-arithmetic-port`.
- `contracts/partial-min-max/` — a live `dp contract add` example from crates.io (generic `min<T: PartialOrd>`
  specialized to `u32`, specs + auto proof, generic AST bounded enumeration and 14 Rattle-checked
  mutants via `dp check partial-min-max`).
- `contracts/resume/` and `dp-demo/` — generated from the two-argument `+`/`*` shape.

Note: Rattle `.rs` files are in the Rust dialect but cannot carry contracts; a `.rt` file with
`#![dialect(Rust)]` can carry `requires`/`ensures` and was verified on a simple `min` function.
The adapters here still render plain Rattle as the default reproducible path, and manual
normalizations are documented in `contract.json` and checked for drift by `dp verify-adaptation`.


Checklist:

1. Pin `.crate`, `Cargo.toml`, source SHA-256 and license in `contract.json`; record `scope` as one
   function/instantiation unless the whole crate is covered.
2. Document every normalization or dropped statement in `contract.json.adaptation.rules`; do not hide
   trusted transformations.
3. Put specifications in `specs/Lib.antt`; proofs in `proofs/Lib.antt` (default tactic) and loop
   invariants/measures in `proofs/Invariants.antt`. Do not add axioms or narrow the domain to make a
   proof pass.
4. Add a consumer with positive and negative postconditions (see `app/` in `clamp`, `resume`, `dp-demo`).
5. Generate separate `.rt` mutants under the same contract and classify results
   (`accepted` / `proof_failure` / `build_or_tool_error` / `tool_error`) as implemented in
   `tools/dp/src/checks.rs`.
6. Write `out/rattle.json` with separate `native_tests`, `bounded_enumeration`, `rattle_check`,
   `mutation_results`, `compiler`, `trust_boundaries`, `assumptions`.
7. Add the package to `tools/dp` (generation/check dispatch), `scripts/export-standalone.sh`, and the
   public export list if it is publishable.

### Contributing contracts

External contributors follow [CONTRIBUTING.md](../CONTRIBUTING.md). Before opening a PR, run
`dp check-contribution <package> --json` from the repository root; CI reruns it with
`--diff-base <pull-request-base>` and with `--replay-rattle` or `--replay-kani` for changed
packages. The gate checks layout, pins, license, generated files, current evidence, and registry
uniqueness; the diff check rejects removed properties/harnesses or proof files, changed
`requires`/`ensures`, removed `#[total]` attributes, newly added `proved = False`/`unproved`/
`axioms`/`axiom` declarations, and Kani `kani::assume` or removed assertions, while reporting
other semantic changes as review warnings. It still cannot judge whether the contract states the
intended behavior, so every contract needs human semantic review. Automated jobs run on
`pull_request` with read-only permissions, no secrets, and no write token.

### Version updates and staleness

`contract.json.source_sha256` is the pin. `dp generate` compares it with the current source before
writing anything: on a mismatch it marks existing `out/*.proofslop.json` as `"stale": true`, prints a
reason and exits with code 1. To move a package to a new version, repeat the onboarding/pin steps,
update the contract and adaptation notes, regenerate and re-run the Rattle checks; never reuse old
proofs silently.

## Static index

The repository root carries `index.json`, generated by `dp index` from every
`contracts/*/contract.json` and its `out/rattle.json`. `dp index --check`
(also part of `cargo test --workspace`) fails if it is stale. `dp verify-adaptation <package>|--all`
mechanically regenerates AST/template adapters and writes `out/adaptation.json`; `dp differential
<package>|--all` compares pinned upstream Rust execution against adapted AST semantics on the
bounded domain (`out/differential.json`). See [contract-schema.md](contract-schema.md) for the
package format.

## 3. Read the evidence and trust boundaries

Every `out/rattle.json` keeps methods separate; do not collapse them into one green badge:

| Field | Meaning | Limits |
|---|---|---|
| `native_tests` | auxiliary `cargo test` on the unmodified upstream crate; dependency-bearing packages use `dp native-tests <package>` with a pinned `Cargo.lock` | auxiliary empirical evidence, not part of the proof; not mutants |
| `out/adaptation.json` | syntactic regeneration of AST/template adapters by `dp verify-adaptation` | does not prove semantic equivalence of manual normalizations |
| `out/differential.json` | bounded Rust-upstream vs adapted-AST comparison by `dp differential` | finite-domain empirical oracle, not a proof |
| `bounded_enumeration` | finite-domain enumeration + body mutants computed by `dp` | only the listed domain; concrete witnesses come from here |
| `rattle_check` / `build` | Bazel + `build/rattle` theorem and verdict | source-port, trusted frontend, MIR proofs, x86/Linux model |
| `mutation_results` | per-mutant JS witness and Rattle classification | fixed list of body mutants |
| `compiler` | Rattle commit, binary SHA-256, bootstrap mode, Bazel/rustc/cargo versions | `build/rattle` itself links AnTT and is unverified |
| `trust_boundaries` / `assumptions` | what was trusted, not proved, or assumed | read before citing a result |

Statuses: `accepted / theorem_verified` means Rattle proved the verdict; `rejected / proof_failure`
means a proof obligation did not follow (a logical failure under the contract);
`rejected / build_or_tool_error` means syntax/type/build trouble; `error / tool_error` means the tool
itself failed. A weak contract can still be proved — ProofSlop and the three-contract demo exist to
show that the statement, not the proof, is the human responsibility.
