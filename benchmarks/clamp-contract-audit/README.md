# Clamp contract weakening audit

Five contract versions (A-E) for the same `clamp` implementation, one predefined mutation suite
(five semantic mutants + one behavior-preserving equivalent control), and two independent checks:
direct SMT comparison with Z3 and independent Python replay of counterexample witnesses. A
follow-up sixth contract (`F_almost_exact`) shows a weakening that mutation-only `dp diff` misses
until an SMT-derived regression mutant is added.

- `plan.json` — `definitely-proved.strength-plan.v1` mutation plan.
- `variants/<A_exact|B_bounds|C_lower_bound|D_terminates|E_upper_bound>/` — package sources,
  contracts, and copies of `plan.json` as `strength.json`.
- `variants/F_almost_exact/` — sixth contract used by the follow-up; package, sources, contract,
  and the original five-mutant `strength.json`.
- `results/<variant>.json` — `dp strength` reports (`definitely-proved.strength.v3`).
- `smt_results.json` — direct Z3 comparison (`definitely-proved.contract-smt.v1`), 15 pairs across
  A-F. Run `python smt_compare.py` with `z3-solver` installed.
- `witness_replay.json` — independent hand-written Python replay of concrete counterexample
  witnesses (`definitely-proved.witness-replay.v1`). Run `python verify_witnesses.py`. No Rattle,
  tactic, verifier, or compiled Rattle code is involved.
- `check_diff_smt_agreement.py` / `diff_smt_agreement.json` — runs `dp diff` on the reports and
  compares mutation classifications with the SMT results for A-E; **10/10** ordered pairs agree.
  Pass `--dp /path/to/dp` to reproduce.
- `followup/` — sixth contract experiment; `F_almost_exact` has contract
  `ensures { (value ≢ 42) → result ≡ specs.clamp low value high }`:
  - `followup/F_almost_exact.json` — report on the original five-mutant plan (baseline accepted,
    5/5 semantic mutants caught, control survived);
  - `followup/strength-regression.json` — plan extended with `value_42_returns_low`, derived from
    the Z3 model for A -> F (`value=42`);
  - `followup/results-regression/{A_exact,F_almost_exact}.json` — reports under the extended plan
    (A catches 6/6; F catches 5/6, `value_42_returns_low` survives);
  - `followup/witness_replay.json` — independent Python replay of all 16/16 witnesses in the
    follow-up and regression reports.

## Run

From the repository root, with a pinned Rattle checkout and Bazel 9.3.1:

```sh
for v in A_exact B_bounds C_lower_bound D_terminates E_upper_bound; do
  dp strength "benchmarks/clamp-contract-audit/variants/$v" \
    --rattle-dir "$RATTLE" \
    --out "benchmarks/clamp-contract-audit/results/$v.json"
done
dp diff benchmarks/clamp-contract-audit/results/A_exact.json \
        benchmarks/clamp-contract-audit/results/B_bounds.json
dp diff benchmarks/clamp-contract-audit/results/C_lower_bound.json \
        benchmarks/clamp-contract-audit/results/E_upper_bound.json

dp strength benchmarks/clamp-contract-audit/variants/F_almost_exact \
  --rattle-dir "$RATTLE" \
  --out benchmarks/clamp-contract-audit/followup/F_almost_exact.json
dp strength benchmarks/clamp-contract-audit/variants/A_exact \
  --plan benchmarks/clamp-contract-audit/followup/strength-regression.json \
  --rattle-dir "$RATTLE" \
  --out benchmarks/clamp-contract-audit/followup/results-regression/A_exact.json
dp strength benchmarks/clamp-contract-audit/variants/F_almost_exact \
  --plan benchmarks/clamp-contract-audit/followup/strength-regression.json \
  --rattle-dir "$RATTLE" \
  --out benchmarks/clamp-contract-audit/followup/results-regression/F_almost_exact.json
```

All six baselines are `accepted`. A catches 5/5 semantic mutants, B 2/5, C 1/5, D 0/5, E 1/5,
F 5/5; each has one surviving equivalent control. `C` and `E` have the same mutation score (1/5)
but catch disjoint mutants and are `INCOMPARABLE` in SMT comparison.

`dp diff` emits schema `definitely-proved.diff.v2` and separates `mutation_classification` from
`contract_classification` (always `NOT_EVALUATED`; mutation evidence alone is not an SMT proof).
Infrastructure outcomes (`compile_error`, `timeout`, `tool_error`) never count as `survived` and
make the comparison `INCOMPARABLE`; witness-strength downgrades fail as `EVIDENCE_DOWNGRADED`;
plans are fingerprinted from `kind`/`function`/`file`/`find`/`replace`; `--strict` also fails on
any plan change, including a dropped mutation.

On A -> F with the original five-mutant plan, `dp diff` reports `MUTATIONS UNCHANGED` (exit 0)
while Z3 reports `WEAKENED` with model `low=0, value=42, high=42, result=0`. After adding the
SMT-derived `value_42_returns_low` mutant, `dp diff` on the regression reports reports
`MUTATIONS WEAKENED` (exit 1) with witness `low=0, value=42, high=1`. Automatic source-level
construction of a mutation from arbitrary SMT models is not implemented here; this one mutation
was derived by hand from the model.

The suite is a fixed five-mutant sample, not an exhaustive mutation score. The 10/10 agreement
between mutation diff and SMT covers five small contracts and five selected mutations, not a
general equivalence of the methods. The SMT comparison applies to this simple contract and
reports `UNKNOWN` on timeout.
