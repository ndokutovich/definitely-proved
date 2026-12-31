const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..", "site");
const core = require(path.join(root, "articles", "rounded-div", "demo-core.js"));

function check(condition, message) {
  if (!condition) throw new Error(message);
}

const files = [
  "index.html",
  "assets/site.css",
  "assets/syntax.js",
  "assets/rounded-div-cover.png",
  "assets/rounded-div-error-map.png",
  "assets/lost-bit.png",
  "assets/proof-domain.png",
  "assets/discount-cover.png",
  "assets/discount-contract-space.png",
  "assets/discount-schedules-by-price.png",
  "articles/index.html",
  "articles/rounded-div/index.html",
  "articles/rounded-div/demo-core.js",
  "articles/rounded-div/error-map.js",
  "articles/rounded-div/bit-demo.js",
  "articles/rust-rattle-compatibility/index.html",
  "articles/adaptation-rules/index.html",
  "articles/contract-strength/index.html",
  "articles/check-locked/index.html",
  "articles/kani-vs-rattle/index.html",
  "articles/rattle-ledger/index.html",
  "articles/contributing/index.html",
  "articles/contributing/index.ru.html",
  "articles/rattle-ecosystem/index.html",
  "articles/rattle-ecosystem/index.ru.html",
  "articles/rattle-port-strength/index.html",
  "articles/rattle-port-strength/index.ru.html",
  "articles/rattle-proof-stability/index.html",
  "articles/rattle-proof-stability/index.ru.html",
  "articles/rattle-beginners-proofs/index.html",
  "articles/rattle-beginners-proofs/index.ru.html",
  "articles/rattle-beginners-first-proof/index.html",
  "articles/rattle-beginners-first-proof/index.ru.html",
  "articles/rattle-beginners-symbols/index.html",
  "articles/rattle-beginners-symbols/index.ru.html",
  "articles/rattle-beginners-wrong-proof/index.html",
  "articles/rattle-beginners-wrong-proof/index.ru.html",
  "articles/clamp-contract-audit/index.html",
  "articles/clamp-contract-audit/index.ru.html",
  "articles/discount-contract-audit/index.html",
  "articles/discount-contract-audit/index.ru.html",
  "articles/rust-rattle-compatibility/medium.html",
  "articles/rust-rattle-compatibility/medium.ru.html",
  "articles/discount-contract-audit/medium.html",
  "articles/discount-contract-audit/medium.ru.html",
  "articles/discount-contract-audit/medium/en/table-1.png",
  "articles/discount-contract-audit/medium/en/table-2.png",
  "articles/discount-contract-audit/medium/ru/table-1.png",
  "articles/discount-contract-audit/medium/ru/table-2.png",
  "favicon.svg",
  "metrics.json",
  "compat/index.html",
  "compat/compat.css",
  "compat/compat.js",
  "compat/compat-data.js",
];
for (const file of files) {
  const full = path.join(root, file);
  check(fs.existsSync(full), "missing site file: " + file);
  check(fs.statSync(full).size > 0, "empty site file: " + file);
}

function htmlFiles(dir, prefix = "") {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? prefix + "/" + entry.name : entry.name;
    if (entry.isDirectory()) out.push(...htmlFiles(path.join(dir, entry.name), rel));
    else if (entry.name.endsWith(".html")) out.push(rel);
  }
  return out;
}

const pages = htmlFiles(root);
for (const rel of pages) {
  const html = fs.readFileSync(path.join(root, rel), "utf8");
  const match = html.match(/<link rel="icon" type="image\/svg\+xml" href="([^"]+)">/);
  check(match, rel + " missing SVG favicon link");
  const resolved = path.resolve(path.dirname(path.join(root, rel)), match[1]);
  check(fs.existsSync(resolved), rel + " favicon link does not resolve: " + match[1]);
}

const stats = core.analyzeMap();
check(stats.nonzeroPairs === 65280, "unexpected pair count: " + stats.nonzeroPairs);
check(stats.wrongOriginal === 8128, "unexpected original error count: " + stats.wrongOriginal);
check(stats.wrongFixed === 0, "fixed formula has errors: " + stats.wrongFixed);

