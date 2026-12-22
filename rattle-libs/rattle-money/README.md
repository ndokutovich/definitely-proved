# rattle-money 0.1.0

Rattle-native library for checked `u32` money arithmetic and rounded averages.

- `add_money(a, b)` is `checked_ops::add(Some(a), Some(b))` and proves the exact checked-add result.
- `sub_money(a, b)` is `checked_ops::sub(Some(a), Some(b))` and proves the exact checked-sub result.
- `average_money(total, parts)` requires `0 < parts` and returns `rounded_div::rounded_div_u32`.

Pinned dependencies: `rounded-div@0.1.5`, `checked_ops@0.1.0`. Trust boundaries are those of the
external contracts plus Rattle's frontend/compiler and Linux x86-64 model; the Rust app wrapper is
outside this library.
