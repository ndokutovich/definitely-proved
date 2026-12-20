# Definitely Proved · Rust → Rattle

One local Cargo crate, one external contract, one Rattle consumer.
913 agents per day over two days produce 1826 agent-days. Personal tenure is not computed here.

## Quick test

From the repository root run:

```sh
cargo run --quiet --bin dp -- generate dp-demo
cargo run --quiet --bin dp -- validate dp-demo
cargo run --quiet --bin dp -- check dp-demo --rattle-dir /path/to/rattle
```

Generation output and the report are already in the repository.
For the standalone Rust test with Cargo run:

```sh
cargo test --offline --manifest-path rust/agent-days/Cargo.toml
```

## Building with Rattle

You need a prepared [Anthropic repository](https://github.com/anthropics/rattle/blob/main/rattle/README.md)
with a built compiler, Bazel and Node.js on Linux x86-64 (`scripts/rattle-bootstrap.sh` checks out the
pinned commit and runs the full stages 0–5 bootstrap).
Place `dp-demo` into the `rattle/` subdirectory of that repository next to `bazel/` and `library/`.
Keep the name `dp-demo`; it is part of the Bazel labels. From the directory containing `bazel/rules.bzl` run:

```sh
bash dp-demo/run.sh
```

The script runs `bazel build` and `bazel run`.
Expected program output: `Agent-days: 1826`. The script fails on a build error or any other output.
To build just the library after generation run `bazel build //dp-demo/bridge:agent_days`.

The generator and checks live in the workspace crate `tools/dp`. For copying into a Rattle checkout,
build a standalone copy of the generated packages:

```sh
bash scripts/export-standalone.sh /tmp/dp-standalone
# copy /tmp/dp-standalone/dp-demo into rattle/dp-demo
```

## Full verification report

```sh
cargo run --quiet --bin dp -- check dp-demo --rattle-dir /path/to/rattle
```

The command builds the original and 6 body mutants of `combine` as separate `.rt` variants
(`out/variants/` and `//proofslop/dp-demo/<id>:combine_<id>`), checks the positive
(`Agent-days: 1826`) and negative (`ensures 1827`) scenarios, runs native `cargo test --offline`,
and writes `out/rattle.json` with separate fields `native_tests`, `bounded_enumeration`,
`rattle_check`, `mutation_results`, `compiler`, `trust_boundaries`, `assumptions`.

## What is checked

1. `rust/agent-days/src/lib.rs` contains an ordinary Rust function without annotations.
2. `contract.json` defines the `sum` contract and the range 1..=1000 for both arguments.
3. `dp generate` parses the expression, generates code and runs bounded enumeration.
   `out/sum.proofslop.json` records the source SHA-256 and counterexamples.
   After a successful check it copies `out/sum.rt` into `bridge/src/lib.rt`.
4. `app/src/main.rt` calls `agent_days::combine` through a separate `rattle_library` target.
   `two_days` requires result 1826. `main` prints it.
   The `overflow_add-result` and `returns` goals in `bridge`, and the arithmetic in `app`, are closed
   by the stock `auto` tactic in `bridge/proofs/Lib.antt` and `app/proofs/Lib.antt`.
5. For a negative test replace the plus in `lib.rs` with multiplication and regenerate.
   At `(1, 1)` the result is 1 instead of 2. The script stops before copying; the previous bridge
   remains on disk. Restore the plus and regenerate.

This is a source port. Cargo is not involved in Rattle linking.
The parser supports one function of the given shape over two `u32` values with `+` or `*`.
The bounded enumeration does not check the compiler, language equivalence or machine code.
The generator does not write hand-written AnTT proofs; where goals remain open, the stock `auto`
tactic closes them, and `out/rattle.json` records the Rattle result separately from bounded enumeration.

[Rattle build rules](https://github.com/anthropics/rattle/blob/main/rattle/docs/REFERENCE.md)
