(function () {
  "use strict";

  const locale = window.RATTLE_COMPAT_LOCALE || {};
  const label = (key, fallback) => locale[key] || fallback;
  const statusLabel = (status) =>
    status === "not_run"
      ? "—"
      : (locale.status && locale.status[status]) || status;
  const template = (key, fallback, values) =>
    Object.entries(values).reduce(
      (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
      label(key, fallback)
    );

  const data = window.RATTLE_COMPAT_DATA;
  if (!data || !Array.isArray(data.crates)) {
    document.body.insertAdjacentHTML(
      "afterbegin",
      `<p class="note">${escapeHtml(label("missingData", "Compatibility data is missing. Regenerate compat-data.js."))}</p>`
    );
    return;
  }

  const summary = data.summary || {};
  const rows = data.crates.map((row) => {
    const imp = row.import || {};
    const unproved = row.unproved || {};
    const proved = row.proved || {};
    const importStatus = imp.status || "unknown";
    const unprovedStatus = unproved.status || (importStatus === "ok" ? "not_run" : importStatus);
    const provedStatus = proved.status || "not_run";
    const categories = unproved.categories || [];
    const provedCategories = proved.categories || [];
    const packages = unproved.packages || [];
    return {
      crate: row.crate,
      version: row.version,
      deps: imp.status === "ok" ? String(imp.packages ?? "") : "—",
      ownStatus: unprovedStatus,
      provedStatus,
      categories,
      provedCategories,
      packages,
      search: [
        row.crate,
        row.version,
        unprovedStatus,
        provedStatus,
        ...categories,
        ...provedCategories,
        ...packages,
      ]
        .join(" ")
        .toLowerCase(),
    };
  });

  function pill(status) {
    return `<span class="compat-pill ${escapeAttr(status)}">${escapeHtml(statusLabel(status))}</span>`;
  }

  function tags(items) {
    if (!items.length) return '<span class="note">—</span>';
    return `<div class="compat-tags">${items
      .map((item) => `<span class="compat-tag">${escapeHtml(item)}</span>`)
      .join("")}</div>`;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function escapeAttr(value) {
    return String(value).replace(/[^a-zA-Z0-9_-]/g, "_");
  }

  const scoreboard = summary.scoreboard || null;
  const cards = scoreboard
    ? [
        [label("cratesSurveyed", "Crates surveyed"), scoreboard.benchmark_size, ""],
        [label("unprovedTotal", "Unproved accepted (total)"), `${scoreboard.unproved_accepted_total}/${scoreboard.benchmark_size}`, "good"],
        [label("provedAccepted", "Proved accepted"), `${scoreboard.proved_accepted_total}/${scoreboard.benchmark_size}`, "warn"],
        [label("dependencyBuilds", "Dependency builds accepted"), `${scoreboard.dependency_builds_unproved_accepted}`, "good"],
      ]
    : [
        [label("cratesTested", "Crates tested"), summary.total ?? rows.length, ""],
        [label("dependenciesResolved", "Dependencies resolved"), `${summary.import_ok ?? 0}/${summary.total ?? rows.length}`, "good"],
        [label("unprovedBuild", "Unproved build accepted"), `${summary.unproved_accepted ?? 0}/${summary.total ?? rows.length}`, "good"],
        [label("provedBuild", "Proved build accepted"), `${summary.proved_accepted ?? 0}/${summary.total ?? rows.length}`, "warn"],
      ];
  document.getElementById("summary-cards").innerHTML = cards
    .map(
      ([label, value, tone]) =>
        `<div class="compat-stat ${tone}"><b>${escapeHtml(value)}</b><span>${escapeHtml(label)}</span></div>`
    )
    .join("");

  const breakdown = summary.breakdown;
  const breakdownEl = document.getElementById("breakdown-cards");
  if (scoreboard && breakdownEl) {
    const extra = [
      [label("unchangedUnproved", "Unchanged unproved"), `${scoreboard.unchanged_unproved_accepted}/${scoreboard.benchmark_size}`, "good"],
      [label("adaptedUnproved", "Adapted unproved"), `${scoreboard.automatically_adapted_unproved_accepted}`, "warn"],
      [label("manuallyPorted", "Manually ported"), `${scoreboard.manually_ported_unproved_accepted}`, ""],
      [label("apiCalls", "Verified API calls"), `${scoreboard.api_calls_verified}`, "good"],
    ];
    breakdownEl.innerHTML = extra
      .map(
        ([label, value, tone]) =>
          `<div class="compat-stat ${tone}"><b>${escapeHtml(value)}</b><span>${escapeHtml(label)}</span></div>`
      )
      .join("");
  } else if (breakdown && breakdownEl) {
    const depFree = breakdown.dependency_free;
    const withDeps = breakdown.with_dependencies;
    const nonPlatform = breakdown.non_platform_crates;
    const multi = breakdown.multi_package_unproved_failures;
    const extra = [
      [label("depFreeUnproved", "Dependency-free unproved"), `${depFree.unproved_accepted}/${depFree.total}`, "good"],
      [label("withDepsUnproved", "With dependencies unproved"), `${withDeps.unproved_accepted}/${withDeps.total}`, "bad"],
      [label("nonPlatformProved", "Non-platform proved"), `${nonPlatform.proved_accepted}/${nonPlatform.total}`, "warn"],
      [label("depOnlyBlockers", "Dependency-only blockers"), `${multi.without_root_blocker}/${multi.total}`, "warn"],
    ];
    breakdownEl.innerHTML = extra
      .map(
        ([label, value, tone]) =>
          `<div class="compat-stat ${tone}"><b>${escapeHtml(value)}</b><span>${escapeHtml(label)}</span></div>`
      )
      .join("");
  }

  const filterDefs = [
    ["all", label("filterAll", "All")],
    ["accepted", label("filterAccepted", "Unproved accepted")],
    ["proved", label("filterProved", "Proved accepted")],
    ["failed", label("filterFailed", "Failed")],
    ["timeout", label("filterTimeout", "Timeout")],
    ["blocked", label("filterBlocked", "Blocked / import")],
  ];
  let activeFilter = "all";
  const filtersEl = document.getElementById("status-filters");
  filtersEl.innerHTML = filterDefs
    .map(
      ([key, label]) =>
        `<button type="button" class="btn${key === activeFilter ? " active" : ""}" data-filter="${key}">${label}</button>`
    )
    .join("");

  function matchesFilter(row, filter) {
    if (filter === "all") return true;
    if (filter === "accepted") return row.ownStatus === "accepted";
    if (filter === "proved") return row.provedStatus === "accepted";
    if (filter === "failed") return row.ownStatus === "failed";
    if (filter === "timeout") return row.ownStatus === "timeout";
    if (filter === "blocked") {
      return ["blocked", "import_error", "import_timeout"].includes(row.ownStatus);
    }
    return true;
  }

  const searchEl = document.getElementById("search");
  const rowsEl = document.getElementById("compat-rows");
  const countEl = document.getElementById("result-count");

  function render() {
    const query = searchEl.value.trim().toLowerCase();
    const filtered = rows.filter(
      (row) => matchesFilter(row, activeFilter) && (!query || row.search.includes(query))
    );
    countEl.textContent = template("showingTemplate", "Showing {shown} of {total} crates.", {
      shown: filtered.length,
      total: rows.length,
    });
    if (!filtered.length) {
      rowsEl.innerHTML = `<tr><td colspan="8" class="compat-empty">${escapeHtml(label("empty", "No crates match this filter."))}</td></tr>`;
      return;
    }
    rowsEl.innerHTML = filtered
      .map((row) => {
        const href = `https://crates.io/crates/${encodeURIComponent(row.crate)}/${encodeURIComponent(row.version)}`;
        return `<tr>
          <td><a href="${href}" rel="noopener">${escapeHtml(row.crate)}</a></td>
          <td><code>${escapeHtml(row.version)}</code></td>
          <td>${escapeHtml(row.deps)}</td>
          <td>${pill(row.ownStatus)}</td>
          <td>${tags(row.categories)}</td>
          <td>${pill(row.provedStatus)}</td>
          <td>${tags(row.provedCategories)}</td>
          <td>${tags(row.packages)}</td>
        </tr>`;
      })
      .join("");
  }

  filtersEl.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-filter]");
    if (!button) return;
    activeFilter = button.dataset.filter;
    for (const item of filtersEl.querySelectorAll("button[data-filter]")) {
      item.classList.toggle("active", item === button);
    }
    render();
  });
  searchEl.addEventListener("input", render);

  const generated = document.getElementById("compat-generated");
  if (generated) {
    generated.textContent = template(
      "generatedTemplate",
      "Snapshot generated {date} · Rattle commit {commit}",
      { date: data.generated_at || "unknown", commit: data.rattle_commit || "unknown" }
    );
  }
  render();
})();
