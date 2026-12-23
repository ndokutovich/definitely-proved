# Rattle API-call probe

This probe checks whether crates that passed the proved compatibility build can actually be called
from a Rattle application. It builds a proved `rattle_binary` that links three unmodified crates.io
crates (imported with `dp import --proved`) and exercises **20 API calls**:

- `fastrand 2.5.0`: `Rng::with_seed`, `bool`, `lowercase`, `uppercase`, `alphanumeric`,
  `alphabetic`, `f64` (7 calls).
- `rustc-hash 2.1.5`: `FxHasher::default`, `Hasher::write_u32`, `Hasher::write_u64`,
  `Hasher::finish` (4 calls).
- `strsim 0.11.1`: `levenshtein`, `damerau_levenshtein`, `osa_distance`, `jaro`,
  `jaro_winkler`, `normalized_levenshtein`, `normalized_damerau_levenshtein`, `sorensen_dice`,
  `hamming` (9 calls).

`BUILD.bazel` and `main.rt` are the app package; `expected-output.txt` is the deterministic output
with seed `7` from the pinned Rattle checkout (`3237c149`). Build/run under the same setup as the
benchmark:

```sh
# from the repository root, with a built dp and a pinned Rattle checkout
RATTLE=/path/to/rattle-repo/rattle
WORK=out/api-calls
rm -rf "$WORK" && mkdir -p "$WORK"
for spec in fastrand@2.5.0 rustc-hash@2.1.5 strsim@0.11.1; do
  name=${spec%@*}
  RATTLE_DIR="" target/debug/dp import "$spec" --out "$WORK/$name" --proved >/dev/null
done
mkdir -p "$WORK/combo/crates" "$WORK/combo/app/src"
cp -r "$WORK"/fastrand/crates/* "$WORK"/rustc-hash/crates/* "$WORK"/strsim/crates/* "$WORK/combo/crates/"
cp benchmarks/rust-rattle-compatibility/api-calls/main.rt "$WORK/combo/app/src/main.rt"
cp benchmarks/rust-rattle-compatibility/api-calls/BUILD.bazel "$WORK/combo/app/BUILD.bazel"
printf 'module(name = "api_probe")\n\nbazel_dep(name = "rattle", version = "0.0.0")\n' > "$WORK/combo/MODULE.bazel"
printf '9.3.1\n' > "$WORK/combo/.bazelversion"
(cd "$WORK/combo" && bazel build --override_module=rattle="$RATTLE" //app:api_probe)
"$WORK/combo/bazel-bin/app/api_probe"
```

The first attempt failed only on two representational details (importing the `Hasher` trait for
method calls and matching `Result` instead of printing it); after fixing the app source, Rattle
built the proved app and the binary ran with exit code `0`, matching `expected-output.txt`.

Boundaries: this proves that the calls type-check and pass Rattle's checked build/verdict for this
fixed app; it is not a functional contract over the library algorithms, not a proof of arbitrary
inputs, and not a source-equivalence certificate for the adapted crates. The output is
deterministic because the RNG is seeded.
