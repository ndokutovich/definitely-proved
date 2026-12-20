#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
bash generate.sh
node --test test.js
if [[ "$(basename "$PWD")" != clamp || ! -f ../../bazel/rules.bzl ]]; then
    echo 'Place contracts/clamp under the rattle/ directory containing bazel/rules.bzl.' >&2
    exit 2
fi
cd ../..
bazel build //contracts/clamp/app:clamp_app
actual=$(bazel run //contracts/clamp/app:clamp_app)
printf '%s\n' "$actual"
[[ "$actual" == 'clamp: 16' ]]