const small = core.compute(128, 129);
check(small.original === 0 && small.fixed === 1 && small.expected === 1, "u8 128/129 mismatch");
check(small.shifted === 0 && small.r === 128, "u8 shift mismatch");

const large = core.compute(2147483648, 2147483649);
check(large.original === 0 && large.fixed === 1 && large.expected === 1, "u32 boundary mismatch");
check(core.compute(0, 0).valid === false, "divisor 0 should be invalid");
check(core.bits8(128).join("") === "10000000", "bits8(128) mismatch");

const article = fs.readFileSync(path.join(root, "articles", "rounded-div", "index.html"), "utf8");
for (const marker of [
  'id="error-map"',
  'assets/rounded-div-error-map.png',
  'assets/lost-bit.png',
  'assets/proof-domain.png',
  'id="bit-cells"',
  'id="bit-step"',
  "https://github.com/KSXGitHub/rounded-div/pull/35",
  "contracts/rounded-div/repro",
  "spikes/rounded-div-fix",
  "all six unsigned integer types",
]) {
  check(article.includes(marker), "article missing marker: " + marker);
}

const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
check(index.includes("articles/rounded-div/"), "landing page does not link the case study");
check(index.includes("assets/site.css"), "landing page does not load shared CSS");
check(index.includes("assets/rounded-div-cover.png"), "landing page missing cover image");
check(index.includes("compat/"), "landing page does not link the compatibility index");
check(index.includes('id="articles"'), "landing page missing articles section");
check(index.includes('href="articles/"'), "landing page does not link the articles catalog");

const catalog = fs.readFileSync(path.join(root, "articles", "index.html"), "utf8");
for (const marker of ["ARTICLES &amp; EXPERIMENTS", "rounded-div", "rust-rattle-compatibility", "./contributing/", "./rattle-ecosystem/", "./rattle-port-strength/", "./rattle-proof-stability/", "./rattle-beginners-proofs/", "./rattle-beginners-first-proof/", "./rattle-beginners-symbols/", "./rattle-beginners-wrong-proof/"]) {
  check(catalog.includes(marker), "articles catalog missing marker: " + marker);
}
for (const target of [
  "articles/rounded-div/",
  "articles/rust-rattle-compatibility/",
  "articles/adaptation-rules/",
  "articles/contract-strength/",
  "articles/check-locked/",
  "articles/kani-vs-rattle/",
  "articles/rattle-ledger/",
  "articles/rattle-proof-stability/",
  "articles/rattle-beginners-proofs/",
  "articles/rattle-beginners-first-proof/",
  "articles/rattle-beginners-symbols/",
  "articles/rattle-beginners-wrong-proof/",
  "articles/clamp-contract-audit/",
  "articles/discount-contract-audit/",
]) {
  check(index.includes(target), "landing page does not link " + target);
  check(catalog.includes(target.replace("articles/", "./")), "articles catalog does not link " + target);
  const linked = fs.readFileSync(path.join(root, target, "index.html"), "utf8");
  check(linked.includes("assets/site.css"), target + " missing shared CSS");
  check(linked.includes('href="../../articles/"'), target + " does not link the articles catalog");
}
check(article.includes("assets/rounded-div-cover.png"), "article missing cover image");
check(article.includes("8,128") && article.includes("65,280"), "rounded-div article missing static case-study metrics");
check(article.includes("What comes next?"), "rounded-div article missing next section");

