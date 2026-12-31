# Rattle port strength probe — public report

This directory publishes the sanitized results of a semantic-mutation probe against nine
third-party Rattle ports, run with the public `dp strength` runner on 2026-12-26; refreshed
2026-12-31 with the same port commits.

- `report.json` — per-port commit, target, mutation id, function, description, status,
  diagnostic reason, structured per-goal `witnesses` metadata for counterexamples, full-log
  SHA-256 and toolchain metadata. Each witness carries `goal_id`, `goal`, `kind`, verifier-derived
  `inputs`, `assignments`, `assignment_entries`, `conflicts`, `ambiguous`, `witness_confidence`,
  `verifier_caveat`, a `raw` excerpt, `preconditions_validated: false` and
  `independently_replayed: false`; `witness_source` is `"verifier"`. Witness kinds distinguish
  `concrete_input` (function arguments), `symbolic_assignment` (internal expressions only), and
  `constant_contradiction` (no assignments). Witness confidence is `candidate` when Rattle adds a
  caveat or assignments conflict, `verifier_confirmed` when the verifier explicitly states that
  hypotheses hold and the goal fails, and `replayed` only after independent reproduction.
- Method and limits are summarized below. Link to the engineering article:
  <https://ndokutovich.github.io/definitely-proved/articles/rattle-port-strength/>.

Port repositories are GPL-3.0. Their source files, proof files and exact mutation snippets are
not copied here. The public report keeps derived metadata and diagnostic text only; the internal
mutation plans and full logs remain outside the public Apache-2.0 tree.

## Toolchain

Pinned Rattle commit `3237c1496bb7566637d2bacf51c67d8c984d4e56`, compiler SHA-256
`f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0`, Bazel 9.3.1,
cargo/rustc 1.93.1.

## Status vocabulary

| Status | Meaning |
|---|---|
| `counterexample` | Rattle displayed a concrete witness or goal-failure assignment |
| `proof_rejected` | Rattle rejected a proof term, proof script reference, or proof type |
| `proof_inconclusive` | Proof checking failed without a concrete witness |
| `survived` | The mutated implementation still passed proof checking |
| `compile_error` | Build or type-checking failed outside a proof diagnostic |
| `timeout` | The timeout expired |
| `tool_error` | The runner or Bazel failed to execute |

Only `counterexample` is a displayed semantic witness. A proof-check failure is not automatically
a semantic counterexample: it can also mean the proof term or tactic depends on the old
implementation form. Counterexample rows include a `witnesses` array extracted from verifier
output, one entry per failed goal (`witness_source` is `"verifier"`; `independently_replayed` is
`false`). Multiple goals are never merged, so repeated variable names in separate goals stay
separate. For `strsim-rattle`, the verifier itself warns that its symbolic assignments `may not
break the goal`, so that witness is `witness_confidence: candidate` with
`verifier_caveat: true`; the other four port counterexamples are `verifier_confirmed`.

Exit policy in `dp strength`: default accepts `proof_rejected` and `proof_inconclusive`; `--strict`
also rejects `proof_inconclusive`; `--require-counterexample` requires semantic counterexamples
with a `verifier_confirmed` or `replayed` witness (candidate-only counterexamples fail).

## Semantic mutants (wrong implementations)

All nine baselines were accepted. All 18 targeted semantic mutations caused proof checking to
fail; none survived, and there were no compile errors, timeouts, or tool errors.

| Port | Commit | Semantic | Breakdown | Equivalent control |
|---|---|---|---|---:|
| `adler2-rattle` | `fe9db6f` | 2/2 failed proof checking | 1 counterexample, 1 inconclusive | survived |
| `byteorder-rattle` | `2d70b98` | 2/2 failed proof checking | 2 proof rejected | proof rejected |
| `fnv-rattle` | `a7dd6dc` | 2/2 failed proof checking | 1 counterexample, 1 inconclusive | inconclusive |
| `foldhash-rattle` | `5679473` | 2/2 failed proof checking | 1 proof rejected, 1 inconclusive | proof rejected |
| `hex-rattle` | `2d82edd` | 2/2 failed proof checking | 2 proof rejected | proof rejected |
| `ipnet-rattle` | `bf79dcf` | 2/2 failed proof checking | 1 counterexample, 1 proof rejected | survived |
| `rustc-hash-rattle` | `c048b90` | 2/2 failed proof checking | 1 proof rejected, 1 inconclusive | proof rejected |
| `strsim-rattle` | `953c743` | 2/2 failed proof checking | 1 counterexample, 1 proof rejected | counterexample |
| `utf8parse-rattle` | `990b828` | 2/2 failed proof checking | 1 counterexample, 1 inconclusive | survived |
| **Total** | | **18/18 failed proof checking** | **5 counterexample, 8 proof rejected, 5 inconclusive** | **3 survived, 6 rejected** |

We did not independently establish a semantic counterexample for every rejected mutant. The
headline is that Rattle proof checking failed on every targeted semantic mutation, with five
mutants receiving a displayed counterexample/witness.

## Equivalent controls (behavior-preserving rewrites)

Each port also has one declared equivalent control: commuted `+`, `^` or `|`, reordered symmetric
`min` arguments, an alpha-renamed loop variable, a rewritten bound, or a local binding. These
controls test proof sensitivity to implementation form, not contract strength.

- **3/9 survived**: `adler2` (commuted addition operands), `ipnet` (local binding of the hostmask),
  `utf8parse` (`byte <= 0x7f` for `byte < 0x80`).
- **6/9 failed proof checking**: `byteorder` (alpha-renaming the loop variable broke a proof
  reference to `loop-i`), `fnv` (commuted `^`), `foldhash` (commuted `^`), `hex` (commuted `|`),
  `rustc-hash` (commuted `^`), `strsim` (reordered symmetric `min` arguments).

This is a measured limitation of the current proofs: a proof-check failure on a semantic mutant is
not by itself proof of a semantic counterexample, because behavior-preserving rewrites can fail
the same checking path. The instrument reports this separately through `kind: equivalent` and a
non-zero exit when a control does not survive.

## Boundaries

- Two declared semantic mutants per port are a fixed targeted suite, not an exhaustive mutation
  score or a random sample.
- The report records metadata and sanitized diagnostics; it does not redistribute GPL source.
- Proof trust boundaries remain those of Rattle/AnTT and the pinned toolchain.
- `report.json` schema: `definitely-proved.port-strength-report.v2`.
