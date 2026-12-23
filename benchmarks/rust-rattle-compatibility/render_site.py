#!/usr/bin/env python3
"""Render the public Rattle Compatibility Index data from results.json."""

import json
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RESULTS = HERE / "results.json"
OUTPUT = ROOT / "site" / "compat" / "compat-data.js"


def main() -> int:
    report = json.loads(RESULTS.read_text(encoding="utf-8"))
    payload = json.dumps(report, indent=2, ensure_ascii=False)
    OUTPUT.write_text(f"window.RATTLE_COMPAT_DATA = {payload};\n", encoding="utf-8")
    print(f"wrote {OUTPUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
