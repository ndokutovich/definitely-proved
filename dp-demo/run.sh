#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
bash generate.sh
node --test test.js
if [[ "$(basename "$PWD")" != dp-demo || ! -f ../bazel/rules.bzl ]]; then
    echo 'Place dp-demo under the rattle/ directory containing bazel/rules.bzl.' >&2
    exit 2
fi
cd ..
bazel build //dp-demo/app:resume
actual=$(bazel run //dp-demo/app:resume)
printf '%s\n' "$actual"
[[ "$actual" == 'Agent-days: 1826' ]]
