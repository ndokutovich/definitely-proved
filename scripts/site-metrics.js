#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
}

function computeMetrics() {
  const index = readJson("index.json").contracts;
  const external = index.filter((entry) => !String(entry.crate || "").startsWith("rattle-"));
  const native = index.filter((entry) => String(entry.crate || "").startsWith("rattle-"));
  const propertyCount = (items) =>
    items.reduce((sum, entry) => sum + (Array.isArray(entry.properties) ? entry.properties.length : 0), 0);
  const kani = index.filter((entry) =>
    String((entry.evidence && entry.evidence.report) || "").endsWith("/out/kani.json"),
  );
  const results = readJson("benchmarks/rust-rattle-compatibility/results.json");
  const adapted = readJson("benchmarks/rust-rattle-compatibility/adapted-results.json");
  const scoreboard = results.summary.scoreboard;
  const adaptedSummary = adapted.summary;
  const ports = readJson("benchmarks/rust-rattle-compatibility/port-crosswalk.json").summary;
  return {
    schema: "definitely-proved.site-metrics.v1",
    registry: {
      packages: index.length,
      external_packages: external.length,
      rattle_native_packages: native.length,
      properties: propertyCount(index),
      external_properties: propertyCount(external),
      rattle_native_properties: propertyCount(native),
      kani_packages: kani.length,
      kani_crates: new Set(kani.map((entry) => entry.crate)).size,
    },
    compatibility: {
      top_crates: scoreboard.benchmark_size,
      unchanged_unproved: scoreboard.unchanged_unproved_accepted,
      adapted_unproved: scoreboard.automatically_adapted_unproved_accepted,
      unproved_total: scoreboard.unproved_accepted_total,
      proved_total: scoreboard.proved_accepted_total,
      adapted_proved: adaptedSummary.proved_accepted,
      dependency_free_total: results.summary.breakdown.dependency_free.total,
      dependency_free_unproved: results.summary.breakdown.dependency_free.unproved_accepted,
      with_dependencies_total: results.summary.breakdown.with_dependencies.total,
      with_dependencies_unproved: results.summary.breakdown.with_dependencies.unproved_accepted,
      multi_package_failures: results.summary.breakdown.multi_package_unproved_failures.total,
      multi_package_without_root_blocker: results.summary.breakdown.multi_package_unproved_failures.without_root_blocker,
      api_calls_verified: scoreboard.api_calls_verified,
    },
    ports: {
      candidate_crates: ports.ported_crates,
      candidate_repositories: ports.port_repositories,
      candidate_owners: ports.port_owners,
      proved_accepted: ports.proved_accepted_with_ports,
      proved_failed: ports.proved_failed_with_ports,
      proved_not_run: ports.proved_not_run_with_ports,
      unproved_accepted: ports.unproved_accepted_with_ports,
      blocked: ports.ported_but_blocked_in_import,
      candidate_only: ports.candidate_crates,
    },
  };
}

if (require.main === module) {
  const text = JSON.stringify(computeMetrics(), null, 2) + "\n";
  const target = path.join(root, "site", "metrics.json");
  if (process.argv.includes("--write")) {
    fs.writeFileSync(target, text);
    console.log("wrote site/metrics.json");
  } else if (process.argv.includes("--check")) {
    const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
    if (current !== text) {
      console.error("site/metrics.json is stale; run node scripts/site-metrics.js --write");
      process.exit(1);
    }
    console.log("METRICS_OK");
  } else {
    process.stdout.write(text);
  }
}

module.exports = { computeMetrics };
