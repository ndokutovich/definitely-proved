# resume · the résumé multiplication formula in Rattle

Local example `resume-demo/examples/resume.rs`: `experience(days, agents) = days * agents`.
Here the same function is a Rattle contract with a separate consumer and verification record.

| Item | Value |
|---|---|
| Source | `source/resume.rs` (copy of `resume-demo/examples/resume.rs`), SHA-256 `f568330b15592793c8a4e7b185424ff2441db8875751c7582cddc20bb157a213` |
| Generated Rattle | `src/lib.rt` (= `out/product.rt`), SHA-256 `faa83628d6a887537610bffd8a1be68efbcbc5a4a4ea50150a79505924d96cec` |
| Contract | `requires { (0 < days) × (days ≤ 5) × (0 < agents) × (agents ≤ 1000) }`, `ensures { result ≡ days * agents }` |
| Domain | function `experience` only on `1..=5 × 1..=1000` |
| Proof | `proofs/Lib.antt`: stock `auto` tactic |
| Consumer | `app/src/main.rt`: `agent_days()` requires `result ≡ 1826` from `experience(2, 913)` |

This is an **agent-days** formula, not personal tenure. There are no guarantees outside the stated
domain; the source port goes through the restricted parser (`lib/core.js`), and the Rattle frontend is
trusted.

## Checks

```sh
bash generate.sh        # out/product.rt, out/product.proofslop.json -> src/lib.rt
node --test test.js     # source = demo, generation and report match
bash run.sh             # in a Rattle checkout: bazel build/run //contracts/resume/app:resume_app
```

Rattle verification record (positive + negative + mutants) and UI checks:

```sh
node scripts/resume-rattle-check.js --rattle-dir /path/to/rattle
# -> out/rattle.json
npm ci && npx playwright install chromium && npm run test:ui
# -> out/ui.json, out/ui-*.png, out/ui-print.pdf
```

Results (Rattle `3237c149…`, `build/rattle` SHA-256 `f33002fb…` — full stages 0–5 bootstrap,
`stage4 == stage5`, Bazel 9.3.1):

- `//contracts/resume:experience` and `//contracts/resume/app:resume_app` — proved
  (`accepted / theorem_verified`); running prints `Agent-days: 1826` (exit 0).
- Negative test (`ensures { result ≡ 1827 }`) is rejected: `proof_failure`,
  `goal returns ... result ≡ 1827 ... the goal does not follow`, `known.experience.result = 1826`.
- Mutants in Rattle (`out/variants/*.rt`, 6 of them) — all `rejected / proof_failure`.
- JS enumeration `out/product.proofslop.json`: 5000 pairs, 6/6 mutants killed, 0 survived.
- Trust boundaries, assumptions and compiler version are in `out/rattle.json`
  (`compiler`, `trust_boundaries`, `assumptions`); fields `native_tests`, `bounded_enumeration`,
  `rattle_check`, `mutation_results` are separate.

## Web demo

`resume-demo/resume.html` is built by `node demo.js` and embeds `out/rattle.json`: it shows
downloadable `resume.rs`, the generated contract, limits and reproducible output next to the joke.
`out/ui.json`: desktop 1280, mobile 375 (single column, no horizontal scroll), print A4
(header/aside/section hidden, certificate fits, PDF generated).
