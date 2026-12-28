#!/usr/bin/env python3
"""Compare dp diff mutation classifications with the SMT classifications.

For each pair in smt_results.json whose two strength reports exist in the results directory,
runs `dp diff --json` and checks that its mutation_classification matches the SMT result.
Pairs involving a variant without a report in that directory are skipped.

Run: python check_diff_smt_agreement.py --dp /path/to/dp [--out diff_smt_agreement.json]
"""
import argparse
import json
import os
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dp", required=True)
    parser.add_argument("--results-dir", action="append", default=[])
    parser.add_argument("--smt", default=str(ROOT / "smt_results.json"))
    parser.add_argument("--out", default=str(ROOT / "diff_smt_agreement.json"))
    args = parser.parse_args()
    dp = os.path.abspath(args.dp)
    results_dirs = [Path(item) for item in (args.results_dir or [str(ROOT / "results")])]
    smt = json.loads(Path(args.smt).read_text(encoding="utf-8"))
    def find_report(variant):
        for directory in results_dirs:
            candidate = directory / f"{variant}.json"
            if candidate.is_file():
                return candidate
        return None
    rows = []
    for comparison in smt["comparisons"]:
        old, new = comparison["old"], comparison["new"]
        old_report = find_report(old)
        new_report = find_report(new)
        if old_report is None or new_report is None:
            continue
        proc = subprocess.run(
            [dp, "diff", str(old_report), str(new_report), "--json"],
            capture_output=True,
            text=True,
        )
        if not proc.stdout.strip():
            raise SystemExit(f"dp diff produced no output for {old} -> {new}: {proc.stderr}")
        diff = json.loads(proc.stdout)
        mutation = diff["mutation_classification"]
        smt_result = comparison["classification"]
        rows.append({
            "old": old,
            "new": new,
            "mutation_classification": mutation,
            "smt_classification": smt_result,
            "agree": mutation == smt_result,
            "comparable": diff["comparison"]["comparable"],
            "contract_classification": diff["contract_classification"],
        })
    agree = sum(1 for row in rows if row["agree"])
    output = {
        "schema": "definitely-proved.diff-smt-agreement.v1",
        "dp_diff_schema": "definitely-proved.diff.v2",
        "smt_schema": smt.get("schema"),
        "smt_tool": smt.get("tool"),
        "results_dirs": [directory.as_posix() for directory in results_dirs],
        "summary": {"total": len(rows), "agree": agree, "disagree": len(rows) - agree},
        "comparisons": rows,
    }
    Path(args.out).write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
    for row in rows:
        print(
            f"{row['old']} -> {row['new']}: diff={row['mutation_classification']} "
            f"smt={row['smt_classification']}"
        )
    print(f"agree {agree}/{len(rows)}; wrote {args.out}")
    if len(rows) == 0 or agree != len(rows):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
