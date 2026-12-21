# integer-sqrt · external contract for a looping crate

Crate: [`integer-sqrt` 0.1.5](https://crates.io/crates/integer-sqrt) from crates.io (~20M downloads).
License: **Apache-2.0/MIT** (declared in `Cargo.toml` and crates.io metadata; the published `.crate`
archive ships no license files).

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `276ec31bcb4a9ee45f58bec6f9ec700ae4cf4f4f8f2fa7e06cb406bd5ffdd770` |
| `Cargo.toml` SHA-256 | `a8ac439a1bb9a11d3ab03ff2f74e0938dad2b6551a51ba1aa0821744c797a1e8` |
| `src/lib.rs` SHA-256 | `c050ace5e20b354ed771efe06e169ea89057556fc5b422e180c37b0b38848012` |
| Path | `upstream/integer-sqrt-0.1.5/src/lib.rs` |
| Symbol | `IntegerSquareRoot::integer_sqrt` at `Self = u32` |
| Scope | **one function**, all `u32` inputs `0..=4294967295`; not the whole crate |

## Contract

```
ensures { result * result ≤ value × value < (result + 1) * (result + 1) }
```

i.e. `result = floor(sqrt(value))`. No precondition; the signed types (which may panic or return
`None`) and other integer widths are out of scope.

## Adaptation (normalized source port)

`contract.json` records the rules:

1. `impl<T: num_traits::PrimInt> IntegerSquareRoot for T` is specialized to `u32`; the negative
   `Ordering::Less` branch is unreachable for unsigned values, so the function returns `u32` directly.
2. The `leading_zeros`-based start of `bit` is replaced by starting at `1 << 30` (`4^15`); extra
   leading iterations are no-ops with `q = 0` and the result is unchanged.
3. The `(result, bit)` loop is rewritten in the equivalent digit form `q = result / (2 * bit)`:
   `q = 2*q + 2` on the taken branch, `q = 2*q` otherwise, `bit = bit / 4`; the last `bit == 1` step
   becomes the final `if`. The returned value is unchanged.

The normalization equivalence is trusted (documented in `contract.json`); the adapted program itself is
fully checked by Rattle. Unsupported changes to the upstream source shape are rejected by the
adaptation code in `tools/dp/src/contract.rs`.

## Proof

`contract.json.loop_adapter` declares the loop variable `bit`, measure `bit`, and invariant file
`proofs/Invariants.antt` (with required names `loop-bit`, `loop-bit-measure`), which `dp validate`
and `dp verify-adaptation` check. `proofs/Invariants.antt` gives the loop invariant for `loop-bit`:

- `value ≡ rest + q * q * bit`,
- `rest < (4 * q + 4) * bit`,
- `bit` is one of the sixteen powers of four `4^15 … 4^0` (finite disjunction).

`loop-bit-measure = bit` proves termination. The `auto` tactic discharges the init, preservation,
measure, overflow, and return goals. `proofs/Lib.antt` sets `auto` as the default tactic.

## Checks

```sh
dp generate contracts/integer-sqrt   # -> out/integer-sqrt.rt, out/integer-sqrt.proofslop.json; copied to src/lib.rt
dp validate contracts/integer-sqrt   # pin, source and manifest checks
dp check integer-sqrt --rattle-dir /path/to/rattle
# -> out/rattle.json (build, app, variants, bounded_enumeration, mutation_results, compiler, trust, assumptions)
```

Observed with `build/rattle` SHA-256 `f33002fb…` (full stages 0–5 bootstrap):

- `//contracts/integer-sqrt:isqrt` — library theorem `accepted / theorem_verified` (loop + termination).
- `//contracts/integer-sqrt/app:isqrt_app` — `accepted`; prints `isqrt: 0 1 3 10 65535`.
- 8 body mutants (`zero`, `value`, `off-by-one-low`, `off-by-one-high`, `gt-condition`,
  `bad-q-step`, `bit-halving`, `swap-final`) — all `rejected / proof_failure`.
- Bounded enumeration (`dp`): 274 inputs (0..=256 + squares/boundaries/large u32), 8/8 mutants killed.

## Boundaries

- Source-port with associated normalization; not literal upstream text and not Cargo linking.
- Only `Self = u32`; signed/other widths are not covered.
- Upstream `cargo test` depends on `num-traits` and is not run offline here (`native_tests.status = not_run`).
- Concrete difference witnesses come from the bounded finite-domain enumeration; Rattle rejection is universal.
