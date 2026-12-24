## Package

- Package path:
- Crate/version or Rattle-native name:
- Kind: `rattle-contract` / `kani-contract` / `rattle-native`
- New package / version update / evidence refresh:

## Contract and boundaries

- Property in plain language:
- `requires` / `ensures` or `properties`:
- Scope and explicit exclusions:
- Adaptation rules (if any):
- Upstream pin and license:

## Evidence and commands

- [ ] `dp generate <package>` (or not applicable for Kani / Rattle-native)
- [ ] `dp validate --all`
- [ ] `dp verify --package <package> --rattle-dir <dir>` or `dp verify --package <package> --backend kani`
- [ ] `dp check <package> --rattle-dir <dir>` (when applicable)
- [ ] `dp verify-adaptation --all` / `dp differential --all` (when applicable)
- [ ] `dp index` and `dp index --check`
- [ ] `dp check-contribution <package> --json`

## Human review checklist

- [ ] The contract states the intended behavior, not a tautology or implementation restatement.
- [ ] Preconditions and scope are honest; no useful inputs were excluded to make the proof pass.
- [ ] Adaptations are documented, generated-copy-only, and do not remove public API.
- [ ] Evidence is fresh, from the pinned toolchain, and trust boundaries are stated.
- [ ] If an agent prepared this PR: the agent did not approve or merge it, and a maintainer reviewed the semantic contract.

## Notes for reviewers

<!-- Anything a human needs to check beyond the automated gate. -->
