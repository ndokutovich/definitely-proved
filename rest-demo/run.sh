#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ "$(basename "$PWD")" != rest-demo || ! -f ../bazel/rules.bzl ]]; then
    echo 'Place rest-demo under the rattle/ directory containing bazel/rules.bzl.' >&2
    exit 2
fi
cd ..
bazel build //rest-demo/server:server
exec ./bazel-bin/rest-demo/server/server
