# Changelog

All notable changes to the `definitely-proved` crate are documented here. The release workflow
extracts the section matching the pushed tag (`dp-vX.Y.Z` → `## [X.Y.Z]`) and uses it as the
GitHub Release notes.

## [Unreleased]

- Internal backend-agnostic evidence schema (`definitely-proved.evidence.v1`).
- `dp check --locked` dependency report prototype over a local registry index (PROVED/UNCHECKED/STALE/FAILED); JSON + human output.
- Generalized staleness marking across generated reports; index/consumer report stale evidence instead of treating it as current.
- Next release notes go here; rename this section to the released version before tagging.

## [0.1.4] - 2026-12-21

- Added a library target with `README.md` documentation so docs.rs builds the crate.
- Docs badges refresh through updated README URLs.
- Updated README links (site, case study, guide, schema, index) and package notices.

## [0.1.3] - 2026-12-21

- Added `verify-adaptation`, `differential` and `native-tests` commands.
- Extended the AST adapter and added loop-adapter validation, bounded audit models and
  `rounded-div`, `checked-ops`, `use-arithmetic-port` checks.
- Refreshed README/NOTICE and added project/article links.

## [0.1.2] - 2026-12-21

- Added registry index, package verification hardening and onboarding improvements.
- Prepared release workflow and binary packaging.

## [0.1.1] - 2026-12-20

- Updated release packaging and documentation.

## [0.1.0] - 2026-12-20

- First published `definitely-proved` CLI (`dp`).
