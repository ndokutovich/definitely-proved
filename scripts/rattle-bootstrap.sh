#!/usr/bin/env bash
# Checks out the pinned Rattle commit and runs the full stages 0-5 bootstrap.
# Prerequisites: Linux x86-64 (WSL2), git, rustup, gcc, bazel/bazelisk, ~15-30 GiB RAM/disk.
# usage: scripts/rattle-bootstrap.sh DESTINATION
set -euo pipefail
dest="${1:?usage: rattle-bootstrap.sh DESTINATION}"
commit=3237c1496bb7566637d2bacf51c67d8c984d4e56

if [ ! -d "$dest/.git" ]; then
  git clone https://github.com/anthropics/rattle.git "$dest"
fi
git -C "$dest" fetch --depth 1 origin "$commit" 2>/dev/null || true
git -C "$dest" checkout --detach "$commit"
git -C "$dest" rev-parse HEAD

(cd "$dest/antt" && rustup target add x86_64-unknown-linux-musl)
cd "$dest/rattle"
./bootstrap.sh
sha256sum build/rattle
