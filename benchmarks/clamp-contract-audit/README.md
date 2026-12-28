# Clamp contract weakening audit

Six contract versions (A-F) for the same `clamp` implementation, one predefined mutation suite
(five semantic mutants + one behavior-preserving equivalent control), and two independent checks:
direct SMT comparison with Z3 and independent Python replay of counterexample witnesses.

The experiment has two stages:

1. On A-E, the five-mutant suite matches SMT on **10/10** ordered pairs.
2. Adding `F_almost_exact` (exact except when `value == 42`) exposes four disagreements;
   mutation-only diff matches SMT on only **11/15** pairs. A sixth mutant derived from the Z3
   model (`value_42_returns_low`) raises that to **12/15**. A better SMT-selected mutant
   (`value_42_bypasses_clamping`) raises it to **15/15** — but that set was selected on these
   same six contracts and is not yet validated on independent contracts.

- `plan.json` — `definitely-proved.strength-plan.v1` mutation plan (five semantic + control).
- `variants/<A_exact|B_bounds|C_lower_bound|D_terminates|E_upper_bound>/` — package sources,
  contracts, and copies of `plan.json` as `strength.json`.
- `variants/F_almost_exact/` — sixth contract,
  `ensures { (value ≢ 42) → result ≡ specs.clamp low value high }`, with the original plan.
- `results/<variant>.json` — `dp strength` reports for A-E (`definitely-proved.strength.v3`,
  each mutant row carries `definition_sha256` derived from the plan).
- `smt_results.json` — direct Z3 comparison (`definitely-proved.contract-smt.v1`), 15 pairs across
  A-F. Run `python smt_compare.py` with `z3-solver` installed.
- `witness_replay.json` — independent hand-written Python replay of concrete counterexample
  witnesses in `results/` (`definitely-proved.witness-replay.v1`), **9/9** verified. No Rattle,
  tactic, verifier, or compiled Rattle code is involved.
- `check_diff_smt_agreement.py` — runs `dp diff --json` on saved reports and compares mutation
  classifications with SMT. Outputs:
  - `diff_smt_agreement.json` — A-E, **10/10**;
  - `followup/diff_smt_agreement-base.json` — A-F with the five-mutant plan, **11/15**;
  - `followup/diff_smt_agreement-regression.json` — A-F with
    `value_42_returns_low`, **12/15**;
  - `followup/diff_smt_agreement-selective.json` — A-F with
    `value_42_bypasses_clamping`, **15/15**.
- `followup/` — sixth-contract experiment:
  - `F_almost_exact.json` — `dp strength` report on the original five-mutant plan: baseline
    accepted, 5/5 caught, equivalent control survived;
  - `strength-regression.json` — plan extended with `value_42_returns_low` (return `low` when
    `value == 42`), derived from the Z3 A -> F model (`low=0, value=42, high=42, result=0`);
  - `results-regression/<A-F>.json` — reports under that plan;
  - `strength-selective.json` — original five + `value_42_bypasses_clamping` (`if value == 42 {
    value } else { original clamp }`), selected to distinguish F from B, C, and E;
  - `results-selective/<A-F>.json` — real Rattle reports under the selective plan;
  - `witness_replay.json` — independent replay of **20/20** witnesses in the F base report and
    all six regression reports;
  - `witness_replay-selective.json` — independent replay of **19/19** witnesses in the selective
    reports.

## Results

Original five-mutant plan (A-F): A catches 5/5 semantic mutants, B 2/5, C 1/5, D 0/5, E 1/5,
F 5/5; each has one surviving equivalent control. `C` and `E` have the same score (1/5) but
disjoint caught sets and are `INCOMPARABLE` in SMT.

All five A-F pairs under the original five-mutant plan; four disagree:

| Pair | Mutation diff | SMT |
|---|---|---|
| `A_exact -> F_almost_exact` | `UNCHANGED` | `WEAKENED` |
| `B_bounds -> F_almost_exact` | `STRENGTHENED` | `INCOMPARABLE` |
| `C_lower_bound -> F_almost_exact` | `STRENGTHENED` | `INCOMPARABLE` |
| `D_terminates -> F_almost_exact` | `STRENGTHENED` | `STRENGTHENED` (agrees) |
| `E_upper_bound -> F_almost_exact` | `STRENGTHENED` | `INCOMPARABLE` |

