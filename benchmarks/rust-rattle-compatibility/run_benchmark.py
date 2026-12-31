#!/usr/bin/env python3
"""Reproduce the Rust -> Rattle compatibility benchmark on Linux/WSL.

Reads the fixed crate list from crates-300.json, imports each crate with `dp import`,
builds the generated Bazel target with a pinned Rattle checkout, classifies failures
with `dp import --diagnose-log`, and writes results.json + results.md.
"""

import argparse
import concurrent.futures
import datetime
import json
import pathlib
import shutil
import subprocess
import sys
import time

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DEFAULT_CRATES = HERE / "crates-300.json"
DEFAULT_RESULTS = HERE / "results.json"
DEFAULT_MARKDOWN = HERE / "results.md"
DEFAULT_WORK = ROOT / "out" / "compat-benchmark"
DEFAULT_DP = ROOT / "target" / "debug" / "dp"
DEFAULT_TIMEOUT = 120
DEFAULT_WORKERS = 2
EXIT_TIMEOUT = 124


def run_import(dp: str, spec: str, out_dir: pathlib.Path, proved: bool, timeout: int, adapt: bool = False) -> dict:
    args = [dp, "import", spec, "--out", str(out_dir), "--json"]
    if proved:
        args.append("--proved")
    if adapt:
        args.append("--adapt")
    started = time.monotonic()
    try:
        proc = subprocess.run(
            args, cwd=str(ROOT), capture_output=True, text=True, encoding="utf-8",
            errors="replace", timeout=timeout,
        )
    except subprocess.TimeoutExpired:
        return {"status": "import_timeout", "seconds": round(time.monotonic() - started, 1)}
    seconds = round(time.monotonic() - started, 1)
    if proc.returncode != 0:
        return {
            "status": "import_error",
            "seconds": seconds,
            "error": (proc.stderr or proc.stdout).strip()[-2000:],
        }
    report_path = out_dir / "import-report.json"
    if not report_path.is_file():
        return {"status": "import_error", "seconds": seconds, "error": "missing import-report.json"}
    report = json.loads(report_path.read_text(encoding="utf-8"))
    return {"status": "ok", "seconds": seconds, "report": report}


