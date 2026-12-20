#!/usr/bin/env bash
# Exports dp-demo and contracts/clamp with a bundled copy of the shared engine
# (lib/core.js, lib/dp.js, lib/contract.js) so they build standalone inside a
# Rattle checkout: bash scripts/export-standalone.sh DEST
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
dest="${1:?usage: export-standalone.sh DEST}"

mkdir -p "$dest/dp-demo" "$dest/contracts/clamp" "$dest/contracts/resume" "$dest/contracts/integer-sqrt" "$dest/contracts/checked-int-cast" "$dest/rest-demo"
tar -C "$root/dp-demo" --exclude=./tools --exclude=./rust/agent-days/target --exclude=./rust/agent-days/Cargo.lock -cf - . | tar -C "$dest/dp-demo" -xf -
tar -C "$root/contracts/clamp" --exclude=./tools --exclude=./out -cf - . | tar -C "$dest/contracts/clamp" -xf -
tar -C "$root/contracts/resume" --exclude=./tools --exclude=./out -cf - . | tar -C "$dest/contracts/resume" -xf -
tar -C "$root/contracts/integer-sqrt" --exclude=./tools --exclude=./out -cf - . | tar -C "$dest/contracts/integer-sqrt" -xf -
tar -C "$root/contracts/checked-int-cast" --exclude=./tools --exclude=./out -cf - . | tar -C "$dest/contracts/checked-int-cast" -xf -
tar -C "$root/rest-demo" --exclude=./tools --exclude=./out -cf - . | tar -C "$dest/rest-demo" -xf -

for rel in dp-demo contracts/clamp contracts/resume contracts/integer-sqrt contracts/checked-int-cast; do
  dir="$dest/$rel"
  mkdir -p "$dir/tools" "$dir/out"
  cp "$root/lib/core.js" "$root/lib/dp.js" "$root/lib/contract.js" "$dir/tools/"
  cp "$root/$rel/out/rattle.json" "$dir/out/rattle.json"
done