`B -> F` is the sharpest case: the mutation score rises from 2/5 to 5/5, so `dp diff` reports
`STRENGTHENED`, while SMT reports `INCOMPARABLE` because F permits any result when `value == 42`
(including out-of-bounds values forbidden by B) and forbids some wrong in-range values that B
allowed.

Measured selective plan results (real Rattle runs on all six variants, six semantic mutants +
control):

| Variant | Baseline | Semantic mutants caught | `value_42_bypasses_clamping` |
|---|---|---|---|
| `A_exact` | accepted | 6/6 | rejected |
| `B_bounds` | accepted | 3/6 | rejected |
| `C_lower_bound` | accepted | 2/6 | rejected |
| `D_terminates` | accepted | 0/6 | survived |
| `E_upper_bound` | accepted | 2/6 | rejected |
| `F_almost_exact` | accepted | 5/6 | survived |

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

A=benchmarks/clamp-contract-audit
dp strength "$A/variants/F_almost_exact" --rattle-dir "$RATTLE" \
  --out "$A/followup/F_almost_exact.json"
for v in A_exact B_bounds C_lower_bound D_terminates E_upper_bound F_almost_exact; do
  dp strength "$A/variants/$v" --plan "$A/followup/strength-regression.json" \
    --rattle-dir "$RATTLE" --out "$A/followup/results-regression/$v.json"
  dp strength "$A/variants/$v" --plan "$A/followup/strength-selective.json" \
    --rattle-dir "$RATTLE" --out "$A/followup/results-selective/$v.json"
done

# independent checks (from benchmarks/clamp-contract-audit with z3-solver installed)
python smt_compare.py
python verify_witnesses.py
python verify_witnesses.py --out followup/witness_replay.json \
  followup/F_almost_exact.json followup/results-regression
python verify_witnesses.py --out followup/witness_replay-selective.json \
  followup/results-selective
python check_diff_smt_agreement.py --dp /path/to/dp --out diff_smt_agreement.json
python check_diff_smt_agreement.py --dp /path/to/dp \
  --results-dir results --results-dir followup \
  --out followup/diff_smt_agreement-base.json
python check_diff_smt_agreement.py --dp /path/to/dp \
  --results-dir followup/results-regression \
  --out followup/diff_smt_agreement-regression.json
python check_diff_smt_agreement.py --dp /path/to/dp \
  --results-dir followup/results-selective \
  --out followup/diff_smt_agreement-selective.json
```

## `dp diff` semantics used here

`dp diff` emits schema `definitely-proved.diff.v2` and separates `mutation_classification` from
`contract_classification` (always `NOT_EVALUATED`; mutation evidence alone is not an SMT proof).
Infrastructure outcomes (`compile_error`, `timeout`, `tool_error`) never count as `survived` and
make the comparison `INCOMPARABLE`; witness-strength downgrades fail as `EVIDENCE_DOWNGRADED`;
`counterexample_confirmed` is stronger than `counterexample_candidate`, while
`proof_rejected` and `proof_inconclusive` are not ranked against each other. Plans are compared by
per-mutant `definition_sha256` computed by `dp strength` from the source plan
(`kind`/`function`/`file`/`find`/`replace`); if that fingerprint is missing, the comparison is
`INCOMPARABLE` and fails instead of assuming the mutation bodies are equal. `--strict` also fails
on any plan change, including a dropped mutation.

The improved selective set was chosen by looking at the SMT comparison on these same six
contracts. The 15/15 agreement is in-sample; the suite has not yet been validated on independent
functions or contracts. The 10/10 agreement on A-E is a small sanity check on one function, five
selected mutations, and simple contracts, not a general equivalence between mutation analysis and
SMT. The SMT comparison applies to this simple contract and reports `UNKNOWN` on timeout.
