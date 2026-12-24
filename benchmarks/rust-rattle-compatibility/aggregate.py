"""Aggregation and Markdown rendering for the compatibility benchmark."""

def aggregate(rows: list) -> dict:
    summary = {
        "total": len(rows),
        "import_ok": 0,
        "import_errors": 0,
        "unproved_accepted": 0,
        "unproved_failed": 0,
        "unproved_blocked": 0,
        "unproved_timeout": 0,
        "proved_accepted": 0,
        "proved_failed": 0,
        "proved_timeout": 0,
        "proved_not_accepted": 0,
        "blocker_categories": {},
        "proved_blocker_categories": {},
        "blocked_crates_by_package": [],
        "importer_blockers": {},
        "import_error_samples": [],
        "root_vs_dependency": {"root": 0, "dependency": 0, "unknown": 0},
    }
    categories = {}
    proved_categories = {}
    package_crates = {}
    import_blockers = {}
    for row in rows:
        imp = row.get("import", {})
        if imp.get("status") == "ok":
            summary["import_ok"] += 1
        else:
            summary["import_errors"] += 1
            if len(summary["import_error_samples"]) < 10:
                summary["import_error_samples"].append(
                    {
                        "crate": row["crate"],
                        "status": imp.get("status"),
                        "error": str(imp.get("error", ""))[:300],
                    }
                )
        unproved = row.get("unproved", {})
        state = unproved.get("status")
        if state == "accepted":
            summary["unproved_accepted"] += 1
        elif state == "failed":
            summary["unproved_failed"] += 1
        elif state == "timeout":
            summary["unproved_timeout"] += 1
        elif state == "blocked":
            summary["unproved_blocked"] += 1
            for blocker in imp.get("root_blockers", []) or ["importer_blocker"]:
                import_blockers.setdefault(blocker, set()).add(row["crate"])
        if state in ("failed", "timeout", "blocked"):
            for category in unproved.get("categories", []):
                categories.setdefault(category, set()).add(row["crate"])
        for package in unproved.get("packages", []):
            package_crates.setdefault(package, set()).add(row["crate"])
        if state == "blocked":
            summary["root_vs_dependency"]["root"] += 1
        elif state == "timeout":
            summary["root_vs_dependency"]["unknown"] += 1
        elif state == "failed":
            if unproved.get("root_blocked"):
                summary["root_vs_dependency"]["root"] += 1
            elif unproved.get("packages"):
                summary["root_vs_dependency"]["dependency"] += 1
            else:
                summary["root_vs_dependency"]["unknown"] += 1
        proved = row.get("proved", {})
        pstate = proved.get("status")
        if pstate == "accepted":
            summary["proved_accepted"] += 1
        elif pstate == "failed":
            summary["proved_failed"] += 1
        elif pstate == "timeout":
            summary["proved_timeout"] += 1
        elif pstate in ("blocked", "import_error", "import_timeout"):
            summary["proved_not_accepted"] += 1
        if pstate in ("failed", "timeout", "blocked"):
            for category in proved.get("categories", []):
                proved_categories.setdefault(category, set()).add(row["crate"])
    summary["blocker_categories"] = {
        key: len(value) for key, value in sorted(categories.items(), key=lambda kv: (-len(kv[1]), kv[0]))
    }
    summary["proved_blocker_categories"] = {
        key: len(value)
        for key, value in sorted(proved_categories.items(), key=lambda kv: (-len(kv[1]), kv[0]))
    }
    summary["blocked_crates_by_package"] = [
        {"package": package, "crates": len(crates), "samples": sorted(crates)[:8]}
        for package, crates in sorted(package_crates.items(), key=lambda kv: (-len(kv[1]), kv[0]))
    ]
    summary["importer_blockers"] = {
        key: len(value) for key, value in sorted(import_blockers.items(), key=lambda kv: (-len(kv[1]), kv[0]))
    }

    def bucket(rows: list) -> dict:
        unproved = [
            row["crate"]
            for row in rows
            if (row.get("unproved") or {}).get("status") == "accepted"
        ]
        proved = [
            row["crate"]
            for row in rows
            if (row.get("proved") or {}).get("status") == "accepted"
        ]
        return {
            "total": len(rows),
            "unproved_accepted": len(unproved),
            "unproved_accepted_crates": sorted(unproved),
            "proved_accepted": len(proved),
            "proved_accepted_crates": sorted(proved),
        }

    dep_free = [row for row in rows if (row.get("import") or {}).get("packages") == 1]
    with_deps = [row for row in rows if (row.get("import") or {}).get("packages", 0) > 1]
    platform = [row for row in rows if row["crate"].startswith("windows")]
    non_platform = [row for row in rows if not row["crate"].startswith("windows")]
    failed_multi = [
        row
        for row in with_deps
        if (row.get("unproved") or {}).get("status") in ("failed", "timeout")
    ]
    without_root_blocker = [
        row for row in failed_multi if not (row.get("unproved") or {}).get("root_blocked")
    ]
    summary["breakdown"] = {
        "dependency_free": bucket(dep_free),
        "with_dependencies": bucket(with_deps),
        "platform_crates": bucket(platform),
        "non_platform_crates": bucket(non_platform),
        "multi_package_unproved_failures": {
            "total": len(failed_multi),
            "without_root_blocker": len(without_root_blocker),
            "dependency_only_crates": sorted(row["crate"] for row in without_root_blocker),
        },
    }
    def variant_bucket(rows_subset: list) -> dict:
        unproved = sorted(
            row["crate"]
            for row in rows_subset
            if (row.get("unproved") or {}).get("status") == "accepted"
        )
        proved = sorted(
            row["crate"]
            for row in rows_subset
            if (row.get("proved") or {}).get("status") == "accepted"
        )
        return {
            "total": len(rows_subset),
            "unproved_accepted": len(unproved),
            "unproved_accepted_crates": unproved,
            "proved_accepted": len(proved),
            "proved_accepted_crates": proved,
        }

    unchanged_rows = [
        row for row in rows if not (row.get("import") or {}).get("adaptations")
    ]
    adapted_rows = [
        row for row in rows if (row.get("import") or {}).get("adaptations")
    ]
    summary["buckets"] = {
        "unchanged": variant_bucket(unchanged_rows),
        "automatically_adapted": variant_bucket(adapted_rows),
        "manually_ported": variant_bucket([]),
    }
    return summary


