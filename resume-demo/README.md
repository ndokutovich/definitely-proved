# Definitely Proved

**Five years of Rattle experience in two days.** Count 913 agents working in parallel and you get 1,826 agent-days. Your calendar still says two days.

Open `resume.html` offline. Change the numbers, print a parody certificate, then switch between the three contracts. The sliders change the certificate. Each audit always covers the whole domain. The page also embeds the Rattle verification report for the product contract (`contracts/resume/out/rattle.json`): downloadable source and contract, domain limits, and reproducible `Agent-days: 1826` output. Rebuild it with `node demo.js`; browser layout checks live in `scripts/check-resume-ui.js`.

## Reproduce

Use Node.js 20+ in this directory. No npm install.

```sh
node --test test.js
node dp.js
node demo.js
```

The demo pipeline intentionally exits **1** on the personal-tenure claim. Outputs remain in `out/`. To run a passing example, keep only `product` in the policies array. Run `demo.js` separately to rebuild the standalone HTML after changes to the engine or `page.html`.

| Contract | Baseline | Mutants that survive |
|---|---|---|
| result ≥ days | Pass | 4 of 6 |
| result = days × agents | Pass | 0 of 6 |
| result = days | Fail at (1, 2) | Skipped |

The second contract is exact for aggregate work. No mutation score can establish that aggregate work is personal tenure. A reviewer has to choose the right claim.

## Compose a pipeline

The engine lives in `../lib/core.js` and `../lib/dp.js`; `dp.js` here is a thin launcher. Run `node dp.js my.config.js` from the project directory. Configs are executable CommonJS modules. Use trusted local files only.

- `transforms` run left to right. Each receives the previous value and the config with the current policy. The first input is the UTF-8 source. The final task provides `rt`, `a`, `b`, `claim`, `run(i,j)` and `accept(i,j,result)`.
- `checks` run independently on that task. A check returns `cases`, `rows` and optionally `failure`. For custom mutations use a check such as the one below.
- Each policy emits a separate `.rt` candidate plus a JSON report per check with the input SHA-256. Original source files stay untouched.

```js
const base = require('./dp.config')
const {audit, mutations} = require('../lib/core')
module.exports = {
  ...base,
  policies: ['product'],
  checks: {
    extended: task => audit(task, t => [
      ...mutations(t),
      ['off by one', (i,j) => t.run(i,j) + 1]
    ])
  }
}
```

## Scope

The importer recognizes one function shaped like `examples/resume.rs`, with `+` or `*` in argument order. For addition use policy `sum`. It recognizes a tiny expression grammar, without validating a whole Rust program. Each parameter ranges from 1 to its configured upper bound. At most a million pairs are allowed. The built-in arithmetic stays within u32 for this domain.

ProofSlop enumerates the original and six replacement functions in JS. A survivor must differ from the original on at least one pair. Equivalence means equality only on this domain. The report includes the first observable difference and first rejection when present. A failed baseline suppresses the mutation score.

The Rattle proof for the product contract is recorded in `contracts/resume/out/rattle.json`; the generated candidates remain bounded-JS previews unless checked there.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md)
