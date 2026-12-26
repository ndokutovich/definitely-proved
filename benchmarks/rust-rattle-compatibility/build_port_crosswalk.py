#!/usr/bin/env python3
"""Build the crosswalk between our 300-crate benchmark/registry and public Rattle ports.

The input projects file is the internal ecosystem research snapshot
(`internal/research/rattle-ecosystem/projects.json`); the generated crosswalk JSON is
self-contained so it can be published without the research clones/metadata.
"""

from __future__ import annotations

import argparse
import datetime
import json
import pathlib
import re
from collections import Counter

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DEFAULT_PROJECTS = ROOT / "internal/research/rattle-ecosystem/projects.json"
OUT_JSON = HERE / "port-crosswalk.json"
OUT_MD = HERE / "port-crosswalk.md"


def port_match_status(crate: str, project: dict) -> str | None:
    """Classify a possible port match as ``confirmed`` or ``candidate``.

    A repository whose basename is exactly lowercase ``<crate>-rattle`` is ``confirmed`` when it
    is not infrastructure. A description that merely mentions a "Rust crate <name>" phrase is
    only a ``candidate``: a benchmark or discussion repo can mention a crate without being a port.
    Hyphen/underscore spellings are preserved, and Nix build flakes are excluded.
    """
    key = crate.lower()
    if project.get("is_catalog"):
        return None
    description = (project.get("description") or "").lower()
    topics = {str(topic).lower() for topic in (project.get("topics") or [])}
    if "nix-flake" in topics or "nix flake" in description or "builds rattle" in description:
        return None
    repo_name = project["full_name"].split("/")[-1].lower()
    if repo_name == key + "-rattle":
        return "confirmed"
    for match in re.finditer(
        r"(?:rust (?:crate )?['’]?s?|rust crate|crate)\s+`?([a-z0-9_\-]+)`?",
        description,
    ):
        if match.group(1).lower() == key:
            return "candidate"
    return None


