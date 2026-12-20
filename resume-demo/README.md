# Definitely Proved

**Five years of Rattle experience in two days.** Count 913 agents working in parallel and you get 1,826 agent-days. Your calendar still says two days.

Open `resume.html` offline. Change the numbers, print a parody certificate, then switch between the three contracts. The sliders change the certificate. Each audit always covers the whole domain. The page also embeds the Rattle verification report for the product contract (`contracts/resume/out/rattle.json`): downloadable source and contract, domain limits, and reproducible `Agent-days: 1826` output. Rebuild it with `cargo run --quiet --bin dp -- build-demo`; browser layout checks live in `scripts/check-resume-ui.js`.

## Reproduce

Use Node.js 22+ in the repository root. No npm install is needed.

```sh
node resume-demo/test.js
cargo run --quiet --bin dp -- build-demo
node scripts/check-resume-ui.js
```

`model.js` is the browser model embedded into `resume.html`; `test.js` runs its parser, compiler and
audits under Node and also exercises the built page against a minimal DOM. `build-demo` rebuilds the
standalone HTML from `page.html`, `model.js`, `examples/resume.rs` and `contracts/resume/out/rattle.json`. The model intentionally reports the personal-tenure claim as a baseline failure (see `audit` in `model.js`).

| Contract | Baseline | Mutants that survive |
|---|---|---|
| result ≥ days | Pass | 4 of 6 |
| result = days × agents | Pass | 0 of 6 |
| result = days | Fail at (1, 2) | Skipped |

The second contract is exact for aggregate work. No mutation score can establish that aggregate work is personal tenure. A reviewer has to choose the right claim.

## Compose a pipeline

The reusable model lives in `model.js`: `parse(source)`, `compile(model, {policy, limits})` for policies `floor`, `product`, `sum`, `personal`, and `audit(task)`.

- `transforms` run left to right. Each receives the previous value and the config with the current policy. The first input is the UTF-8 source. The final task provides `rt`, `a`, `b`, `claim`, `run(i,j)` and `accept(i,j,result)`.
- `checks` run independently on that task. A check returns `cases`, `rows` and optionally `failure`. For custom mutations use a check such as the one below.
- Each policy emits a separate `.rt` candidate plus a JSON report per check with the input SHA-256. Original source files stay untouched.

```js
const {parse, compile, audit, mutations} = require('./model')
const task = compile(parse(source), {policy: 'product', limits: [5, 1000]})
const extended = audit(task, t => [
  ...mutations(t),
  ['off by one', (i, j) => t.run(i, j) + 1]
])
```

## Scope

The importer recognizes one function shaped like `examples/resume.rs`, with `+` or `*` in argument order. For addition use policy `sum`. It recognizes a tiny expression grammar, without validating a whole Rust program. Each parameter ranges from 1 to its configured upper bound. At most a million pairs are allowed. The built-in arithmetic stays within u32 for this domain.

ProofSlop enumerates the original and six replacement functions in the browser model. A survivor must differ from the original on at least one pair. Equivalence means equality only on this domain. The report includes the first observable difference and first rejection when present. A failed baseline suppresses the mutation score.

The Rattle proof for the product contract is recorded in `contracts/resume/out/rattle.json`; the generated candidates remain bounded-enumeration previews unless checked there.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md)
