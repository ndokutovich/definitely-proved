#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
dest="${1:?usage: package-dp.sh DEST}"
mkdir -p "$dest"
cd "$root"

version="$(sed -n 's/^version = "\(.*\)"/\1/p' tools/dp/Cargo.toml | head -1)"
[ -n "$version" ] || { echo "cannot read dp version from tools/dp/Cargo.toml" >&2; exit 1; }
triple="$(rustc -vV | sed -n 's/^host: //p')"
if [ -f target/release/dp.exe ]; then
  bin="target/release/dp.exe"
  name="dp.exe"
elif [ -f target/release/dp ]; then
  bin="target/release/dp"
  name="dp"
else
  echo "missing target/release/dp; run: cargo build --release -p definitely-proved --locked" >&2
  exit 1
fi

stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT
cp "$bin" "$stage/$name"
cp LICENSE NOTICE "$stage/"
archive="dp-$version-$triple.tar.gz"
tar -C "$stage" -czf "$dest/$archive" "$name" LICENSE NOTICE
echo "$archive"