def classify_log(dp: str, log_path: pathlib.Path) -> list:
    if not log_path.is_file():
        return []
    proc = subprocess.run(
        [dp, "import", "--diagnose-log", str(log_path), "--json"],
        cwd=str(ROOT), capture_output=True, text=True, encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0:
        return []
    try:
        return json.loads(proc.stdout)
    except json.JSONDecodeError:
        return []


def run_build(bazel: str, rattle_dir: str, disk_cache: str, workdir: pathlib.Path,
              report: dict, timeout: int) -> dict:
    root = report["root"]
    target = f"//{root['dir']}:{root['target']}"
    log_path = workdir / "build.log"
    cmd = [bazel, "build", f"--override_module=rattle={rattle_dir}"]
    if disk_cache:
        cmd.append(f"--disk_cache={disk_cache}")
    cmd.append(target)
    started = time.monotonic()
    status = "failed"
    exit_code = None
    try:
        with open(log_path, "w", encoding="utf-8", errors="replace") as log:
            proc = subprocess.run(cmd, cwd=str(workdir), stdout=log, stderr=subprocess.STDOUT, timeout=timeout)
        exit_code = proc.returncode
        status = "accepted" if exit_code == 0 else ("timeout" if exit_code == EXIT_TIMEOUT else "failed")
    except subprocess.TimeoutExpired:
        status = "timeout"
    finally:
        subprocess.run([bazel, "clean", "--expunge"], cwd=str(workdir),
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    resolved_log = log_path.resolve()
    try:
        log_ref = str(resolved_log.relative_to(ROOT.resolve())).replace("\\", "/")
    except ValueError:
        log_ref = str(resolved_log)
    return {
        "status": status,
        "exit_code": exit_code,
        "seconds": round(time.monotonic() - started, 1),
        "log": log_ref if log_path.is_file() else None,
    }


def package_names(report: dict) -> dict:
    return {pkg["dir"]: pkg["name"] for pkg in report.get("packages", [])}


def summarize_build(report: dict, build: dict, diagnostics: list) -> dict:
    names = package_names(report)
    root_dir = report["root"]["dir"].rsplit("/", 1)[-1]
    categories = sorted({d.get("category", "other") for d in diagnostics})
    packages = sorted({names.get(d.get("package"), d.get("package") or "unknown") for d in diagnostics})
    if build["status"] == "timeout":
        categories = ["timeout"]
    elif build["status"] == "failed" and not categories:
        categories = ["unclassified"]
    return {
        "status": build["status"],
        **({"exit_code": build["exit_code"]} if build.get("exit_code") is not None else {}),
        "seconds": build["seconds"],
        "categories": categories,
        "packages": packages,
        "root_blocked": any(d.get("package") == root_dir for d in diagnostics),
        "diagnostics": diagnostics,
        "log": build.get("log"),
    }


def benchmark_crate(row: dict, args, results_dir: pathlib.Path, work_root: pathlib.Path) -> dict:
    crate, version = row["crate"], row["version"]
    result_path = results_dir / f"{crate}-{version}.json"
    if result_path.is_file() and not args.force:
        return json.loads(result_path.read_text(encoding="utf-8"))
    workdir = work_root / "workspaces" / f"{crate}-{version}"
    if workdir.exists():
        shutil.rmtree(workdir, ignore_errors=True)
    spec = f"{crate}@{version}"
    result = {"crate": crate, "version": version}
    imported = run_import(args.dp, spec, workdir, False, args.timeout, args.adapt)
    if imported["status"] != "ok":
        result["import"] = {k: imported[k] for k in imported if k != "report"}
        result_path.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
        return result
    report = imported["report"]
    resolved = sorted(
        [{"name": pkg["name"], "version": pkg["version"]} for pkg in report.get("packages", [])],
        key=lambda item: (item["name"], item["version"]),
    )
    result["import"] = {
        "status": "ok",
        "seconds": imported["seconds"],
        "packages": len(report.get("packages", [])),
        "resolved_packages": resolved,
        "adapted": bool(report.get("adapted")),
        "adaptations": report.get("adaptations", []),
        "root_blockers": report["root"].get("blockers", []),
        "root_warnings": report["root"].get("warnings", []),
        "package_blockers": {
            pkg["name"]: pkg.get("blockers", [])
            for pkg in report.get("packages", [])
            if pkg.get("blockers")
        },
    }
    if report["root"].get("blockers"):
        result["unproved"] = {"status": "blocked", "categories": ["importer_blocker"]}
        result_path.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
        return result
    build = run_build(args.bazel, args.rattle_dir, args.disk_cache, workdir, report, args.timeout)
    diagnostics = classify_log(args.dp, workdir / "build.log")
    result["unproved"] = summarize_build(report, build, diagnostics)
    if build["status"] == "accepted":
        proved_dir = work_root / "workspaces" / f"{crate}-{version}-proved"
        proved_import = run_import(args.dp, spec, proved_dir, True, args.timeout, args.adapt)
        if proved_import["status"] == "ok":
            proved_report = proved_import["report"]
            if proved_report["root"].get("blockers"):
                result["proved"] = {"status": "blocked", "categories": ["importer_blocker"]}
            else:
                proved_build = run_build(
                    args.bazel, args.rattle_dir, args.disk_cache, proved_dir, proved_report, args.timeout
                )
                proved_diagnostics = classify_log(args.dp, proved_dir / "build.log")
                result["proved"] = summarize_build(proved_report, proved_build, proved_diagnostics)
        else:
            result["proved"] = {"status": proved_import["status"], "categories": [proved_import["status"]]}
    result_path.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    return result


def load_aggregate():
    import importlib.util

    spec = importlib.util.spec_from_file_location("dp_benchmark_aggregate", HERE / "aggregate.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--crates", default=str(DEFAULT_CRATES))
    parser.add_argument("--dp", default=str(DEFAULT_DP) if DEFAULT_DP.is_file() else "dp")
    parser.add_argument("--rattle-dir", default="")
    parser.add_argument("--bazel", default="bazel")
    parser.add_argument("--disk-cache", default=str(pathlib.Path.home() / ".cache/definitely-proved/bazel-disk"))
    parser.add_argument("--work-dir", default=str(DEFAULT_WORK))
    parser.add_argument("--results-dir", default="")
    parser.add_argument("--out-json", default=str(DEFAULT_RESULTS))
    parser.add_argument("--out-md", default=str(DEFAULT_MARKDOWN))
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--workers", type=int, default=DEFAULT_WORKERS)
    parser.add_argument("--timeout", type=int, default=DEFAULT_TIMEOUT)
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--adapt", action="store_true")
    args = parser.parse_args()
    if not args.rattle_dir:
        print("--rattle-dir (or RATTLE_DIR) is required", file=sys.stderr)
        return 1
    args.rattle_dir = str(pathlib.Path(args.rattle_dir).resolve())
    work_root = pathlib.Path(args.work_dir)
    results_dir = pathlib.Path(args.results_dir) if args.results_dir else work_root / "results"
    results_dir.mkdir(parents=True, exist_ok=True)
    crates = json.loads(pathlib.Path(args.crates).read_text(encoding="utf-8"))["crates"]
    if args.limit:
        crates = crates[: args.limit]
    if args.force:
        for row in crates:
            path = results_dir / f"{row['crate']}-{row['version']}.json"
            if path.exists():
                path.unlink()
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = {pool.submit(benchmark_crate, row, args, results_dir, work_root): row for row in crates}
        for future in concurrent.futures.as_completed(futures):
            result = future.result()
            results.append(result)
            print(f"{result['crate']}@{result['version']}: "
                  f"unproved={(result.get('unproved') or {}).get('status', '-')} "
                  f"proved={(result.get('proved') or {}).get('status', '-')}", flush=True)
    results.sort(key=lambda item: (item["crate"], item["version"]))
    report = {
        "schema": "definitely-proved.compat-benchmark.v1",
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "platform": "x86_64-unknown-linux-gnu",
        "rattle_commit": "3237c1496bb7566637d2bacf51c67d8c984d4e56",
        "variant": "automatically_adapted" if args.adapt else "unchanged",
        "method": {
            "importer": "dp import --adapt" if args.adapt else "dp import",
            "build_timeout_seconds": args.timeout,
            "crate_list": str(pathlib.Path(args.crates).resolve().relative_to(ROOT).as_posix())
            if pathlib.Path(args.crates).resolve().is_relative_to(ROOT)
            else str(args.crates),
            "classification": "dp import --diagnose-log",
        },
        "summary": load_aggregate().aggregate(results),
        "crates": results,
    }
    pathlib.Path(args.out_json).write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    pathlib.Path(args.out_md).write_text(load_aggregate().render_markdown(report), encoding="utf-8")
    print(f"wrote {args.out_json} and {args.out_md}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
