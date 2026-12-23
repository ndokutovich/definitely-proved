# Standard-range contract artifacts

Initial P0/P1 foundation for Definitely Proved's standard-range contract vocabulary. This
directory is an artifact library: it is not registered in `index.json`, not added to
`rattle-libs/`, and not wired into `tools/dp`.

The modules in `specs/` are AnTT specification vocabulary for Rattle contracts. They describe
public behavior; they do not contain implementation proofs.

## Priority matrix

Taken from the project's std contract library priority order.

| Priority | Roadmap scope | In this initial slice | Out of scope here |
|---|---|---|---|
| P0 | integers, bool, Option, Result, struct, enum, tuple, match, arrays, slices | `Nat` (unsigned and signed width-aware arithmetic, bounds), `Option`, `Result`, `Seq` (length, index, range, read access), bool via existing `std.Bool` | dedicated bool module, struct/enum/tuple/match contract models, slice mutation/lending models, full array/slice method coverage |
| P1 | Vec, String, str, iterators, closures, generics, traits | `Traits` (declarative law models for Eq/PartialEq/Ord/PartialOrd, included as requested foundation) | Vec, String, str, iterators, closures, generics, trait implementation machinery |
| P2 | collections, Box, Rc, Arc | none | all of P2 |
| P3 | async, concurrency, FFI (explicit trust boundaries) | none | all of P3; these require explicit trust-boundary work when started |

The matrix is deliberately narrow: only the listed P0 vocabulary and the requested `Traits`
foundation are modeled. No proof result is claimed for any Rust/Rattle implementation by this
slice.

## Files

| File | Contents |
|---|---|
| `specs/Lib.antt` | root module declaring `Nat`, `Option`, `Result`, `Seq`, `Traits` |
| `specs/Nat.antt` | `u_min`, `u_max`, `FitsU`; re-exports `SomeIf`, `Fits`, `saturated`, `wrapped`, `least`, `greatest`; checked/saturating/wrapping unsigned and signed operations |
| `specs/Option.antt` | re-exports `SomeIf`, `FalseIf`, `TrueIf`; adds `SomeIs`, `NoneIs`, `NoneIf` |
| `specs/Result.antt` | `OkIf`, `ErrIf`, `OkIs`, `ErrIs` over `RattleGenerated.Prelude.Result` |
| `specs/Seq.antt` | `HasLength`, `HasAt`, `IsIndex`, `ReadsAt`, `IsRange`, `between`, `Gets`, `GetsOr`, `All` |
| `specs/Traits.antt` | `Ordering`/constructors and Rattle core law records re-exported; aliases `IsEq`, `IsPartialEq`, `IsPartialOrd`, `IsOrd` |
| `specs/BUILD.bazel` | Bazel filegroup so the specs can be passed to a Rattle library's `specs` attribute |
| `examples/contract-use/BUILD.bazel` | small Rattle library target that uses `//std-contracts/specs:specs` |
| `examples/contract-use/src/lib.rt` | example functions with contracts using `Nat`, `Result`, and `Seq` |
| `examples/contract-use/proofs/Lib.antt` | default proof tactic for the example library |

## Model notes

### Integer bounds and width

`Nat.antt` takes `bits` explicitly; there is no hidden target width. The unsigned bounds are:

* `u_min = 0`
* `u_max bits = 2 ^ bits - 1`
* `FitsU bits value` means `value ≤ u_max bits`

Signed bounds and range use the Rattle core definitions re-exported from
`Rattle.core.specs.Numbers.Int`:

* `least bits = -(2 ^ (bits - 1))`
* `greatest bits = 2 ^ (bits - 1) - 1`
* `Fits bits n` means `least bits ≤ n` and `n ≤ greatest bits`

`SomeIf result Holds value` is the Rattle core option-result predicate: a `some` result must
carry a proof of `Holds` and equal `value`; a `none` result must carry `¬ Holds`. The
`Nat.antt` operation names and signatures mirror the valid example in
`ports/use-arithmetic/specs/Lib.antt` while keeping `bits` explicit.

### Option, Result, and Seq

`Option.antt` re-exports the core `SomeIf`, `FalseIf`, and `TrueIf` predicates and adds small
value predicates. `Result.antt` mirrors `SomeIf` for `Ok`/`Err`; `OkIf` matches the existing
core `Unsafe.Layout.OkIf` definition. `Seq.antt` follows the core contract view that arrays
and slices are `List A`; `HasAt`, `IsRange`, `Gets`, and `GetsOr` match the corresponding
core sequence vocabulary.

### Traits

