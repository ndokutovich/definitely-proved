#!/usr/bin/env python3
"""Capture resolved normal Cargo dependency versions for every root in crates.json."""

import argparse
import concurrent.futures
import datetime
import json
import pathlib
import shutil
import subprocess
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
DEFAULT_CRATES = HERE / "crates-300.json"
DEFAULT_OUT = HERE / "resolved-dependencies.json"
DEFAULT_TIMEOUT = 120
DEFAULT_WORKERS = 3


def resolve_one(row: dict, timeout: int) -> dict:
    crate, version = row["crate"], row["version"]
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="dp-deps-"))
    try:
        (tmp / "src").mkdir()
        (tmp / "src" / "lib.rs").write_text("", encoding="utf-8")
        (tmp / "Cargo.toml").write_text(
            "[package]\nname = \"dp_benchmark_probe\"\nversion = \"0.0.0\"\nedition = \"2021\"\n\n"
            f"[dependencies]\n{crate} = \"={version}\"\n\n[workspace]\n",
            encoding="utf-8",
        )
        proc = subprocess.run(
            [
                "cargo", "metadata", "--format-version", "1",
                "--filter-platform", "x86_64-unknown-linux-gnu",
                "--manifest-path", str(tmp / "Cargo.toml"),
            ],
            capture_output=True, text=True, encoding="utf-8", errors="replace",
            timeout=timeout, cwd=str(tmp),
        )
        if proc.returncode != 0:
            return {"crate": crate, "version": version, "error": proc.stderr.strip()[-1000:]}
        metadata = json.loads(proc.stdout)
        packages = {pkg["id"]: pkg for pkg in metadata.get("packages", [])}
        nodes = {node["id"]: node for node in metadata.get("resolve", {}).get("nodes", [])}
        root_id = metadata["resolve"]["root"]
        reachable = set()
        stack = [root_id]
        while stack:
            current = stack.pop()
            if current in reachable:
                continue
            reachable.add(current)
            node = nodes.get(current)
            if not node:
                continue
            for dep in node.get("deps", []):
                kinds = dep.get("dep_kinds") or [{"kind": None}]
                if any(kind.get("kind") in (None, "normal") for kind in kinds):
                    stack.append(dep["pkg"])
        resolved = sorted(
            {
                (packages[pkg_id]["name"], packages[pkg_id]["version"])
                for pkg_id in reachable
                if pkg_id in packages and packages[pkg_id]["name"] != "dp_benchmark_probe"
            }
        )
        return {
            "crate": crate,
            "version": version,
            "packages": [{"name": name, "version": ver} for name, ver in resolved],
        }
    except subprocess.TimeoutExpired:
        return {"crate": crate, "version": version, "error": "cargo metadata timeout"}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--crates", default=str(DEFAULT_CRATES))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--timeout", type=int, default=DEFAULT_TIMEOUT)
    parser.add_argument("--workers", type=int, default=DEFAULT_WORKERS)
    args = parser.parse_args()
    rows = json.loads(pathlib.Path(args.crates).read_text(encoding="utf-8"))["crates"]
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        results = list(pool.map(lambda row: resolve_one(row, args.timeout), rows))
    results.sort(key=lambda item: (item["crate"], item["version"]))
    document = {
        "schema": "definitely-proved.compat-benchmark-dependencies.v1",
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "platform": "x86_64-unknown-linux-gnu",
        "source": "cargo metadata --filter-platform x86_64-unknown-linux-gnu",
        "roots": results,
    }
    pathlib.Path(args.out).write_text(json.dumps(document, indent=2) + "\n", encoding="utf-8")
    failed = [item for item in results if item.get("error")]
    print(f"wrote {args.out}: {len(results)} roots, {len(failed)} errors")
    return 0 if not failed else 1


if __name__ == "__main__":
    raise SystemExit(main())