const articleMarkers = {
  "articles/rust-rattle-compatibility/index.html": [
    "Can Anthropic’s Rattle Actually Use Rust Libraries? We Tested 300 Crates",
    "300/300",
    "Try it yourself",
    "issues/new",
    "55 compiled unproved",
    "33 also passed the proved build",
    "16 more unproved-accepted",
    "Independent Rattle ports",
    "port-crosswalk.md",
    "Rattle Compatibility Index",
    "unsized-type",
    "union-unsupported",
    "futures-core",
    "const_eval = True",
  ],
  "articles/adaptation-rules/index.html": [
    "71",
    "55 unchanged + 16 adapted",
    "34",
    "10",
    "serde_core",
    "lazy-static-const-init-heap",
    "thread-local-explicit-null-buckets",
    "pin-project-lite-drop-bound",
    "foldhash-cell-and-function-entropy",
  ],
  "articles/contract-strength/index.html": [
    "rattle-budget",
    "return 0",
    "capped_rounded_share",
    "verify.json",
    "102 actions",
    "8 actions",
  ],
  "articles/check-locked/index.html": [
    "dp check --locked",
    "attested",
    "replay",
    "21/30",
    "29/30",
    "133/16,180",
    "33/16,183",
    "L0",
    "L6",
  ],
  "articles/kani-vs-rattle/index.html": [
    "Kani",
    "Rattle",
    "20/26",
    "MODEL_CHECKED",
    "PROVED",
    "L5",
    "L6",
  ],
  "articles/rattle-ledger/index.html": [
    "rattle-ledger 0.1.0",
    "Cash + Expense = Payable + Revenue",
    "post_payment",
    "settle_payable",
    "reverse_payment",
    "theorem_verified",
    "no universal invariant",
  ],
  "articles/contributing/index.html": [
    "How to contribute a contract",
    "dp check-contribution",
    "--replay-rattle",
    "--replay-kani",
    "human_review.required",
    "definitely-proved-contributor",
    "CONTRIBUTING.md",
  ],
  "articles/rattle-port-strength/index.html": [
    "We rebuilt nine formally verified Rattle libraries. Then we tried to break their specifications.",
    "third-party ports rebuilt and probed", "18/18", "adler2-rattle", "utf8parse-rattle",
    "dp strength", "compile_error", "semantic mutants failed proof checking", "Equivalent controls",
    "Not an exhaustive score",
  ],
  "articles/discount-contract-audit/index.html": [
    "We Formally Verified the Wrong Function",
    "Seven contracts, three implementations, and 2⁹⁹ valid ways to calculate a discount.",
    "MUTATIONS STRENGTHENED",
    "NO_AMBIGUITY_FOUND_IN_SAMPLE",
    "G_wrong_exact",
    "Write and break the proof yourself",
    "dp audit benchmarks/discount-contract-audit/variants/alternative_F --json",
    "grind_qf",
    "plans/shared-plan.json",
    "discount-cover.png",
    "discount-contract-space.png",
    "discount-schedules-by-price.png",
    "benchmarks/discount-contract-audit",
    "Faisal Haque",
    "Keith Hughes",
    "assets/syntax.js",
  ],
  "articles/clamp-contract-audit/index.html": [
    "We Improved Our Mutation Score and Lost a Formal Guarantee",
    "five predefined semantic mutations",
    "dp diff",
    "MUTATIONS WEAKENED",
    "MUTATIONS UNCHANGED",
    "NOT_EVALUATED",
    "10/10",
    "11/15",
    "12/15",
    "15/15",
    "definition_sha256",
    "value_42_bypasses_clamping",
    "Independent Python witness replay",
    "benchmarks/clamp-contract-audit",
    "assets/syntax.js",
  ],
  "articles/rattle-proof-stability/index.html": [
    "How Well Do Formal Proofs Survive Refactoring? We Tested Nine Rattle Ports",
    "verifier_confirmed",
    "candidate",
    "witness_confidence",
    "dp strength",
    "equivalent control",
    "five of those nine pairs",
    "Output from our original byteorder experiment",
    "plans/byteorder.json",
    "is not",
    "published with this article",
    "dp strength rattle-ledger-core --rattle-dir",
  ],
  "articles/rattle-beginners-proofs/index.html": [
    "What Is a Proof? A Rattle Guide for Absolute Beginners",
    "Bounded model checking",
    "What a proof does NOT promise",
    "counterexample",
    "A small Rattle example",
    "theorem_verified",
    "What this gives you",
    "rattle-beginners-first-proof",
  ],
  "articles/rattle-beginners-first-proof/index.html": [
    "Your First Rattle Proof: Code, Contract, and Specification",
    "contracts/clamp",
    "requires { low ≤ high }",
    "theorem_verified",
    "Rattle for Beginners · Part 2",
  ],
  "articles/rattle-beginners-symbols/index.html": [
    "AnTT for Beginners: Overview, Symbols, and Proof Methods",
    "What AnTT is and why Rattle uses it",
    "U+2261",
    "logical AND",
    "&lt;ℤ",
    "◌+◌",
    "What kinds of proofs exist",
    "Structural induction",
    "below-append",
    "assets/syntax.js",
    "rattle-beginners-first-proof",
    "rattle-beginners-wrong-proof",
  ],
  "articles/rattle-beginners-wrong-proof/index.html": [
    "Your First Weak Contract: When a Broken Implementation Passes Verification",
    "requires { low ≤ high }",
    "ensures { low ≤ result }",
    "survived",
    "equivalent control",
    "dp strength contracts/clamp --rattle-dir",
    "contracts/clamp/strength.json",
    "inside_returns_low",
    "counterexample",
    "assets/syntax.js",
    "contract-strength",
  ],
  "articles/rattle-ecosystem/index.html": [
    "A week of Rattle: 900 repositories, 78 port candidates, and what is actually proved",
    "Distinct coverage layers",
    "Unchanged build acceptance",
    "Automatically adapted build",
    "Total unproved accepted",
    "purposeful relevance sample",
    "State of Rattle Ecosystem",
    "contract-quality rubric",
    "78/300",
    "23 catalogs discovered and parsed",
    "0 detected axiom markers",
    "6 accepted, 18 tested and failed, 54 not run",
    "596",
    "port-crosswalk.md",
    "Production 3-tier stack",
    "--diff-base",
    "port-strength",
  ],
};
for (const [file, markers] of Object.entries(articleMarkers)) {
  const content = fs.readFileSync(path.join(root, file), "utf8");
  for (const marker of markers) {
    check(content.includes(marker), file + " missing marker: " + marker);
  }
}

