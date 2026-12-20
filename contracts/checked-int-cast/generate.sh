#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ -f tools/dp.js ]; then
    dp=tools/dp.js
else
    dp=../../lib/dp.js
fi
node "$dp"
mkdir -p src
cp out/checked-int-cast.rt src/lib.rt
