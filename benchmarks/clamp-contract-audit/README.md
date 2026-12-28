# Clamp contract weakening audit

Five contract versions (A-E) for the same `clamp` implementation, one predefined mutation suite
(five semantic mutants + one behavior-preserving equivalent control), and two independent checks:
direct SMT comparison with Z3 and native-replayed counterexample witnesses.

- `plan.json` — `definitely-proved.strength-plan.v1` mutation plan.
- `variants/<A_exact|B_bounds|C_lower_bound|D_terminates|E_upper_bound>/` — package sources,
  contracts, and copies of `plan.json` as `strength.json`.
- `results/<variant>.json` — `dp strength` reports (`definitely-proved.strength.v3`).
- `smt_results.json` — direct Z3 comparison (`definitely-proved.contract-smt.v1`). Run
  `python smt_compare.py` with `z3-solver` installed.
- `witness_replay.json` — native Python replay of concrete counterexample witnesses
  (`definitely-proved.witness-replay.v1`). Run `python verify_witnesses.py`.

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
```

All five baselines are `accepted`. A catches 5/5 semantic mutants, B 2/5, C 1/5, D 0/5, E 1/5;
each has one surviving equivalent control. `C` and `E` have the same mutation score (1/5) but catch
disjoint mutants and are `INCOMPARABLE` in SMT comparison.

The suite is a fixed five-mutant sample, not an exhaustive mutation score. `dp diff` is mutation
evidence; the SMT comparison applies to this simple contract and reports `UNKNOWN` on timeout.
