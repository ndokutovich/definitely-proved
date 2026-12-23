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
  "articles/rounded-div/index.html",
  "articles/rounded-div/demo-core.js",
  "articles/rounded-div/error-map.js",
  "articles/rounded-div/bit-demo.js",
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
check(article.includes("assets/rounded-div-cover.png"), "article missing cover image");

const compat = fs.readFileSync(path.join(root, "compat", "index.html"), "utf8");
for (const marker of ["id=\"summary-cards\"", "id=\"compat-rows\"", "compat-data.js", "compat.js"]) {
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