const mediumBase = "https://ndokutovich.github.io/definitely-proved/";
for (const [file, canonical, lang, titleMarker] of [
  [
    "articles/rust-rattle-compatibility/medium.html",
    mediumBase + "articles/rust-rattle-compatibility/",
    "en",
    "We Tested 300 Crates",
  ],
  [
    "articles/rust-rattle-compatibility/medium.ru.html",
    mediumBase + "articles/rust-rattle-compatibility/index.ru.html",
    "ru",
    "300",
  ],
]) {
  const medium = fs.readFileSync(path.join(root, file), "utf8");
  check(medium.includes('name="robots" content="noindex"'), file + " is missing noindex");
  check(medium.includes(`rel="canonical" href="${canonical}"`), file + " canonical is wrong");
  check(medium.includes(titleMarker), file + " missing title marker: " + titleMarker);
  check(medium.includes("55 compiled unchanged") || medium.includes("55"), file + " missing subtitle baseline");
  check(!/<table\b/i.test(medium), file + " still contains a table");
  check(!/<nav\b/i.test(medium) && !medium.includes("topbar") && !medium.includes("cta-row"), file + " contains site navigation");
  check(!medium.includes("tok-"), file + " still contains syntax-highlight spans");
  check(!/127\.0\.0\.1|localhost/.test(medium), file + " contains a local server URL");
  const images = [...medium.matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]);
  check(images.length === 5, file + " expected 5 table images, found " + images.length);
  for (const src of images) {
    check(
      src.startsWith(mediumBase + "articles/rust-rattle-compatibility/medium/" + lang + "/table-") && src.endsWith(".png"),
      file + " image URL is not absolute or has wrong lang: " + src
    );
    const local = path.join(root, src.slice(mediumBase.length));
    check(fs.existsSync(local), file + " missing image file: " + src);
  }
}
{
  const source = fs.readFileSync(path.join(root, "articles/rust-rattle-compatibility/index.html"), "utf8");
  check(source.includes("Can Anthropic") && source.includes("We Tested 300 Crates"), "compatibility article title is stale");
  check(source.includes("55 compiled unchanged. Another 16 needed automated adaptations."), "compatibility subtitle is missing");
  check(source.includes("Definitely Proved is developed with AI coding agents."), "compatibility disclosure is missing");
  const ru = fs.readFileSync(path.join(root, "articles/rust-rattle-compatibility/index.ru.html"), "utf8");
  check(ru.includes("Rattle") && ru.includes("300"), "compatibility RU title is missing");
}

