# Definitely Proved

**Like DefinitelyTyped, but for machine-checked proofs. External contracts for Rust libraries, verified with Rattle.**

The library source is left untouched: the contract, the adaptation and the proof live separately and
are re-checked whenever the upstream source changes.

Start with [docs/guide.md](docs/guide.md): how to use a contract, add a new one, and read the evidence.
License: Apache-2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)).

## Layout

| Path | Contents |
|---|---|
| `lib/` | shared engine: `core.js` (parse/compile/AST/audit), `dp.js` (CLI, staleness), `contract.js` (pin + log classifier), `rattle.js` (Bazel/compiler helpers) |
| `resume-demo/` | browser demo: `page.html` + `demo.js` → `resume.html`, `examples/resume.rs`, `out/` |
| `dp-demo/` | local Cargo crate `agent_days`, Rattle targets `bridge`/`app`, `run.sh`, `out/rattle.json` |
| `contracts/clamp/` | third-party crate `clamp` 0.1.0: `contract.json`, vendored upstream, AST adaptation, `specs/`, `proofs/`, `app/`, `out/` |
| `contracts/resume/` | the résumé multiplication formula: contract, consumer, `out/rattle.json`, `out/ui.json` |
| `contracts/integer-sqrt/` | third-party crate `integer-sqrt` 0.1.5: loop contract `result² ≤ value < (result+1)²` for `u32`, loop invariant, 8 mutants |
| `rest-demo/` | REST controller on Rattle: verified business logic (`api/`) + dialect HTTP server (`server/`), `out/e2e.json` |
| `scripts/` | `add-contract.js`, `verify-package.js`, `rattle-proofslop.js`, `resume-rattle-check.js`, `dp-demo-rattle-check.js`, `integer-sqrt-check.js`, `rest-demo-check.js`, `check-resume-ui.js`, `test-all.js`, `export-standalone.sh`, `rattle-bootstrap.sh` |
| `docs/guide.md` | user guide: consuming contracts, adding a contract, reading evidence and trust boundaries |

## Local checks (no Rattle needed)

Requirements: Node 20+, Bash (Git Bash on Windows), Cargo (native tests for `agent_days`).

```sh
npm test
```

`scripts/test-all.js` runs every generator, the JS test suites (`resume-demo`, `dp-demo`, `clamp`,
`resume`), rebuilds `resume.html`, runs `cargo test --offline` for `agent_days`, and verifies standalone
export of all three packages via `scripts/export-standalone.sh`.

UI check (real Chromium, desktop/mobile/print):

```sh
npm ci
npx playwright install chromium
npm run test:ui
```

Playwright is pinned in `package.json` / `package-lock.json` (1.65.2). The script writes
`contracts/resume/out/ui.json`, screenshots and `ui-print.pdf`.

One-command onboarding for the restricted AST subset (pin, checksum, scaffold, Rattle check):

```sh
npm run dp:add -- crate@version --symbol fn --ensures "..." [--requires "..."] [--instantiation T=u32]
npm run dp:verify -- --package contracts/<name> --rattle-dir /path/to/rattle-repo/rattle
```

See [docs/guide.md](docs/guide.md) for the package format, manual loop-proof path, and evidence fields.

## Checks with Rattle (Linux x86-64; WSL2 works)

Requirements: checkout of `anthropics/rattle` at `3237c1496bb7566637d2bacf51c67d8c984d4e56`,
full stages 0–5 bootstrap (`scripts/rattle-bootstrap.sh /path/to/rattle-repo`; produces `build/rattle`,
stages 4 and 5 must match byte for byte), Bazel 9.3.1 (via bazelisk), Rust nightly-2026-08-15 with
target `x86_64-unknown-linux-musl`, Node 20+. Set `RUSTUP_TOOLCHAIN=nightly-2026-08-15` for the embedded
`cargo test` calls unless that nightly is the default.

From the repository root:

```sh
node scripts/rattle-proofslop.js --rattle-dir /path/to/rattle-repo/rattle      # contracts/clamp/out/rattle.json
node scripts/resume-rattle-check.js --rattle-dir /path/to/rattle-repo/rattle   # contracts/resume/out/rattle.json
node scripts/dp-demo-rattle-check.js --rattle-dir /path/to/rattle-repo/rattle  # dp-demo/out/rattle.json
node scripts/integer-sqrt-check.js --rattle-dir /path/to/rattle-repo/rattle    # contracts/integer-sqrt/out/rattle.json
node scripts/rest-demo-check.js --rattle-dir /path/to/rattle-repo/rattle       # rest-demo/out/e2e.json
```

Each script writes separate `.rt` variants (original + 6 body mutants under the same contract) to
`out/variants/` and into the Rattle checkout, builds them with Bazel, classifies every result
(`accepted` / `proof_failure` / `build_or_tool_error` / `tool_error`), runs native Cargo tests where
applicable, and records independent fields: `native_tests`, `bounded_enumeration`, `rattle_check`,
`mutation_results`, plus `compiler`, `trust_boundaries`, `assumptions`.

The committed reports were produced by the final compiler after the full bootstrap:

- `build/rattle`: 111 869 920 bytes, SHA-256 `f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0`
- stages 4 and 5 matched byte for byte (`diff --recursive --brief` is empty)

Standalone copies for `bazel` / `run.sh` inside a Rattle checkout:

```sh
bash scripts/export-standalone.sh /tmp/dp-export
cp -r /tmp/dp-export/dp-demo            /path/to/rattle-repo/rattle/dp-demo
cp -r /tmp/dp-export/contracts/clamp    /path/to/rattle-repo/rattle/contracts/clamp
cp -r /tmp/dp-export/contracts/resume   /path/to/rattle-repo/rattle/contracts/resume
cp -r /tmp/dp-export/contracts/integer-sqrt /path/to/rattle-repo/rattle/contracts/integer-sqrt
cp -r /tmp/dp-export/rest-demo          /path/to/rattle-repo/rattle/rest-demo
cd /path/to/rattle-repo/rattle
bash dp-demo/run.sh                 # Agent-days: 1826
bash contracts/clamp/run.sh         # clamp: 16
bash contracts/resume/run.sh        # Agent-days: 1826
bash rest-demo/run.sh               # HTTP server on 127.0.0.1:8097
```

## Methods and boundaries

| Method | What it establishes | Boundaries |
|---|---|---|
| `cargo test --offline` | native tests of the unmodified Rust crate | upstream only, not mutants |
| `bounded-js` | finite-domain enumeration and 6 body mutants | finite domain: 50 triples (`clamp`), 5000 pairs (`resume`), 1e6 pairs (`dp-demo`) |
| Rattle (`build/rattle`) | contract proofs about MIR (including loop invariants) and rejection of mutants | source port, trusted frontend, x86/Linux model; `build/rattle` statically links AnTT |
| Rattle mutants | universal rejection of each mutant (`proof_failure`) | concrete difference witnesses come from `bounded-js` |

One function of `clamp` is verified at `T = u32` (other instantiations and the `PartialOrd`
bound are not covered); `integer-sqrt` verifies `integer_sqrt` for `u32` (signed and other widths are not covered). Contracts for `resume` and `dp-demo` hold only on their stated domains.
Proofs are discharged by the stock `auto` tactic; no hand-written AnTT lemmas are used. Bootstrap
mode and compiler hashes are recorded under `compiler` in every `out/rattle.json`.