`Traits.antt` does not assume any ordering implementation or unsafe property. It re-exports
`Ordering`, its constructors, and the declarative law records `IsEquivalence`,
`IsPartialEquivalence`, `IsPartialOrder`, and `IsTotalOrder` from
`Rattle.core.specs.Traits.Cmp`, then gives standard trait-level aliases. Generic code using
these records must still prove or supply the law record for its concrete implementation.

## Trust boundaries

1. **Public behavior model, not implementation proof.** These definitions state what a
   contract observes. They do not prove that a Rust or Rattle implementation satisfies the
   contract. Conformance still requires Rattle contract checking and proofs in the consuming
   crate.
2. **Rattle std/core trust.** The slice relies on Rattle's existing standard and core
   specification libraries and their trust base:
   * `Rattle.core.specs.Numbers.Int` for `SomeIf`, `Fits`, `saturated`, `wrapped`, `least`,
     `greatest`;
   * `Rattle.core.specs.Traits.Cmp` for `Ordering` and the order/equivalence law records;
   * `RattleGenerated.Prelude` for `Result`, `Ok`, `Err`;
   * `std.Option`, `std.List`, `std.Path`, `std.Bool`, `native.List`, `Prim.Native.Nat`, and
     `RattleIntegers.Integer` for the underlying value and list model.
   Those libraries and the Rattle/AnTT checker are trusted as already established by the
   project; this slice does not re-verify them.
3. **No added axioms or unsafe assumptions.** The added `std-contracts` definitions contain no
   `axiom`, no raw-pointer or unsafe reasoning, and no hidden width assumption. In
   particular, `Traits.antt` records are obligations/hypotheses to be discharged by proofs,
   not facts automatically true for arbitrary comparators.
4. **Value model.** Unsigned Rust values are modeled as `ℕ` with mathematical subtraction
   (which stops at zero) and signed values as `ℤ`, consistent with Rattle contracts. Checked
   subtraction guards underflow explicitly with `b ≤ a`; wrapping formulas use modulo
   `2 ^ bits` as in the core specs.
5. **Out-of-scope semantics.** Aliasing, borrowing/lending mutations, allocation, panics/IO,
   floating point, concurrency, and FFI are not modeled here. They belong to later priorities
   or separate trust-boundary work.

## Validation

### Checked

* Environment: WSL Ubuntu 24.04, Rattle checkout commit
  `3237c1496bb7566637d2bacf51c67d8c984d4e56`, Bazel 9.3.1.
* A temporary copy of this directory was placed at the Rattle workspace root as
  `std-contracts/`, and this command succeeded:

  ```sh
  bazel build //std-contracts/examples/contract-use:contract_use
  ```

  The build ran the `contracts`, `theorem`, and `typing` steps for the
  `contract_use` library. The spec modules reachable from `specs/Lib.antt` were
  elaborated as part of the contracts step (all five modules, including `Option`
  and `Traits`). The example functions' contracts and proofs were checked by
  Rattle's embedded AnTT checker.
* No `proofs/Lib.antt` or example contract uses `proved = False`. The build
  result is an example-level check under Rattle's trust base, not a proof of the
  standard contract library's general soundness or of any crate not shown here.

### Not checked

* No standalone `antt check`, `antt fmt`, or `antt type` run was completed; the
  validation used Rattle's embedded AnTT through Bazel.
* No `bazel test` execution, mutation tests, or negative contract tests were run
  beyond the successful proof build.
* No proofs of algebraic laws for `Nat`, `Seq`, or trait law witnesses were
  added or checked. `Traits` only defines law records and aliases; concrete law
  proofs remain with consuming implementations.
* No `tools/dp`, `index.json`, registry, or existing contract/rattle-lib
  integration was built or verified by this slice.

## Next P0/P1 steps

1. **P0 target widths and word contracts.** Bind `usize_bits`/`ThisTarget` aliases and add
   word-sized wrappers (`checked_add_word`, `saturating_*_word`, `wrapping_*_word`) without
   hiding the explicit width in the generic definitions.
2. **P0 structures and bool.** Add small models for struct/enum/tuple/match where Rattle's
   generated `types` vocabulary is not enough, and standard bool/ordering predicates where
   contracts currently repeat `b ≡ true`.
3. **P0 sequence preconditions.** Extend `Seq.antt` with write/lend/range-split contracts
   (index update, `LendsAt`, `LendsFrom`, `LendsBetween`) and document which core lemma names
   a consuming proof needs.
4. **P1 traits.** Connect the declarative `Traits` aliases to actual trait-law obligations,
   add scalar/list law instances as separate lemmas, and prove only what is actually checked;
   never turn an assumed law into an axiom silently.
5. **Validation harness and packaging.** Keep the temporary Rattle validation crate in the
   development loop, then decide with the maintainer how (and when) to register this as a
   versioned library; this slice does not touch `index.json`, `rattle-libs/`, or `tools/dp`.
