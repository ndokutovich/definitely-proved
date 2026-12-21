# Auxiliary upstream native tests

`Cargo.lock` pins the dependency graph for running the unmodified upstream `rounded-div`
crate's tests (`decimal-rs 0.1.43`, transitive `stack-buf 0.1.6`). `decimal-rs` is declared by
upstream as a dev-dependency and is not imported by `src/lib.rs`; Cargo still compiles it for
`cargo test`.

This is **auxiliary empirical evidence**, not part of the Rattle proof. The lock file is verified
against `contract.json.native_tests.lock_sha256` and run with `cargo test --locked` via:

```sh
dp native-tests rounded-div
```