def render_markdown(report: dict) -> str:
    summary = report["summary"]
    rows = report["crates"]
    lines = [
        "# Rust → Rattle compatibility benchmark",
        "",
        f"Generated: {report['generated_at']}. Method: `dp import` on the top {summary['total']} crates.io",
        f"crates (fixed list in `{report.get('method', {}).get('crate_list', 'benchmarks/rust-rattle-compatibility/crates-300.json')}`), generated Bazel packages from original `.rs`",
        "sources, unproved Rattle build in WSL with pinned Rattle, then proved build for crates whose",
        "unproved build was accepted; failures classified by `dp import --diagnose-log`.",
        "",
        "## Summary",
        "",
        f"- Imported (dependencies resolved): **{summary['import_ok']}/{summary['total']}**",
        f"- Unproved build accepted: **{summary['unproved_accepted']}/{summary['total']}**",
        f"- Proved build accepted: **{summary['proved_accepted']}/{summary['total']}**",
        f"- Unproved failures: {summary['unproved_failed']}, blockers: {summary['unproved_blocked']}, timeouts: {summary['unproved_timeout']}",
        f"- Root vs dependency attribution (failed/blocked/timeout): {summary['root_vs_dependency']}",
    ]
    breakdown = summary.get("breakdown", {})
    if breakdown:
        dep_free = breakdown["dependency_free"]
        with_deps = breakdown["with_dependencies"]
        non_platform = breakdown["non_platform_crates"]
        multi = breakdown["multi_package_unproved_failures"]
        lines += [
            "",
            "### Compatibility by dependency graph and platform",
            "",
            "| Slice | Total | Unproved accepted | Proved accepted |",
            "|---|---:|---:|---:|",
            f"| Dependency-free (`1` imported package) | {dep_free['total']} | {dep_free['unproved_accepted']} | {dep_free['proved_accepted']} |",
            f"| With dependencies (`>1` imported packages) | {with_deps['total']} | {with_deps['unproved_accepted']} | {with_deps['proved_accepted']} |",
            f"| Non-platform (excluding `windows*`) | {non_platform['total']} | {non_platform['unproved_accepted']} | {non_platform['proved_accepted']} |",
            "",
            f"- Multi-package unproved failures: {multi['total']}; without a root-package blocker: {multi['without_root_blocker']}.",
            f"- The only accepted crate with dependencies: {', '.join(with_deps['unproved_accepted_crates']) or 'none'}.",
        ]
    buckets = summary.get("buckets", {})
    if buckets:
        lines += [
            "",
            "### Published buckets",
            "",
            "| Bucket | Total | Unproved accepted | Proved accepted |",
            "|---|---:|---:|---:|",
        ]
        for key, label in [
            ("unchanged", "unchanged"),
            ("automatically_adapted", "automatically adapted"),
            ("manually_ported", "manually ported"),
        ]:
            item = buckets.get(key, {})
            lines.append(
                f"| {label} | {item.get('total', 0)} | {item.get('unproved_accepted', 0)} | {item.get('proved_accepted', 0)} |"
            )
    lines += [
        "",
        "### Unproved blocker categories (crates affected)",
        "",
        "| Category | Crates |",
        "|---|---:|",
    ]
    for category, count in summary["blocker_categories"].items():
        lines.append(f"| `{category}` | {count} |")
    lines += ["", "### Proved blocker categories (crates affected)", "", "| Category | Crates |", "|---|---:|"]
    for category, count in summary.get("proved_blocker_categories", {}).items():
        lines.append(f"| `{category}` | {count} |")
    lines += ["", "### Packages blocking most crates", "", "| Package | Crates | Samples |", "|---|---:|---|"]
    for item in summary["blocked_crates_by_package"][:30]:
        lines.append(
            f"| `{item['package']}` | {item['crates']} | {', '.join(item['samples'])} |"
        )
    lines += [
        "",
        "## Matrix",
        "",
        "| Crate | Version | Deps | Unproved | Unproved blockers | Proved | Proved blockers |",
        "|---|---|---:|---|---|---|---|",
    ]
    for row in rows:
        imp = row.get("import", {})
        deps = imp.get("packages", "—") if imp.get("status") == "ok" else "—"
        unproved = row.get("unproved", {})
        proved = row.get("proved", {})
        categories = ", ".join(unproved.get("categories", [])) or "—"
        proved_categories = ", ".join(proved.get("categories", [])) or "—"
        lines.append(
            f"| `{row['crate']}` | {row['version']} | {deps} | "
            f"{unproved.get('status', imp.get('status', '—'))} | {categories} | "
            f"{proved.get('status', '—')} | {proved_categories} |"
        )
    lines.append("")
    return "\n".join(lines)
