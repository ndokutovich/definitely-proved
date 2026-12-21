# Auxiliary upstream native tests

`Cargo.lock` pins the dependency graph for running the unmodified upstream `checked_ops`
crate's tests (`num-traits 0.2.19`, build-dependency `autocfg 1.5.2`).

This is **auxiliary empirical evidence**, not part of the Rattle proof. The lock file is verified
against `contract.json.native_tests.lock_sha256` and run with `cargo test --locked` by the separate
CI job using:

```sh
dp native-tests checked-ops
```