const noMainQuestionBlock = new Set([
  "articles/discount-contract-audit/index.html",
  "articles/discount-contract-audit/index.ru.html",
]);
for (const rel of pages.filter((p) => p.startsWith("articles/") && p.endsWith("index.html") && p !== "articles/index.html")) {
  if (noMainQuestionBlock.has(rel)) continue;
  const html = fs.readFileSync(path.join(root, rel), "utf8");
  check(html.includes('<p class="note"><strong>Main question:</strong>'), rel + " missing Main question block");
}
for (const rel of pages.filter((p) => p.startsWith("articles/") && p.endsWith("index.ru.html") && p !== "articles/index.ru.html")) {
  if (noMainQuestionBlock.has(rel)) continue;
  const html = fs.readFileSync(path.join(root, rel), "utf8");
  check(html.includes('<p class="note"><strong>\u0413\u043b\u0430\u0432\u043d\u044b\u0439 \u0432\u043e\u043f\u0440\u043e\u0441:</strong>'), rel + " missing RU main-question block");
}

for (const [file, canonical, lang, titleMarker] of [
  [
    "articles/discount-contract-audit/medium.html",
    mediumBase + "articles/discount-contract-audit/",
    "en",
    "We Formally Verified the Wrong Function",
  ],
  [
    "articles/discount-contract-audit/medium.ru.html",
    mediumBase + "articles/discount-contract-audit/index.ru.html",
    "ru",
    "\u041c\u044b \u0434\u043e\u043a\u0430\u0437\u0430\u043b\u0438 \u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u043e\u0441\u0442\u044c \u0444\u0443\u043d\u043a\u0446\u0438\u0438 \u0441 \u043e\u0448\u0438\u0431\u043a\u043e\u0439",
  ],
]) {
  const medium = fs.readFileSync(path.join(root, file), "utf8");
  check(medium.includes('name="robots" content="noindex"'), file + " is missing noindex");
  check(medium.includes(`rel="canonical" href="${canonical}"`), file + " canonical is wrong");
  check(medium.includes(titleMarker), file + " missing title marker: " + titleMarker);
  check(!/<table\b/i.test(medium), file + " still contains a table");
  check(!/<nav\b/i.test(medium) && !medium.includes("topbar") && !medium.includes("cta-row"), file + " contains site navigation");
  check(!medium.includes("tok-"), file + " still contains syntax-highlight spans");
  check(!/127\.0\.0\.1|localhost/.test(medium), file + " contains a local server URL");
  const images = [...medium.matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]);
  check(images.length === 5, file + " expected 5 images (cover, two charts, and two tables) found " + images.length);
  for (const src of images) {
    check(src.startsWith(mediumBase), file + " image URL is not absolute: " + src);
    const local = path.join(root, src.slice(mediumBase.length));
    check(fs.existsSync(local), file + " missing image file: " + src);
    if (src.includes("/medium/" + lang + "/table-")) {
      check(src.endsWith(".png"), file + " table image is not PNG: " + src);
    }
  }
}

