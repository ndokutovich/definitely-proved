# rattle-allocation 0.1.0

Rattle-native allocation helpers composed on top of `rattle-money`.

- `allocate_equal(total, count)` requires `0 < count` and returns `(total / count, total % count)`.
- `rounded_share(total, count)` calls `rattle_money::average_money(total, count)` and proves the
  nearest rounded quotient through the dependency contract.

Pinned dependency: `rattle-money@0.1.0` (which in turn pins `rounded-div@0.1.5` and
`checked_ops@0.1.0`). Scope is the two functions listed above; app I/O is outside the library.
