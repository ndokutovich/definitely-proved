# clamp · external contract for a third-party crate

Crate: [`clamp` 0.1.0](https://crates.io/crates/clamp) from crates.io (author Ty Overby, 204k+ downloads).
License: **MIT/Apache-2.0** (declared in `Cargo.toml` and crates.io metadata; the published `.crate`
archive ships no license files).

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `b0113a8ae379a061c89a71d57a809439f5ce550b6a76063ab5ba2b1cb180971f` |
| `Cargo.toml` SHA-256 | `262c511f13df587e322027672bd196dc0171e3b77b960d2f3cb66d7abc383c95` |
| `src/lib.rs` SHA-256 | `cf7ebc3ad80a092d3147fe9304b74ae2863d491d458a849c7449d9a3cfba4e48` |
| Path | `upstream/clamp-0.1.0/src/lib.rs` (extracted from `upstream/clamp-0.1.0.crate`) |
| Symbol | `clamp` |
| Scope | **one function**: `clamp<T: PartialOrd>` at `T = u32`; not the whole crate |

All pinning and adaptation details live in [`contract.json`](contract.json).
`dp validate` verifies the archive, source and `Cargo.toml` fields; it fails on any mismatch.

## Contract and adaptation

```json
"requires": "low ≤ high",
"ensures": "result ≡ specs.clamp low value high"
```

`specs.clamp` is defined in [`specs/Lib.antt`](specs/Lib.antt): `value` clamped to `[low, high]`.
The adaptation is a source port: `T` is specialized to `u32`, `debug_assert!(low < high, ...)` is
dropped as a debug-only precondition (release behavior for `low == high` matches the specification,
so `requires` allows `low ≤ high`), and the `if / else if / else` body is copied verbatim.
Parsing is done by the restricted AST parser in `tools/dp/src/ast.rs`: function, generics,
parameters, `if/else if/else` and comparisons; unsupported syntax is rejected explicitly.

## Checks

```sh
dp generate contracts/clamp   # -> out/clamp.rt, out/clamp.proofslop.json; copied to src/lib.rt
dp validate contracts/clamp   # pin, source and manifest checks
dp check clamp --rattle-dir /path/to/rattle
bash contracts/clamp/run.sh                              # bazel build/run //contracts/clamp/app:clamp_app in a Rattle checkout
```

Rattle result (Ubuntu 24.04 WSL, checkout `anthropics/rattle` `3237c149…`, `build/rattle`
SHA-256 `f33002fb…` — full stages 0–5 bootstrap, `stage4 == stage5`):

- `bazel build //contracts/clamp:clamp` — theorem proved (`returns` goal; `#[total]`, no overflows).
- `bazel build //contracts/clamp/app:clamp_app` — `sample()` proves `result ≡ 16` via three
  `clamp::clamp` calls; running prints `clamp: 16`.
- Negative test: temporary copy with `ensures { result ≡ 17 }` is rejected by the prover
  (`known.clamp.result = 5`, `clamp-2 = 1`, `clamp-3 = 10`, goal `≡ 17` does not follow).

## Staleness

`dp generate` compares the source SHA-256 with `contract.json.source_sha256`. If the source changes,
no new result is written: the previous `out/*.proofslop.json` is marked `"stale": true` with a reason
and the command exits with code 1. Test `a changed source marks previous results stale` covers this.

## ProofSlop report

`out/clamp.proofslop.json` — bounded enumeration computed by `dp` (50 triples `0 ≤ low ≤ high ≤ 3`, `0 ≤ value ≤ 4`):
6 body mutants (`0`, `low`, `value`, `high`, `min(value, high)`, `max(value, low)`), all killed.
Fields `backend: bounded-enumeration`, `rattle: unchecked` refer to this finite-domain enumeration; Rattle verification is
recorded separately in `out/rattle.json`.

## M3: ProofSlop with real Rattle

```sh
dp check clamp --rattle-dir /path/to/rattle
```

The command writes each variant as a separate `.rt` crate (`out/variants/*.rt`, original + 6 body
mutants) under the same contract, builds them in the checkout as
`//proofslop/clamp/<id>:clamp_<id>`, classifies every Bazel result
(`accepted` / `rejected:proof_failure` / `rejected:build_or_tool_error` / `tool_error`), runs
`cargo test --offline` on the unmodified upstream copy, and merges everything into `out/rattle.json`
with separate `native_tests`, `bounded_enumeration`, `rattle_check`, `mutation_results`,
`compiler`, `trust_boundaries`, `assumptions`.

Result: original — `accepted / theorem_verified`; all 6 mutants — `rejected / proof_failure`;
0 build/tool errors. Concrete difference witnesses come from the bounded finite-domain enumeration
(`witness.difference` and `witness.contract_violation`); Rattle rejection is universal under the contract.

## Semantic mutation plan

`strength.json` is the public `dp strength` plan for this package: three semantic mutants
(`low_branch_returns_high`, `high_branch_returns_low`, `inside_returns_low`) and one
behavior-preserving equivalent control (`equivalent_swap_low_comparison`).

```sh
dp strength contracts/clamp --rattle-dir /path/to/rattle
```

`out/strength.json` (schema `definitely-proved.strength.v3`) records all three semantic mutants as
`counterexample` with concrete verifier witnesses (for example `inside_returns_low`:
`low = 0`, `value = 1`, `high = 1`) and the equivalent control as `survived`.
