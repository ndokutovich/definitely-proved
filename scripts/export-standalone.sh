#!/usr/bin/env bash
# Exports the Rattle packages (generated sources, specs, proofs, apps) for use
# inside a Rattle checkout: bash scripts/export-standalone.sh DEST
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
dest="${1:?usage: export-standalone.sh DEST}"

mkdir -p "$dest/dp-demo" "$dest/contracts/clamp" "$dest/contracts/resume" \
  "$dest/contracts/integer-sqrt" "$dest/contracts/checked-int-cast" \
  "$dest/contracts/partial-min-max" "$dest/contracts/checked-ops" \
  "$dest/contracts/use-arithmetic" "$dest/contracts/rounded-div" "$dest/contracts/ipnet-2.12.0" \
  "$dest/contracts/ipnet-2.9.0" "$dest/contracts/ipnet-2.10.1" "$dest/contracts/ipnet-2.11.0" \
  "$dest/contracts/ipnet-2.12.0" "$dest/contracts/ipnet-2.12.1" "$dest/contracts/ipnet-2.12.2" \
  "$dest/contracts/ipnet-2.12.3" "$dest/contracts/rounded-div-0.1.5" "$dest/contracts/hex-0.4.3" \
  "$dest/ports/use-arithmetic" "$dest/rest-demo"

tar -C "$root/dp-demo" --exclude=./tools --exclude=./out --exclude=./rust/agent-days/target \
  --exclude=./rust/agent-days/Cargo.lock -cf - . | tar -C "$dest/dp-demo" -xf -
for rel in contracts/clamp contracts/resume contracts/integer-sqrt contracts/checked-int-cast \
    contracts/partial-min-max contracts/checked-ops contracts/use-arithmetic contracts/rounded-div \
    contracts/ipnet-2.9.0 contracts/ipnet-2.10.1 contracts/ipnet-2.11.0 contracts/ipnet-2.12.0 \
    contracts/ipnet-2.12.1 contracts/ipnet-2.12.2 contracts/ipnet-2.12.3 \
    contracts/rounded-div-0.1.5 contracts/hex-0.4.3 ports/use-arithmetic rest-demo; do
  tar -C "$root/$rel" --exclude=./tools --exclude=./out -cf - . | tar -C "$dest/$rel" -xf -
done
echo "exported standalone Rattle packages to $dest"
