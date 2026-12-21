# use-arithmetic full Rattle port

Complete port of the public API of [`use-arithmetic` 0.0.6](https://crates.io/crates/use-arithmetic)
(MIT OR Apache-2.0, zero runtime dependencies) to Rattle.

- Pinned upstream archive: `contracts/use-arithmetic/upstream/use-arithmetic-0.0.6.crate`
  (SHA-256 `ff4fd7c19d02edb632eb4cbffb27a5f190166e86b648dadea1b570abef1a1708`).
- Source provenance: `src/lib.rt` and the nine `src/*.rt` modules are the upstream source files
  copied into `#![dialect(Rust)]` modules with contracts added. Function bodies are unchanged;
  four upstream panic tests were adapted because plain functions now carry explicit `requires`
  clauses (see [Test adaptation](#test-adaptation)).

## Public API covered

- Generic wrappers over all primitive integer types
  (`u8,u16,u32,u64,u128,usize,i8,i16,i32,i64,i128,isize`):
  - `checked_add`, `checked_sub`, `checked_mul`;
  - `saturating_add`, `saturating_sub`, `saturating_mul`;
  - `wrapping_add`, `wrapping_sub`, `wrapping_mul`.
- `is_divisible_by`, `checked_is_divisible_by`, `is_even`, `is_odd`.
- `gcd`, `checked_lcm`, `lcm`.
- `div_floor`, `div_ceil`, `mod_floor`, `checked_div_floor`, `checked_div_ceil`,
  `checked_mod_floor` (all `i64`).
- Traits `CheckedArithmetic`, `SaturatingArithmetic`, `WrappingArithmetic` keep their upstream
  method signatures; Rattle-only `ghost` spec fields were added to express their semantics for
  every primitive implementation.

## Proof structure

- `specs/Lib.antt` defines the semantic contracts (`SomeIf`/`Fits` from Rattle core specs):
  - unsigned width-aware checked/saturating/wrapping specs (`u_max`, `checked_*_u`,
    `saturating_*_u`, `wrapping_*_u`), and `usize`/`isize` word-width wrappers using
    `usize_bits`;
  - signed specs over `ℤ` using `Fits`, `saturated`, `wrapped`;
  - divisibility/parity, Euclidean gcd, lcm, and signed floor/ceil/modulo specs.
- `proofs/Invariants.antt` states the `gcd` loop invariant
  `gcd left right ≡ gcd left-initial right-initial`; `proofs/Lib.antt` proves the helper lemmas
  `gcd_zero` and `gcd_step` from `native.Gcd` and discharges the preserved/returns obligations
  explicitly.
- `app/` is a Rattle binary consuming every public function family; it prints one line with the
  exact expected values:
  `use-arithmetic: true true true 0 1 255 0 255 127 0 255 144 -128 true false true true true 6 0 30 true 42 -3 -2 2 -3 -2 -2 true`.

## Checks

```sh
dp check use-arithmetic-port --rattle-dir /path/to/rattle-repo/rattle
dp verify --package ports/use-arithmetic --rattle-dir /path/to/rattle-repo/rattle --target use_arithmetic
```

Observed with `build/rattle` SHA-256 `f33002fb…` (full stages 0–5 bootstrap):

- `//ports/use-arithmetic:use_arithmetic` — `accepted / theorem_verified` (all contracts).
- `//ports/use-arithmetic/app:use_arithmetic_app` — `accepted / theorem_verified`; executes and
  prints the expected line above.

## Test adaptation

The upstream Rust tests are kept in the `.rt` modules. Four `#[should_panic]` tests call functions
with inputs that now violate their explicit `requires` clauses (`lcm` overflow and
`div_floor`/`div_ceil`/`mod_floor` with divisor `0`). They are replaced by tests of the checked
variants (`checked_lcm`, `checked_div_floor`/`ceil`, `checked_mod_floor`) asserting `None` for those
inputs; all other upstream unit tests are unchanged.

## Boundaries

- Rattle verifies memory safety for the whole dialect-Rust crate and the functional contracts
  listed above for the concrete instantiated types. Generic trait wrappers are proved through
  their ghost specs.
- `usize`/`isize` proofs use the target `usize_bits` width (64-bit on x86-64 Linux).
- Source adaptation is a source port: the original Rust compiler and Rust semantics are not
  formally linked to Rattle; manual normalization and test adaptations are recorded here and in
  the contract evidence.
