# hex 0.4.3 — encode/decode round-trip via Kani

Crate: [`hex` 0.4.3](https://crates.io/crates/hex) (MIT OR Apache-2.0, author rust-hex developers).
Repository: <https://github.com/KokaKiwi/rust-hex>.

## Pin

| Item | Value |
|---|---|
| `.crate` SHA-256 | `7f24254aa9a54b5c858eaee2f5bccdb46aaf0e486a595ed5fd8f86ba55232a70` |
| `Cargo.toml` SHA-256 | `85a822957796d1aa30bd28d695fae3dc86ca8832d6879a8f71e323cc4a130174` |
| `src/lib.rs` SHA-256 | `bc16c851822629225d2d2653ea080f131b0f2c4704d3ff27fed955c9b8b42f71` |
| Adapter | `kani` — direct harness on the vendored Rust crate; no Rattle source port |

## Properties checked

- `hex_encode_decode_roundtrip_4`: for every symbolic 4-byte input array,
  `hex::encode_to_slice(input, &mut encoded)` followed by
  `hex::decode_to_slice(encoded, &mut decoded)` returns the original bytes.
- `hex_encode_4_matches_lowercase`: for every symbolic 4-byte input, `hex::encode_to_slice`
  writes exactly the lowercase hexadecimal digits from an independent nibble table.

Kani `0.68.0` / CBMC `6.11.0` reports `verified / model_checked` in `out/kani.json`.

## Boundaries

Only lowercase slice encoding/decoding for 4-byte inputs is covered. Other lengths, uppercase
encoding, streaming/serde traits, and error variants are not verified. Kani is a bounded
model checker; results depend on harness assumptions, unwinding bounds and Kani/CBMC trust.
