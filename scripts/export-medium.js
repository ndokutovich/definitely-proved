#!/usr/bin/env node
"use strict";

// Export static site articles into Medium-import-friendly HTML.
// Medium does not support HTML tables in its editor/import, so every <table>
// is rendered to a 2x PNG with Playwright and replaced by an <img>.

const fs = require("fs");
const http = require("http");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SITE = path.join(ROOT, "site");
const ARTICLES = path.join(SITE, "articles");
const BASE_URL = (getFlag("--base-url") || "https://ndokutovich.github.io/definitely-proved").replace(/\/+$/, "");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".json": "application/json",
};

function getFlag(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : null;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_MODULE,
    "playwright",
    path.join(process.cwd(), "node_modules", "playwright"),
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch (error) {
      // try the next candidate
    }
  }
  throw new Error(
    "Playwright is not installed. Run `npm install` and `npx playwright install chromium` (or set CHROMIUM_PATH)."
  );
}

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((request, response) => {
      let pathname;
      try {
        pathname = decodeURIComponent((request.url || "/").split("?")[0]);
      } catch (error) {
        response.writeHead(400);
        response.end();
        return;
      }
      if (pathname.endsWith("/")) pathname += "index.html";
      const target = path.normalize(path.join(SITE, pathname));
      if (!target.startsWith(SITE + path.sep) && target !== SITE) {
        response.writeHead(403);
        response.end();
        return;
      }
      fs.readFile(target, (error, data) => {
        if (error) {
          response.writeHead(404);
          response.end("not found");
          return;
        }
        response.writeHead(200, { "Content-Type": MIME[path.extname(target).toLowerCase()] || "application/octet-stream" });
        response.end(data);
      });
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

function listArticlePages() {
  const slugs = fs
    .readdirSync(ARTICLES, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const pages = [];
  for (const slug of slugs) {
    for (const [lang, file] of [["en", "index.html"], ["ru", "index.ru.html"]]) {
      const full = path.join(ARTICLES, slug, file);
      if (!fs.existsSync(full)) continue;
      pages.push({ slug, lang, file, full });
    }
  }
  return pages;
}

function selectedPages() {
  const args = process.argv.slice(2);
  const positional = [];
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--base-url" || arg === "--lang") {
      i += 1;
      continue;
    }
    if (!arg.startsWith("--")) positional.push(arg);
  }
  const onlyLang = getFlag("--lang");
  const all = listArticlePages();
  const filtered = positional.length
    ? all.filter((page) => positional.includes(page.slug))
    : all;
  if (positional.length) {
    for (const slug of positional) {
      if (!all.some((page) => page.slug === slug)) {
        throw new Error(`article not found: ${slug}`);
      }
    }
  }
  return filtered.filter((page) => !onlyLang || page.lang === onlyLang);
}

function articleHasTables(page) {
  return /<table\b/i.test(fs.readFileSync(page.full, "utf8"));
}

async function exportPage(browser, baseLocal, pageInfo) {
  const { slug, lang, file } = pageInfo;
  const sourceUrl = `${baseLocal}/articles/${slug}/${file}`;
  const canonical =
    lang === "ru"
      ? `${BASE_URL}/articles/${slug}/index.ru.html`
      : `${BASE_URL}/articles/${slug}/`;
  const outHtml = path.join(ARTICLES, slug, lang === "ru" ? "medium.ru.html" : "medium.html");
  const imageDir = path.join(ARTICLES, slug, "medium", lang);

  const context = await browser.newContext({
    viewport: { width: 1200, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  try {
    await page.goto(sourceUrl, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts && document.fonts.ready);

    const tableCount = await page.evaluate(() => {
      const article = document.querySelector("article");
      if (!article) return 0;
      const tables = Array.from(article.querySelectorAll("table"));
      for (const table of tables) {
        const wrapper = document.createElement("div");
        wrapper.className = "medium-table-shot";
        wrapper.style.cssText = [
          "display:block",
          "width:100%",
          "box-sizing:border-box",
          "background:#fffdf7",
          "padding:18px 20px",
          "border:1px solid #d2cabb",
          "border-radius:8px",
        ].join(";");
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }
      return tables.length;
    });

    if (tableCount > 0) fs.mkdirSync(imageDir, { recursive: true });
    const imageUrls = [];
    for (let index = 0; index < tableCount; index += 1) {
      const imageName = `table-${index + 1}.png`;
      const imagePath = path.join(imageDir, imageName);
      await page.locator("article .medium-table-shot").nth(index).screenshot({ path: imagePath });
      imageUrls.push(`${BASE_URL}/articles/${slug}/medium/${lang}/${imageName}`);
    }

    const articleHtml = await page.evaluate(
      ({ imageUrls: urls, sourceUrl: currentUrl }) => {
        function absolute(value) {
          try {
            return new URL(value, currentUrl).href;
          } catch (error) {
            return value;
          }
        }
        const original = document.querySelector("article");
        if (!original) throw new Error("article element not found");
        const clone = original.cloneNode(true);

        clone.querySelectorAll("script").forEach((node) => node.remove());
        clone
          .querySelectorAll(".meta, .hero-stats, .cta-row")
          .forEach((node) => node.remove());

        clone.querySelectorAll("table").forEach((table, index) => {
          const headers = Array.from(table.querySelectorAll("tr:first-child th"))
            .map((cell) => cell.textContent.trim())
            .filter(Boolean);
          const figure = document.createElement("figure");
          const image = document.createElement("img");
          image.setAttribute("src", urls[index] || "");
          image.setAttribute("alt", headers.length ? `Table: ${headers.join(" | ")}` : `Table ${index + 1}`);
          figure.appendChild(image);
          const wrapper = table.closest(".medium-table-shot");
          const target = wrapper && clone.contains(wrapper) ? wrapper : table;
          target.replaceWith(figure);
        });
        clone.querySelectorAll(".medium-table-shot").forEach((node) => node.remove());
        clone.querySelectorAll(".callout").forEach((callout) => {
          const quote = document.createElement("blockquote");
          while (callout.firstChild) quote.appendChild(callout.firstChild);
          callout.replaceWith(quote);
        });
        clone.querySelectorAll(".lede, .disclosure").forEach((paragraph) => {
          const meaningful = Array.from(paragraph.childNodes).filter(
            (node) => node.nodeType !== 3 || node.textContent.trim() !== ""
          );
          if (
            meaningful.length === 1 &&
            meaningful[0].nodeType === 1 &&
            meaningful[0].tagName === "EM"
          ) {
            paragraph.removeAttribute("class");
            return;
          }
          const emphasis = document.createElement("em");
          while (paragraph.firstChild) emphasis.appendChild(paragraph.firstChild);
          paragraph.appendChild(emphasis);
          paragraph.removeAttribute("class");
        });
        clone.querySelectorAll("span[class^='tok-']").forEach((span) => {
          span.replaceWith(document.createTextNode(span.textContent));
        });
        clone.querySelectorAll("a[href]").forEach((link) => {
          const href = link.getAttribute("href");
          if (href) link.setAttribute("href", absolute(href));
        });
        clone.querySelectorAll("img[src]").forEach((image) => {
          const src = image.getAttribute("src");
          if (src) image.setAttribute("src", absolute(src));
        });
        clone.querySelectorAll("*").forEach((element) => {
          element.removeAttribute("class");
          element.removeAttribute("style");
          for (const attr of Array.from(element.attributes)) {
            if (attr.name.startsWith("data-")) element.removeAttribute(attr.name);
          }
        });
        const titleNode = original.querySelector("h1");
        const title = titleNode ? titleNode.textContent.trim() : document.title.split("\u00b7")[0].trim();
        return { title, html: clone.innerHTML.trim() };
      },
      { imageUrls, sourceUrl }
    );

    const html = `<!doctype html>
<html lang="${lang === "ru" ? "ru" : "en"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(articleHtml.title)} \u00b7 Definitely Proved</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg">
  <style>
    body { max-width: 760px; margin: 40px auto; padding: 0 20px; font-family: Georgia, "Times New Roman", serif; line-height: 1.65; color: #1c2621; background: #f3efe4; }
    h1, h2, h3 { line-height: 1.2; }
    img { max-width: 100%; height: auto; border: 1px solid #d2cabb; border-radius: 8px; }
    figure { margin: 24px 0; }
    pre { overflow-x: auto; padding: 12px; background: #fbf8ef; border: 1px solid #d2cabb; border-radius: 8px; }
    code { font-family: ui-monospace, Consolas, monospace; font-size: 0.92em; }
    blockquote { margin: 20px 0; padding: 10px 16px; border-left: 3px solid #176b46; background: #fbf3e3; }
    table { border-collapse: collapse; width: 100%; }
  </style>
</head>
<body>
<article>
${articleHtml.html}
</article>
</body>
</html>
`;
    fs.writeFileSync(outHtml, html, "utf8");
    console.log(`wrote ${path.relative(ROOT, outHtml)} (${tableCount} table image(s))`);
  } finally {
    await context.close();
  }
}

async function main() {
  const pages = selectedPages();
  const playwright = loadPlaywright();
  const executablePath = process.env.CHROMIUM_PATH || undefined;
  const browser = await playwright.chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });
  const { server, port } = await startServer();
  const baseLocal = `http://127.0.0.1:${port}`;
  try {
    for (const page of pages) {
      await exportPage(browser, baseLocal, page);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error && error.stack ? error.stack : String(error));
    process.exit(1);
  });
}

module.exports = { articleHasTables };