def port_matches(crate: str, projects: list[dict]) -> list[dict]:
    result = []
    for project in projects:
        status = port_match_status(crate, project)
        if status is not None:
            item = dict(project)
            item["match_status"] = status
            result.append(item)
    result.sort(key=lambda item: (-(item.get("stars") or 0), item["full_name"].lower()))
    return result


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--projects", default=str(DEFAULT_PROJECTS))
    args = parser.parse_args()
    projects_path = pathlib.Path(args.projects)
    if not projects_path.is_file():
        raise SystemExit(f"projects snapshot not found: {projects_path}")
    projects = json.loads(projects_path.read_text(encoding="utf-8"))["projects"]
    crates = json.loads((HERE / "crates-300.json").read_text(encoding="utf-8"))["crates"]
    adapted = json.loads((HERE / "adapted-crates.json").read_text(encoding="utf-8"))["crates"]
    results = {row["crate"]: row for row in json.loads((HERE / "results.json").read_text(encoding="utf-8"))["crates"]}
    adapted_results = {
        row["crate"]: row
        for row in json.loads((HERE / "adapted-results.json").read_text(encoding="utf-8"))["crates"]
    }
    index = json.loads((ROOT / "index.json").read_text(encoding="utf-8"))["contracts"]
    adapted_names = {row["crate"] for row in adapted}

    registry_by_crate: dict[str, list[str]] = {}
    for entry in index:
        crate = entry.get("crate", "")
        if crate.startswith("rattle-"):
            continue
        registry_by_crate.setdefault(crate, []).append(entry["package"])

    matched = []
    all_ports = []
    candidates = []
    for row in crates:
        crate = row["crate"]
        ports = port_matches(crate, projects)
        confirmed = [port for port in ports if port["match_status"] == "confirmed"]
        candidate_ports = [port for port in ports if port["match_status"] == "candidate"]
        if candidate_ports:
            candidates.append(
                {
                    "crate": crate,
                    "ports": [
                        {
                            "full_name": port["full_name"],
                            "url": port.get("url") or f"https://github.com/{port['full_name']}",
                            "description": port.get("description") or "",
                            "match_status": port["match_status"],
                        }
                        for port in candidate_ports
                    ],
                }
            )
        if not confirmed:
            continue
        ports = confirmed
        all_ports.extend(ports)
        unchanged_row = results.get(crate) or {}
        adapted_row = adapted_results.get(crate) or {}

        def status_at(source: dict, property_name: str) -> str | None:
            return ((source.get(property_name) or {}).get("status")) or None

        unchanged_unproved = status_at(unchanged_row, "unproved")
        unchanged_proved = status_at(unchanged_row, "proved")
        adapted_unproved = status_at(adapted_row, "unproved") if crate in adapted_names else None
        adapted_proved = status_at(adapted_row, "proved") if crate in adapted_names else None
        if adapted_unproved == "accepted":
            unproved_bucket = "adapted"
        elif unchanged_unproved == "accepted":
            unproved_bucket = "unchanged"
        else:
            unproved_bucket = "blocked"
        if adapted_proved == "accepted":
            proved_bucket = "adapted"
        elif unchanged_proved == "accepted":
            proved_bucket = "unchanged"
        elif adapted_proved == "failed" or unchanged_proved == "failed":
            proved_bucket = "failed"
        else:
            proved_bucket = "not_run"
        matched.append(
            {
                "crate": crate,
                "version": row["version"],
                "rank": row["rank"],
                "downloads": row["downloads"],
                "registry_packages": registry_by_crate.get(crate, []),
                "unproved_bucket": unproved_bucket,
                "proved_bucket": proved_bucket,
                "unchanged": {"unproved": unchanged_unproved, "proved": unchanged_proved},
                "adapted": (
                    {"unproved": adapted_unproved, "proved": adapted_proved}
                    if crate in adapted_names
                    else None
                ),
                "ports": [
                    {
                        "full_name": port["full_name"],
                        "url": port.get("url") or f"https://github.com/{port['full_name']}",
                        "stars": port.get("stars") or 0,
                        "description": port.get("description") or "",
                        "pushed_at": port.get("pushed_at"),
                        "match_status": port["match_status"],
                    }
                    for port in ports
                ],
            }
        )
    matched.sort(key=lambda item: (item["crate"].lower(), item["version"]))
    all_ports_unique = {port["full_name"] for port in all_ports}
    port_owners = Counter(name.split("/")[0] for name in all_ports_unique)
    registry_packages_with_ports = [
        {"package": package, "crate": crate}
        for crate, packages in sorted(registry_by_crate.items())
        for package in packages
        if any(item["crate"] == crate for item in matched)
    ]
    unchanged_unproved_total = sum(
        1 for row in results.values() if ((row.get("unproved") or {}).get("status")) == "accepted"
    )
    adapted_unproved_total = sum(
        1 for row in adapted_results.values() if ((row.get("unproved") or {}).get("status")) == "accepted"
    )
    unchanged_proved_total = sum(
        1 for row in results.values() if ((row.get("proved") or {}).get("status")) == "accepted"
    )
    adapted_proved_total = sum(
        1 for row in adapted_results.values() if ((row.get("proved") or {}).get("status")) == "accepted"
    )
    summary = {
        "benchmark_crates": len(crates),
        "unproved_accepted_total": unchanged_unproved_total + adapted_unproved_total,
        "proved_accepted_total": unchanged_proved_total + adapted_proved_total,
        "ported_crates": len(matched),
        "port_repositories": len(all_ports_unique),
        "port_owners": dict(port_owners.most_common()),
        "registry_packages_with_ports": len(registry_packages_with_ports),
        "registry_crates_with_ports": len({entry["crate"] for entry in registry_packages_with_ports}),
        "unproved_accepted_with_ports": sum(1 for item in matched if item["unproved_bucket"] in ("unchanged", "adapted")),
        "unchanged_unproved_with_ports": sum(1 for item in matched if item["unproved_bucket"] == "unchanged"),
        "adapted_unproved_with_ports": sum(1 for item in matched if item["unproved_bucket"] == "adapted"),
        "proved_accepted_with_ports": sum(1 for item in matched if item["proved_bucket"] in ("unchanged", "adapted")),
        "proved_failed_with_ports": sum(1 for item in matched if item["proved_bucket"] == "failed"),
        "proved_not_run_with_ports": sum(1 for item in matched if item["proved_bucket"] == "not_run"),
        "ported_but_blocked_in_import": sum(1 for item in matched if item["unproved_bucket"] == "blocked"),
        "candidate_crates": len(candidates),
        "candidate_repositories": sum(len(item["ports"]) for item in candidates),
    }
    payload = {
        "schema": "definitely-proved.rattle-port-crosswalk.v1",
        "generated_at": datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat(),
        "method": {
            "projects_snapshot": "internal/research/rattle-ecosystem/projects.json",
            "matching": "confirmed: exact repository name <crate>-rattle (case-insensitive, hyphen/underscore preserved); candidate: description naming the exact Rust crate without the repo-name shape; Nix build flakes excluded",
            "caveat": "A port is an independent rewrite/proof project, not an upstream contract or source-equivalence claim. Candidate matches are reported separately and excluded from confirmed counts.",
        },
        "summary": summary,
        "registry_packages_with_ports": registry_packages_with_ports,
        "candidates": candidates,
        "crates": matched,
    }
    OUT_JSON.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    lines = [
        "# Rattle port crosswalk",
        "",
        f"Generated: {payload['generated_at']}. Source snapshot: `{payload['method']['projects_snapshot']}`.",
        "",
        "This maps crates in our 300-crate benchmark and registry to independent public Rattle port",
        "repositories. A port is a rewrite/proof project, not an upstream contract; presence of a port",
        "does not imply source equivalence or replace a pinned contract.",
        "",
        "## Summary",
        "",
        f"- Benchmark crates with at least one Rattle port: **{summary['ported_crates']}/{summary['benchmark_crates']}**",
        f"- Distinct port repositories: **{summary['port_repositories']}** (owners: {', '.join(f'`{k}` {v}' for k,v in summary['port_owners'].items())})",
        f"- Of our {summary['unproved_accepted_total']} unproved-accepted crates: **{summary['unproved_accepted_with_ports']}** have a Rattle port "
        f"({summary['unchanged_unproved_with_ports']} unchanged + {summary['adapted_unproved_with_ports']} adapted)",
        f"- Of our {summary['proved_accepted_total']} proved-accepted crates: **{summary['proved_accepted_with_ports']}** have a Rattle port",
        f"- Proved build status across the {summary['ported_crates']} ported crates: **{summary['proved_accepted_with_ports']}** accepted, "
        f"**{summary['proved_failed_with_ports']}** tested and failed, **{summary['proved_not_run_with_ports']}** not run",
        f"- Registry packages with a matching port: **{summary['registry_packages_with_ports']}** "
        f"packages / {summary['registry_crates_with_ports']} crates",
        f"- Ported crates still blocked in our import matrix: **{summary['ported_but_blocked_in_import']}**",
        f"- Description-only candidates (not counted): **{summary['candidate_crates']}** crates / {summary['candidate_repositories']} repositories",
        "",
        "## Registry contracts ↔ Rattle ports",
        "",
        "| Registry package | Crate | Rattle port |",
        "|---|---|---|",
    ]
    crate_rows = {item["crate"]: item for item in matched}
    for entry in registry_packages_with_ports:
        ports = ", ".join(f"`{port['full_name']}`" for port in crate_rows[entry["crate"]]["ports"])
        lines.append(f"| `{entry['package']}` | `{entry['crate']}` | {ports} |")
    lines += [
        "",
        "## Our accepted crates that also have a port",
        "",
        "| Crate | Our result | Port |",
        "|---|---|---|",
    ]
    for item in matched:
        if item["unproved_bucket"] == "blocked":
            continue
        our = "proved" if item["proved_bucket"] in ("unchanged", "adapted") else f"unproved ({item['unproved_bucket']})"
        ports = ", ".join(f"`{port['full_name']}` ({port['stars']}★)" for port in item["ports"])
        lines.append(f"| `{item['crate']}` | {our} | {ports} |")
    lines += [
        "",
        "## Ported crates that our unchanged/adapted import still rejects",
        "",
        ", ".join(f"`{item['crate']}`" for item in matched if item["unproved_bucket"] == "blocked"),
        "",
    ]
    OUT_MD.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    print(f"wrote {OUT_JSON} and {OUT_MD}: {summary}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
