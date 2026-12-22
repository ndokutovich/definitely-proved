# rattle-budget 0.1.0

Rattle-native budget constraint helper composed across library levels.

`capped_rounded_share(budget, parts, cap)` requires `0 < parts` and `budget <= 1_000_000`, calls
`rattle_allocation::rounded_share(budget, parts)` (which calls `rattle_money::average_money` and the
external `rounded-div` contract), and returns `min(cap, share)`. Rattle proves both upper bounds:
`result <= cap` and `result <= rounded_div_u32 budget parts`.

Pinned dependencies: `rattle-allocation@0.1.0`, `rattle-money@0.1.0`, transitively
`rounded-div@0.1.5` and `checked_ops@0.1.0`.
