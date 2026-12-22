#!/usr/bin/env bash
# Print the release-notes section for VERSION from tools/dp/CHANGELOG.md.
set -euo pipefail
version="${1:?usage: release-notes.sh VERSION [CHANGELOG]}"
changelog="${2:-$(cd "$(dirname "$0")/.." && pwd)/tools/dp/CHANGELOG.md}"
if [ ! -f "$changelog" ]; then
  echo "release notes: missing $changelog" >&2
  exit 1
fi
awk -v ver="$version" '
  index($0, "## [" ver "]") == 1 { found = 1; next }
  found && /^## / { exit }
  found { print }
  END { if (!found) exit 2 }
' "$changelog"
