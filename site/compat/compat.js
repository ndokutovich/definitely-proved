(function () {
  "use strict";

  const data = window.RATTLE_COMPAT_DATA;
  if (!data || !Array.isArray(data.crates)) {
    document.body.insertAdjacentHTML(
      "afterbegin",
      '<p class="note">Compatibility data is missing. Regenerate compat-data.js.</p>'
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
    const text = status === "not_run" ? "—" : status;
    return `<span class="compat-pill ${escapeAttr(status)}">${escapeHtml(text)}</span>`;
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
        ["Crates surveyed", scoreboard.benchmark_size, ""],
        ["Unproved accepted (total)", `${scoreboard.unproved_accepted_total}/${scoreboard.benchmark_size}`, "good"],
        ["Proved accepted", `${scoreboard.proved_accepted_total}/${scoreboard.benchmark_size}`, "warn"],
        ["Dependency builds accepted", `${scoreboard.dependency_builds_unproved_accepted}`, "good"],
      ]
    : [
        ["Crates tested", summary.total ?? rows.length, ""],
        ["Dependencies resolved", `${summary.import_ok ?? 0}/${summary.total ?? rows.length}`, "good"],
        ["Unproved build accepted", `${summary.unproved_accepted ?? 0}/${summary.total ?? rows.length}`, "good"],
        ["Proved build accepted", `${summary.proved_accepted ?? 0}/${summary.total ?? rows.length}`, "warn"],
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
      ["Unchanged unproved", `${scoreboard.unchanged_unproved_accepted}/${scoreboard.benchmark_size}`, "good"],
      ["Adapted unproved", `${scoreboard.automatically_adapted_unproved_accepted}`, "warn"],
      ["Manually ported", `${scoreboard.manually_ported_unproved_accepted}`, ""],
      ["Verified API calls", `${scoreboard.api_calls_verified}`, "good"],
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
      ["Dependency-free unproved", `${depFree.unproved_accepted}/${depFree.total}`, "good"],
      ["With dependencies unproved", `${withDeps.unproved_accepted}/${withDeps.total}`, "bad"],
      ["Non-platform proved", `${nonPlatform.proved_accepted}/${nonPlatform.total}`, "warn"],
      ["Dependency-only blockers", `${multi.without_root_blocker}/${multi.total}`, "warn"],
    ];
    breakdownEl.innerHTML = extra
      .map(
        ([label, value, tone]) =>
          `<div class="compat-stat ${tone}"><b>${escapeHtml(value)}</b><span>${escapeHtml(label)}</span></div>`
      )
      .join("");
  }

  const filterDefs = [
    ["all", "All"],
    ["accepted", "Unproved accepted"],
    ["proved", "Proved accepted"],
    ["failed", "Failed"],
    ["timeout", "Timeout"],
    ["blocked", "Blocked / import"],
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
    countEl.textContent = `Showing ${filtered.length} of ${rows.length} crates.`;
    if (!filtered.length) {
      rowsEl.innerHTML = '<tr><td colspan="8" class="compat-empty">No crates match this filter.</td></tr>';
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
    generated.textContent = `Snapshot generated ${data.generated_at || "unknown"} · Rattle commit ${data.rattle_commit || "unknown"}`;
  }
  render();
})();
