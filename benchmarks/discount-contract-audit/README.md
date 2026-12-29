# Discount contract audit: determinacy, weakening, and the limits of intent

Date: 2026-12-29. Research experiment and public benchmark, accompanying the article
[We Formally Verified the Wrong Function](https://ndokutovich.github.io/definitely-proved/articles/discount-contract-audit/).
It tests three separate contract properties on the `discount` example from the external article:

1. **Strength** — which implementation mutations does a contract reject?
2. **Determinacy** — does the contract allow more than one result for the same input?
3. **Correctness relative to intent** — does the contract describe the intended behavior?

Only the first two are automated here. The variant `G_wrong_exact` is deliberately exact,
deterministic, and wrong relative to the intended "final price after discount" requirement.

## Fixed conditions

Domain fixed before running the experiment:

- `price: u32`, `percent: u32`, `result: u64`;
- `0 ≤ percent ≤ 100`; money is integer; intermediate calculations use `u64`;
- SMT uses mathematical integers with explicit `u32`/`u64` range constraints;
- F uses the integer rounding condition `|100·r - price·(100 - percent)| < 100`, no floats.

Implementations:

```rattle
// correct (rounding policy A)
let p = price as u64;
let d = percent as u64;
p - p * d / 100

// alternative (rounding policy B)
let p = price as u64;
let d = percent as u64;
p * (100 - d) / 100

// buggy (returns the discount amount instead of the final price)
let p = price as u64;
let d = percent as u64;
p * d / 100
```

Contracts:

| Variant | Guarantee |
|---|---|
| `A_exact` | `result ≡ price - floor(price * percent / 100)` |
| `B_alternative` | `result ≡ floor(price * (100 - percent) / 100)` |
| `C_bounds` | `0 ≤ result ≤ price` |
| `D_endpoints` | C + `percent=0 → result=price` + `percent=100 → result=0` |
| `E_monotonic` | D + non-increasing result as percent increases (cross-call) |
| `F_rounding` | E + `|100·r - price·(100-percent)| < 100` (cross-call) |
| `G_wrong_exact` | `result ≡ floor(price * percent / 100)` (exact, deterministic, wrong intent) |

## Files

- `generate_variants.py` — source of truth; writes all Rattle packages under `variants/` and
  `states.json`. Edit and rerun; do not hand-edit variants.
- `run_rattle_states.sh` — copies a variant into the pinned Rattle checkout and builds its Bazel
  target; logs in `results/rattle/<state>.log`.
- `plans/shared-plan.json` — common mutation plan (4 semantic + 1 equivalent control), mutating
  the substring `p * d / 100` shared by correct and buggy implementations.
- `run_dp_strength.sh` — runs `dp strength` on accepted-baseline variants with the shared plan;
  reports in `results/strength/<state>.json`.
- `results/diff/` — `dp diff` outputs (`.txt` and `.json`) for selected state pairs.
- `smt_audit.py` — discount SMT audit; output `smt_results.json` (schema
  `definitely-proved.discount-smt-audit.v1`).
- `smt_common.py` — function-agnostic solver/timeout/model/relation helpers used by both audits.
- `clamp_determinacy.py` — portability check on the six clamp contracts; output
  `clamp_determinacy.json`.
- `count_schedules.py` — exact DP counts of admissible function schedules: all seven contracts
  at price 101, and F across every price 0..1001 with check of
  `N(p) = 2^(100 - gcd(p, 100))` for p >= 100; output `count_schedules.json`.
- `make_assets.py` — regenerates the article SVG illustrations (cover, contract-space chart,
  price sweep chart) into `site/assets/`.
- `manifest.json` — toolchain versions, commands, and recorded runtimes.
- `results/rattle_summary.json` — per-state Rattle outcome, exit code, seconds, and notes.

## Toolchain

Pinned Rattle `3237c1496bb7566637d2bacf51c67d8c984d4e56` (binary SHA-256
`f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0`), Bazel 9.3.1, rustc 1.93.1
(01f6ddf75 2026-02-11), dp workspace 0.7.0, Z3 5.5.0. Exact runtimes are in `manifest.json` and
the result files.

## Rattle baseline checks

| State | Rattle | Note |
|---|---|---|
| `correct_A` | accepted | baseline proved |
| `correct_C` | accepted | weak bounds contract |
| `correct_D` | accepted | bounds + endpoints |
| `correct_F` | not accepted (tactic) | auto tactic failed on two rounding inequalities; explicit `grind_qf` also failed; SMT confirms the implementation satisfies F |
| `alternative_B` | accepted | policy B matches B |
| `alternative_F` | accepted | alternative policy satisfies F |
| `buggy_A` | not accepted | wrong implementation rejected by exact A |
| `buggy_C` | accepted | wrong implementation passes weak bounds C |
| `buggy_D` | not accepted | D endpoints reject wrong implementation at 0% |
| `buggy_G` | accepted | wrong implementation passes wrong exact G |
| `correct_B` | not accepted | policy A output differs from alternative policy B |
| `correct_G` | not accepted | correct implementation rejected by wrong exact G |

`correct_F.log` is the default auto-tactic failure. `correct_F_explicit-proof.log` records the
manual `grind_qf` attempt; it did not find a proof, so F is verified semantically in SMT and
only partially in Rattle. All failed Rattle states fail proof checking without a concrete
witness in the log; this is a proof-automation limitation, not evidence of a false property.

## SMT determinacy results

Exact enumeration for small test cases: each candidate result `y` in `0..price` was checked
satisfiable individually; for E/F a whole family `f[0..100]` at fixed price was constrained.
The script also verifies that no allowed result exists above `price` and that no result is
`UNKNOWN` (except when the solver timeout probe forces it).

At `price=101, percent=50`:

| Contract | Allowed results | Count | Determinacy |
|---|---|---:|---|
| `A_exact` | `{51}` | 1 | deterministic |
| `B_alternative` | `{50}` | 1 | deterministic |
| `C_bounds` | `{0..101}` | 102 | ambiguous |
| `D_endpoints` | `{0..101}` | 102 | ambiguous |
| `E_monotonic` | `{0..101}` | 102 | ambiguous |
| `F_rounding` | `{50, 51}` | 2 | ambiguous |
| `G_wrong_exact` | `{50}` | 1 | deterministic |

At `price=100, percent=20`: A `{80}`, B `{80}`, C/D/E `{0..100}` (101 values each), F `{80}`,
G `{20}`. This shows the wrong implementation G is distinguishable from both correct rounding
policies at `100, 20`.

At `price=99, percent=10`: A `{90}`, B `{89}`, C/D/E `{0..99}` (100 values each), F `{89, 90}`,
G `{9}`.

Concrete ambiguity witnesses:

- C/D/E: `low`-style witnesses from SMT, e.g. C `(price=1, percent=0)` allows 0 and 1;
  D `(price=2, percent=1)` allows 1 and 2; E `(101,50)` allows 0 and 101;
- F at `(101,50)` allows 50 and 51; `smt_results.json` stores two full family witnesses
  (`family_ambiguity_witnesses`) satisfying F with `f(50)=50` and `f(50)=51`;
- general ambiguity queries are recorded in `determinacy` with witness objects;
- a 1 ms solver timeout probe (`results/smt_timeout_probe.json`) records `UNKNOWN` for E/F
  determinacy and pair queries instead of treating them as false/true.

All seven contracts are satisfiable (`satisfiable: true`, backed by a dedicated general SMT
satisfiability query per contract, not by one selected input). For E/F, ambiguity is checked at
two sampled prices (101 and 100): E is ambiguous at both prices; F has an ambiguity witness at 101 and no ambiguity at 100 (`unsat`). On `UNKNOWN`/timeout `ambiguous` is `null`
(not `false`) and determinacy is `UNKNOWN`. If both sampled prices find no ambiguity for E/F,
the status is `NO_AMBIGUITY_FOUND_IN_SAMPLE`, not a global determinacy proof; only a pointwise
unsat proof is labeled `DETERMINISTIC`.

## Size of the admissible function space at price 101

`count_schedules.py` counts complete schedules `f[0..100]` per contract at price 101
(independent pointwise choices for C/D; non-increasing DP for E/F; one exact schedule for
A/B/G). Exact DP counts agree with the closed forms:

| Contract | Admissible functions | Approx. | Closed form |
|---|---:|---:|---|
| `C_bounds` | `738953...708352` | 7.390 × 10^202 | `102^101` |
| `D_endpoints` | `710259...298288` | 7.103 × 10^198 | `102^99` |
| `E_monotonic` | `896519...32000` | 8.965 × 10^58 | `C(200,99)` |
| `F_rounding` | `633825...602688` | 6.338 × 10^29 | `2^99` |
| `A_exact` | 1 | 1 | 1 |
| `B_alternative` | 1 | 1 | 1 |
| `G_wrong_exact` | 1 | 1 | 1 |

At a single call (`101, 50`), D and E both allow 102 outputs, so per-call determinacy cannot
tell them apart. Across all 101 discounts, monotonicity shrinks the schedule space from
`102^99` to `C(200,99)` — roughly `10^140` times. This is why determinacy needs the whole
family for cross-call properties, not just one input. Full exact integers and verification flags
(`formula_agrees: true`) are in `count_schedules.json` under `contracts_at_price_101`.

## Number of admissible F schedules

The allowed-result table above counts outputs at a single input (`(101,50)`: two values). The
whole function family `f[0..100]` satisfying F can have vastly more schedules.
`count_schedules.py` enumerates exact candidates per percent with integer inequalities and
counts non-increasing sequences by big-int DP. For all 902 integer prices `p` in `100..1001`,
the count matches the closed form:

```
N(p) = 2 ^ (100 - gcd(p, 100))        (p >= 100)
```

Selected counts (`count_schedules.json`):

| Price | Admissible F functions |
|---:|---|
| 99 | `2^99` |
| 100 | 1 |
| 101 | `2^99` (≈ 6.338 × 10^29) |
| 102 | `2^98` |
| 125 | `2^75` |
| 150 | `2^50` |
| 200 | 1 |
| 500 | 1 |
| 501 | `2^99` |
| 1000 | 1 |
| 1001 | `2^99` |

For round prices 100, 200, 500, 1000 every intermediate exact value is integral, so F is
deterministic (`N=1`). Adding 1 to any of them makes `gcd(p,100)=1` and yields `2^99`
admissible functions while the specification stays unchanged. This shows how the choice of test
prices can hide or reveal underspecification. Outside the checked `p >= 100` range (e.g. `p=1`)
the formula does not apply and the exact DP is authoritative.

## SMT contract comparisons (21 unordered pairs, 42 ordered directions)

List-order pairs (`old → new`):

| Pair | SMT |
|---|---|
| A → B | `INCOMPARABLE` (different rounding policies) |
| A → C | `WEAKENED` |
| A → D | `WEAKENED` |
| A → E | `WEAKENED` |
| A → F | `WEAKENED` |
| A → G | `INCOMPARABLE` (both exact, different meaning) |
| B → C | `WEAKENED` |
| B → D | `WEAKENED` |
| B → E | `WEAKENED` |
| B → F | `WEAKENED` |
| B → G | `INCOMPARABLE` |
| C → D | `STRENGTHENED` |
| C → E | `STRENGTHENED` |
| C → F | `STRENGTHENED` |
| C → G | `STRENGTHENED` |
| D → E | `STRENGTHENED` |
| D → F | `STRENGTHENED` |
| D → G | `INCOMPARABLE` |
| E → F | `STRENGTHENED` |
| E → G | `INCOMPARABLE` |
| F → G | `INCOMPARABLE` |

Named directions from the task:

- **A → B** — `INCOMPARABLE`: both are deterministic exact policies, but they choose different
  rounded values at `101,50` (51 vs 50);
- **A → C** — `WEAKENED`;
- **E → F** — `STRENGTHENED`;
- **F → A** — `STRENGTHENED` (restores determinacy: F allowed 50 and 51, A allows only 51);
- **A → G** — `INCOMPARABLE`: G is deterministic and provable, but not the intended final price.

Full models and paired-direction results are in `smt_results.json` (`pair_comparisons` and
`named_pair_comparisons`).

## SMT implementation checks

SMT checks each implementation against its contract using the fixed domain:

| State | SMT result |
|---|---|
| `correct_A` | satisfied |
| `buggy_A` | violated |
| `buggy_C` | satisfied |
| `buggy_D` | violated (e.g. price=1, percent=100 → result=1, expected 0) |
| `buggy_G` | satisfied |
| `correct_B` | violated |
| `correct_C` | satisfied |
| `correct_D` | satisfied |
| `correct_F` | satisfied (Rattle auto tactic did not prove it) |
| `alternative_B` | satisfied |
| `alternative_F` | satisfied |
| `correct_G` | violated |

These match Rattle's accept/reject outcomes except for the proof-automation failure on
`correct_F`. For E/F, `impl_satisfies` records every obligation (`endpoint/bounds`, `monotonic`,
`rounding`) with its own status; `accepted` is true only when every obligation is proved `unsat`.
An intermediate `unknown` is preserved and yields `accepted: false, reason: "unknown"` (see
`results/smt_timeout_probe.json`), never silently overwritten by the next check.

## Practical AI-development scenario

`plans/shared-plan.json` applies four semantic mutants and one equivalent control to the shared
`p * d / 100` substring of correct and buggy implementations. `dp strength` requires an accepted
baseline; it was run on the accepted states:

| State | Baseline | Semantic rejected | Survived | Control | `dp diff` relevance |
|---|---|---:|---:|---|---|
| `correct_A` | accepted | 4/4 (`proof_inconclusive`) | 0 | survived | reference |
| `correct_C` | accepted | 0/4 | 4 | survived | A → C `MUTATIONS WEAKENED` |
| `buggy_C` | accepted | 0/4 | 4 | survived | A → buggy_C `MUTATIONS WEAKENED` |
| `buggy_G` | accepted | 4/4 (`proof_inconclusive`) | 0 | survived | buggy_C → buggy_G `MUTATIONS STRENGTHENED` |

`buggy_A` has no `dp strength` report because its baseline does not prove under A; Rattle rejects
it directly. `dp diff` outputs (all `.txt`/`.json` in `results/diff/`):

- `correct_A → correct_C`: `MUTATIONS WEAKENED`, 4 lost, exit 1 (same code, weaker contract);
- `correct_A → buggy_C`: `MUTATIONS WEAKENED`, 4 lost, exit 1 (code and contract both changed;
  the tool detects the lost rejection but cannot attribute it to code vs contract);
- `buggy_C → buggy_G`: `MUTATIONS STRENGTHENED`, 4 gained, exit 0 — even though G is the wrong
  behavior relative to the business intent;
- `correct_C → buggy_C`: `MUTATIONS UNCHANGED`, exit 0 — same weak C accepts both
  implementations and the plan catches neither;
- `correct_A → buggy_G`: `MUTATIONS UNCHANGED`, exit 0 — same score 4/4 from two different
  states; strength alone does not establish correctness.

Evidence limitation: all four rejected mutants in `correct_A` and `buggy_G` are
`proof_inconclusive`, not concrete counterexamples. Rattle's tactic does not provide concrete
witness values for these arithmetic goals; classification still separates them from `survived`.

## Portability to clamp

`clamp_determinacy.py` reuses `smt_common.py` and the same ambiguity algorithm on the six clamp
contracts:

| Contract | Determinacy | Allowed at `(0,1,1)` | Allowed at `(0,42,42)` |
|---|---|---|---|
| `A_exact` | deterministic | `{1}` | `{42}` |
| `B_bounds` | ambiguous | 0..1 (2 values) | 0..42 (43 values) |
| `C_lower_bound` | ambiguous | 0..4294967295 (2^32) | 0..4294967295 (2^32) |
| `D_terminates` | ambiguous | 0..4294967295 (2^32) | 0..4294967295 (2^32) |
| `E_upper_bound` | ambiguous | 0..1 (2 values) | 0..42 (43 values) |
| `F_almost_exact` | ambiguous | `{1}` | 0..4294967295 (2^32) |

For counts above 1, min/max were found by optimization, then Z3 was asked whether any integer
in the interval violates the contract; all intervals were complete (`interval_complete_checked:
true`). The 15 clamp pair comparisons recomputed through `check_pair_relation` agree **15/15**
with the earlier `smt_results.json` from the clamp audit. This confirms the analyzer is not
tied to `discount`: only predicates, domain bounds, and result domains change.

## Limitations

- **G demonstrates the boundary of automation:** G is deterministic, has a proved
  implementation (`buggy_G`), and is wrong relative to intent. Determinacy and strength cannot
  detect that without an independent source of requirements.
- E and F include cross-call monotonicity, which is not expressible as a single-call Rattle
  `ensures` in this setup; Rattle checks only their pointwise parts, while SMT checks the family
  model. F's Rattle proof for the subtraction policy failed due to tactic limitations.
- `dp strength` cannot run when the baseline proof fails (`buggy_A`, `buggy_D`, `correct_B`,
  `correct_F`, `correct_G`); for those states Rattle and SMT were used.
- The shared mutation plan only mutates the common substring; it is a small fixed suite, not an
  exhaustive mutation score.
- `dp diff` compares saved evidence; when both implementation and contract change it reports the
  combined result, not the cause. `correct_A → buggy_G` shows scores can coincide while meaning
  differs.
- The SMT family model for E/F fixes one price and enumerates percent `0..100`; it is exact for
  these finite inputs and checked formulas, not a general quantifier-elimination procedure for
  arbitrary contracts.
- Determinacy checking reports allowed outputs; deciding whether ambiguity is intended remains
  a human decision.

## Reproduce

```sh
cd benchmarks/discount-contract-audit
python generate_variants.py
bash run_rattle_states.sh correct_A correct_C correct_D correct_F alternative_B alternative_F buggy_A buggy_C buggy_D buggy_G correct_B correct_G
# with pinned Rattle on PATH or env overrides DP/RATTLE for the existing workspace dp binary:
bash run_dp_strength.sh correct_A correct_C buggy_C buggy_G
# with z3-solver available:
PYTHONPATH=$Z3LIB python smt_audit.py smt_results.json 5000
PYTHONPATH=$Z3LIB python smt_audit.py results/smt_timeout_probe.json 1
PYTHONPATH=$Z3LIB python clamp_determinacy.py clamp_determinacy.json 5000
python count_schedules.py count_schedules.json 1001
```

A restricted single-call `dp audit` prototype now parses `requires`/`ensures` and simple
`specs/Lib.antt` definitions into SMT through an external solver. The cross-call E/F family
analysis in this experiment still uses the scripts in this benchmark.