// One source for dynamic site counters, derived from the registry and benchmark JSON.
const { computeMetrics } = require("./site-metrics.js");
const metricsText = fs.readFileSync(path.join(root, "metrics.json"), "utf8");
check(metricsText === JSON.stringify(computeMetrics(), null, 2) + "\n", "site/metrics.json is stale; run node scripts/site-metrics.js --write");
const metrics = JSON.parse(metricsText);
const checkLockedEn = fs.readFileSync(path.join(root, "articles", "check-locked", "index.html"), "utf8");
const checkLockedRu = fs.readFileSync(path.join(root, "articles", "check-locked", "index.ru.html"), "utf8");
check(checkLockedEn.includes(`<b>${metrics.registry.packages}</b>`), "check-locked EN registry package count is stale");
check(checkLockedRu.includes(`<b>${metrics.registry.packages}</b>`), "check-locked RU registry package count is stale");
check(checkLockedEn.includes(`${metrics.registry.properties} properties`), "check-locked EN property count is stale");
check(checkLockedRu.includes(`${metrics.registry.properties} \u0441\u0432\u043e\u0439\u0441\u0442\u0432`), "check-locked RU property count is stale");
check(checkLockedEn.includes("21/30") && checkLockedEn.includes("33/16,183"), "check-locked EN lost the 2026-12-22 historical snapshot");
check(checkLockedRu.includes("21/30") && checkLockedRu.includes("33/16 183"), "check-locked RU lost the 2026-12-22 historical snapshot");
const ecoEn = fs.readFileSync(path.join(root, "articles", "rattle-ecosystem", "index.html"), "utf8");
const ecoRu = fs.readFileSync(path.join(root, "articles", "rattle-ecosystem", "index.ru.html"), "utf8");
check(ecoEn.includes(`${metrics.registry.packages} registry packages / ${metrics.registry.properties} recorded properties`), "ecosystem EN registry snapshot is stale");
check(ecoRu.includes(`${metrics.registry.packages} \u043f\u0430\u043a\u0435\u0442\u043e\u0432 \u0440\u0435\u0435\u0441\u0442\u0440\u0430 / ${metrics.registry.properties} \u0437\u0430\u043f\u0438\u0441\u0430\u043d\u043d\u044b\u0445 \u0441\u0432\u043e\u0439\u0441\u0442\u0432`), "ecosystem RU registry snapshot is stale");
check(ecoEn.includes(`${metrics.ports.candidate_crates}/300`) && ecoRu.includes(`${metrics.ports.candidate_crates}/300`), "ecosystem port-candidate count is stale");
const compatEn = fs.readFileSync(path.join(root, "articles", "rust-rattle-compatibility", "index.html"), "utf8");
const compatRu = fs.readFileSync(path.join(root, "articles", "rust-rattle-compatibility", "index.ru.html"), "utf8");
for (const [name, html] of [["compat EN", compatEn], ["compat RU", compatRu]]) {
  for (const value of [metrics.compatibility.unproved_total, metrics.compatibility.proved_total, metrics.compatibility.dependency_free_total, metrics.compatibility.with_dependencies_total]) {
    check(html.includes(String(value)), `${name} lost benchmark metric ${value}`);
  }
}
const version = fs.readFileSync(path.join(__dirname, "..", "tools", "dp", "Cargo.toml"), "utf8").match(/^version\s*=\s*"([^"]+)"/m);
check(version, "cannot read CLI version from tools/dp/Cargo.toml");
check(checkLockedEn.includes(`dp-v${version[1]}`) && checkLockedRu.includes(`dp-v${version[1]}`), "check-locked action/registry pin does not match the CLI version");

const compat = fs.readFileSync(path.join(root, "compat", "index.html"), "utf8");
for (const marker of ["id=\"summary-cards\"", "id=\"breakdown-cards\"", "id=\"compat-rows\"", "compat-data.js", "compat.js"]) {
  check(compat.includes(marker), "compat page missing marker: " + marker);
}
const compatData = fs.readFileSync(path.join(root, "compat", "compat-data.js"), "utf8");
check(compatData.includes("RATTLE_COMPAT_DATA"), "compat-data.js missing RATTLE_COMPAT_DATA");
check(compatData.includes('"schema": "definitely-proved.compat-benchmark.v1"') || compatData.includes('"schema":"definitely-proved.compat-benchmark.v1"'), "compat-data.js missing schema");

console.log(
  "SITE_OK site files=" + files.length +
  " u8_original_wrong=" + stats.wrongOriginal +
  " u8_fixed_wrong=" + stats.wrongFixed
);
