#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
bash generate.sh
node --test test.js
if [[ "$(basename "$PWD")" != resume || ! -f ../../bazel/rules.bzl ]]; then
    echo 'Place contracts/resume under the rattle/ directory containing bazel/rules.bzl.' >&2
    exit 2
fi
cd ../..
bazel build //contracts/resume/app:resume_app
actual=$(bazel run //contracts/resume/app:resume_app)
printf '%s\n' "$actual"
[[ "$actual" == 'Agent-days: 1826' ]]
