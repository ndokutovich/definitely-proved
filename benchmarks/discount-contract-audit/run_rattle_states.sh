#!/usr/bin/env bash
# Build each discount Rattle state with the pinned Rattle checkout.
# Usage: run_rattle_states.sh [STATE ...]   (default: all states in states.json)
set -u
RATTLE="${RATTLE:-$HOME/rattle-repo/rattle}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXP="${EXP:-$SCRIPT_DIR}"
OUT="$EXP/results/rattle"
mkdir -p "$OUT"
states=("$@")
if [ ${#states[@]} -eq 0 ]; then
  states=(correct_A correct_C correct_D correct_F alternative_B alternative_F buggy_A buggy_C buggy_D buggy_G correct_B correct_G)
fi
for name in "${states[@]}"; do
  dst="$RATTLE/_tmp/discount-states/$name"
  rm -rf "$dst"
  mkdir -p "$(dirname "$dst")"
  cp -r "$EXP/variants/$name" "$dst"
  start=$(date +%s)
  (cd "$RATTLE" && timeout 900 bazel build "//_tmp/discount-states/$name:discount" --noshow_progress) >"$OUT/$name.log" 2>&1
  code=$?
  secs=$(( $(date +%s) - start ))
  echo "$name exit=$code seconds=$secs" | tee -a "$OUT/summary.txt"
done
