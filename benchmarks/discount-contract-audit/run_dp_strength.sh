set -u
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$SCRIPT_DIR"
while [ "$ROOT" != "/" ] && [ ! -f "$ROOT/tools/dp/Cargo.toml" ]; do ROOT="$(dirname "$ROOT")"; done
cd "$ROOT"
DP="${DP:-$HOME/dp-contrib-target/release/dp}"
R="${RATTLE:-$HOME/rattle-repo/rattle}"
B="$(cd "$SCRIPT_DIR" && pwd)"
REL="${B#$ROOT/}"
mkdir -p "$B/results/strength"
for v in "$@"; do
  echo "== $v"
  "$DP" strength "$REL/variants/$v" --plan "$REL/plans/shared-plan.json" --rattle-dir "$R" --out "$REL/results/strength/$v.json" 2>&1 | grep -E "strength |\[semantic\]|\[equivalent\]|^dp:"
done
