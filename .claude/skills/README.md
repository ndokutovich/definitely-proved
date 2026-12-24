# Agent Skills

Vendored unchanged from the pinned Rattle commit
`3237c1496bb7566637d2bacf51c67d8c984d4e56` (`anthropics/rattle`), paths
`skills/rattle/` and `skills/antt/` (Apache-2.0):

- `rattle/SKILL.md` + `rattle/references/{errors,large,lemmas}.md` — writing and proving
  Rattle programs, contracts, loop invariants, answering goals.
- `antt/SKILL.md` — writing, checking and fixing AnTT definitions and proofs.

Project-authored:

- `definitely-proved/SKILL.md` — auditing a `Cargo.lock` with `dp check --locked`, reading
  status/method/scope/provenance correctly, building a Rattle project with
  `dp doctor/new/add/install/prove/build/run`, and adding or reverifying Rattle/Kani contracts.
  The same skill is mirrored at `.agents/skills/definitely-proved/SKILL.md` for Codex and other
  agents that discover `.agents/skills/`.
- `definitely-proved-contributor/SKILL.md` — contributing a version-pinned contract or
  Rattle-native library: boundaries, local workflow, `dp check-contribution`, evidence rules,
  and human-review handoff. Mirrored at `.agents/skills/definitely-proved-contributor/SKILL.md`.

The skill texts refer to paths from the root of a Rattle checkout (`rattle/`, `antt/`). In this
repository the Rattle checkout is external (see `scripts/rattle-bootstrap.sh`); adjust paths when
following the skill instructions.
