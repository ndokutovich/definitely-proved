#!/usr/bin/env python3
"""Merge unchanged and adapted compatibility results into the published scoreboard."""

from __future__ import annotations

import argparse
import importlib.util
import json
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
API_CALLS_VERIFIED = 20


def load_aggregate():
    spec = importlib.util.spec_from_file_location("dp_benchmark_aggregate", HERE / "aggregate.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def dependency_builds(report: dict, bucket: str) -> list[dict]:
    rows = []
    for row in report.get("crates", []):
        imp = row.get("import") or {}
        if (row.get("unproved") or {}).get("status") != "accepted" or imp.get("status") != "ok":
            continue
        packages = imp.get("packages") or 0
        if packages > 1:
            rows.append(
                {
                    "crate": row["crate"],
                    "version": row["version"],
                    "bucket": bucket,
                    "packages": packages,
                }
            )
    return sorted(rows, key=lambda item: item["crate"])


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--results", default=str(HERE / "results.json"))
    parser.add_argument("--adapted", default=str(HERE / "adapted-results.json"))
    parser.add_argument("--out-json", default="")
    parser.add_argument("--out-md", default="")
    args = parser.parse_args()
    results_path = pathlib.Path(args.results)
    adapted_path = pathlib.Path(args.adapted)
    results = json.loads(results_path.read_text(encoding="utf-8"))
    adapted = json.loads(adapted_path.read_text(encoding="utf-8"))

    unchanged_bucket = results["summary"]["buckets"]["unchanged"]
    adapted_bucket = adapted["summary"]["buckets"]["automatically_adapted"]
    results["summary"]["buckets"]["automatically_adapted"] = adapted_bucket
    results["summary"]["buckets"]["manually_ported"] = {
        "total": 0,
        "unproved_accepted": 0,
        "unproved_accepted_crates": [],
        "proved_accepted": 0,
        "proved_accepted_crates": [],
    }
    dep_crates = dependency_builds(adapted, "automatically_adapted") + dependency_builds(results, "unchanged")
    results["summary"]["scoreboard"] = {
        "benchmark_size": results["summary"]["total"],
        "unproved_accepted_total": unchanged_bucket["unproved_accepted"] + adapted_bucket["unproved_accepted"],
        "unchanged_unproved_accepted": unchanged_bucket["unproved_accepted"],
        "automatically_adapted_unproved_accepted": adapted_bucket["unproved_accepted"],
        "manually_ported_unproved_accepted": 0,
        "proved_accepted_total": unchanged_bucket["proved_accepted"] + adapted_bucket["proved_accepted"],
        "unchanged_proved_accepted": unchanged_bucket["proved_accepted"],
        "automatically_adapted_proved_accepted": adapted_bucket["proved_accepted"],
        "dependency_builds_unproved_accepted": len(dep_crates),
        "dependency_build_crates": dep_crates,
        "api_calls_verified": API_CALLS_VERIFIED,
    }

    out_json = pathlib.Path(args.out_json) if args.out_json else results_path
    out_md = pathlib.Path(args.out_md) if args.out_md else results_path.with_suffix(".md")
    text = json.dumps(results, indent=2, ensure_ascii=False) + "\n"
    out_json.write_text(text, encoding="utf-8", newline="\n")
    out_md.write_text(load_aggregate().render_markdown(results), encoding="utf-8", newline="\n")
    print(f"wrote {out_json} and {out_md}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
