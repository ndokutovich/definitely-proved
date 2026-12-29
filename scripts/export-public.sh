#!/usr/bin/env bash
# Builds the curated public tree (English docs plus localized .ru.html pages) in DEST (an existing checkout or
# empty directory of the public repository). Internal docs (SPEC.md, AGENTS.md,
# CLAUDE.md, in/ archives, internal/) are never copied. Destination .git is preserved.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
dest="${1:?usage: export-public.sh DEST}"
mkdir -p "$dest"

find "$dest" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +

items=(.gitattributes .gitignore .github .claude/skills .agents/skills LICENSE NOTICE README.md CONTRIBUTING.md package.json index.json
  docs/guide.md docs/contract-schema.md docs/cover.svg Cargo.toml Cargo.lock rust-toolchain.toml action.yml tools/dp
  resume-demo dp-demo rest-demo contracts rattle-libs std-contracts ports scripts spikes/rounded-div-fix site
  benchmarks/rust-rattle-compatibility benchmarks/rattle-ports-strength benchmarks/clamp-contract-audit benchmarks/discount-contract-audit)

for item in "${items[@]}"; do
  [ -e "$root/$item" ] || { echo "missing public item: $item" >&2; exit 1; }
done

tar -C "$root" --exclude='*/tools' --exclude='*/target' \
  --exclude='dp-demo/rust/agent-days/Cargo.lock' \
  --exclude='*/node_modules' -cf - "${items[@]}" | tar -C "$dest" -xf -

if [ -n "${DP_BIN:-}" ]; then
  (cd "$root" && "$DP_BIN" check-public "$dest")
else
  (cd "$root" && cargo run --quiet --bin dp -- check-public "$dest")
fi
echo "exported public tree to $dest"
