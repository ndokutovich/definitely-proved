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
  "assets/rounded-div-cover.png",
  "assets/rounded-div-error-map.png",
  "assets/lost-bit.png",
  "assets/proof-domain.png",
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
  "favicon.svg",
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
for (const marker of ["ARTICLES &amp; EXPERIMENTS", "rounded-div", "rust-rattle-compatibility", "./contributing/", "./rattle-ecosystem/", "./rattle-port-strength/"]) {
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
]) {
  check(index.includes(target), "landing page does not link " + target);
  check(catalog.includes(target.replace("articles/", "./")), "articles catalog does not link " + target);
  const linked = fs.readFileSync(path.join(root, target, "index.html"), "utf8");
  check(linked.includes("assets/site.css"), target + " missing shared CSS");
  check(linked.includes('href="../../articles/"'), target + " does not link the articles catalog");
}
check(article.includes("assets/rounded-div-cover.png"), "article missing cover image");
check(article.includes("29") && article.includes("85"), "rounded-div article missing updated registry count");
check(article.includes("What comes next?"), "rounded-div article missing next section");

const articleMarkers = {
  "articles/rust-rattle-compatibility/index.html": [
    "How much of the Rust ecosystem can Rattle compile today?",
    "300/300",
    "55 compiled unproved",
    "33 also passed the proved build",
    "16 more unproved-accepted",
    "Independent Rattle ports",
    "port-crosswalk.md",
    "Rattle Compatibility Index",
    "unsized-type",
    "union-unsupported",
    "serde_core",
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
    "29",
    "85 recorded properties",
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
    "dp strength", "compile_error", "mutants rejected by proof checking", "Not an exhaustive score",
  ],
  "articles/rattle-ecosystem/index.html": [
    "A week of Rattle: 900 repositories, 78 ports, and what is actually proved",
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
    "check-contribution --diff-base",
  ],
};
for (const [file, markers] of Object.entries(articleMarkers)) {
  const content = fs.readFileSync(path.join(root, file), "utf8");
  for (const marker of markers) {
    check(content.includes(marker), file + " missing marker: " + marker);
  }
}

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
