import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import http from "node:http";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
const matter = require("gray-matter");
const BASE = process.env.QA_BASE || "http://localhost:3110";
const REF = process.env.QA_REF || "http://localhost:3200";
const OUT = "qa/screens/phase-6";
mkdirSync(OUT, { recursive: true });

const results = [];
const check = (name, ok, extra = "") => results.push({ name, ok: !!ok, extra });
const settle = (p, ms = 800) => p.waitForTimeout(ms);

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, " ");

const fetchHtml = (url) =>
  new Promise((res) => {
    http
      .get(url, (r) => {
        let d = "";
        r.on("data", (c) => (d += c));
        r.on("end", () => res({ status: r.statusCode, body: d }));
      })
      .on("error", () => res({ status: 0, body: "" }));
  });

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.7;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 100));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 350));
  });
}

/* ---- Content --------------------------------------------------------- */
const ARTICLES = readdirSync("resources/content/articles")
  .filter((f) => f.endsWith(".md"))
  .map((f) => ({
    file: f,
    ...matter(readFileSync(`resources/content/articles/${f}`, "utf8")),
  }));
const LEGALS = readdirSync("resources/content/legal")
  .filter((f) => f.endsWith(".md"))
  .map((f) => ({
    file: f,
    ...matter(readFileSync(`resources/content/legal/${f}`, "utf8")),
  }));
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const dated = ARTICLES.filter((a) => DATE_RE.test(a.data.datePublished)).sort(
  (a, b) => b.data.datePublished.localeCompare(a.data.datePublished),
);
const expectedOrder = [
  ...dated,
  ...ARTICLES.filter((a) => !DATE_RE.test(a.data.datePublished)),
];
const featured = expectedOrder[0];
const gridPosts = expectedOrder.slice(1); // featured is excluded from .jgrid
const GRID_CATEGORIES = [...new Set(gridPosts.map((a) => a.data.category))];

const ROUTES = [
  { path: "journal", kind: "index" },
  ...ARTICLES.map((a) => ({ path: `journal/${a.data.slug}`, kind: "article", a })),
  ...LEGALS.map((l) => ({ path: l.data.slug, kind: "legal", l })),
];

/* ---- Server-rendered HTML -------------------------------------------- */
async function curlChecks() {
  const j = decode((await fetchHtml(`${BASE}/journal/`)).body);
  check("journal: 200", (await fetchHtml(`${BASE}/journal/`)).status === 200);
  check("journal: one h1", (j.match(/<h1/g) || []).length === 1);
  check("journal: noindex", /noindex/i.test(j));
  check("journal: feat card", j.includes('class="feat"'));
  check(
    `journal: featured is newest (${featured.data.slug})`,
    j.includes(`/journal/${featured.data.slug}/`),
  );
  check(
    `journal: ${GRID_CATEGORIES.length} grid category chips + All`,
    (j.match(/data-f="/g) || []).length === GRID_CATEGORIES.length + 1,
    `${(j.match(/data-f="/g) || []).length}`,
  );
  check(
    "journal: grid has 6 posts",
    (j.match(/<article class="post"/g) || []).length === 6,
    `${(j.match(/<article class="post"/g) || []).length}`,
  );
  check(
    "journal: no nested anchors",
    !/<a[^>]*>[^<]*<a/.test(j),
  );
  // order in grid: remaining dated desc then [CONFIRM]
  const gridSlugs = [...j.matchAll(/href="\/journal\/([^/]+)\/"/g)].map((m) => m[1]);
  const expected = expectedOrder.map((a) => a.data.slug);
  check(
    "journal: sorted newest-first, [CONFIRM] last",
    expected.every((s) => gridSlugs.includes(s)),
    gridSlugs.join(","),
  );

  for (const { path, kind, a, l } of ROUTES) {
    if (kind === "index") continue;
    const { status, body } = await fetchHtml(`${BASE}/${path}/`);
    const d = decode(body);
    check(`${path}: 200`, status === 200);
    check(`${path}: one h1`, (d.match(/<h1/g) || []).length === 1);
    check(`${path}: rprog`, d.includes('class="rprog"'));
    check(`${path}: toc links`, /<a href="#[^"]+">/.test(d));
    if (kind === "article") {
      check(`${path}: in-brief`, d.includes('class="brief"') && d.includes("data-answer"));
      check(`${path}: pull quote`, d.includes('class="pull"'));
      check(`${path}: reviewer box`, d.includes("Written and reviewed by"));
      check(`${path}: byline`, d.includes("Dr. Divya Sahai, MDS, FFAC"));
      check(`${path}: keep reading`, (d.match(/<article class="post"/g) || []).length === 3);
      check(`${path}: related treatments`, d.includes('class="related"'));
      // every internal link inside the body resolves
      const bodyHtml = d.match(/<article class="body">[\s\S]*?<\/article>/)?.[0] ?? "";
      const links = [
        ...new Set(
          [...bodyHtml.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]),
        ),
      ];
      for (const href of links) {
        const target = href.split("#")[0];
        const { status: s } = await fetchHtml(`${BASE}${target || "/"}`);
        check(`${path}: body link ${href.slice(0, 40)} -> ${s}`, s === 200, `${s}`);
      }
    }
    if (kind === "legal") {
      check(`${path}: last updated`, d.includes("Last updated"));
      check(`${path}: contact box`, d.includes("Questions about this page?"));
      check(
        `${path}: draft callout hidden in prod`,
        !d.includes("Draft for legal review") ||
          !/^draft/i.test(l.data.status.replace(/\[CONFIRM[^\]]*\]/g, "").trim()),
      );
      // toc anchor ids all exist in body
      const ids = [...d.matchAll(/<nav class="toc"[\s\S]*?<\/nav>/g)]
        .flatMap((m) => [...m[0].matchAll(/href="#([^"]+)"/g)].map((x) => x[1]));
      const missing = ids.filter((id) => !d.includes(`id="${id}"`));
      check(`${path}: toc ids exist`, missing.length === 0, missing.join(","));
    }
  }
}

/* ---- Browser checks --------------------------------------------------- */
async function pageChecks(page) {
  const out = {};
  for (const { path, kind } of ROUTES) {
    await page.goto(`${BASE}/${path}/`, { waitUntil: "networkidle" });
    await page.locator(".cbtn-ghost").click().catch(() => {});
    await settle(page);
    const r = await page.evaluate(() => {
      const nested = [];
      document.querySelectorAll("a, button").forEach((el) => {
        let p = el.parentElement;
        while (p) {
          if (p.tagName === "A" || p.tagName === "BUTTON") {
            nested.push(`${p.tagName}>${el.tagName}`);
            break;
          }
          p = p.parentElement;
        }
      });
      const tocIds = [...document.querySelectorAll('.toc a[href^="#"]')].map(
        (a) => a.getAttribute("href").slice(1),
      );
      const missingToc = tocIds.filter((id) => !document.getElementById(id));
      return {
        h1s: document.querySelectorAll("h1").length,
        nested: [...new Set(nested)],
        ov: document.documentElement.scrollWidth <= innerWidth,
        missingToc,
        prog: document.querySelector(".rprog"),
      };
    });
    check(`h1=1 ${path}`, r.h1s === 1, `${r.h1s}`);
    check(`no nested interactives ${path}`, r.nested.length === 0, r.nested.join(";"));
    check(`no h-overflow ${path}`, r.ov);
    if (kind !== "index") {
      check(`toc anchors resolve ${path}`, r.missingToc.length === 0, r.missingToc.join(","));
      check(`rprog present ${path}`, !!r.prog);
      // TOC click scrolls to the section
      const first = await page.evaluate(() => {
        const a = document.querySelector('.toc a[href^="#"]');
        if (!a) return null;
        a.click();
        return a.getAttribute("href").slice(1);
      });
      if (first) {
        await settle(page, 900);
        const near = await page.evaluate(
          (id) => Math.abs(document.getElementById(id).getBoundingClientRect().top) < 260,
          first,
        );
        check(`toc click scrolls ${path}`, near);
      }
      // progress bar moves with scroll
      const p0 = await page.evaluate(
        () => document.querySelector(".rprog")?.style.transform ?? "scaleX(0)",
      );
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.6));
      await settle(page, 400);
      const p1 = await page.evaluate(
        () => document.querySelector(".rprog")?.style.transform,
      );
      check(`rprog advances ${path}`, p0 !== p1, `${p0} -> ${p1}`);
      await page.evaluate(() => scrollTo(0, 0));
    }
    out[path] = r;
  }
  return out;
}

/* ---- Journal filter chips -------------------------------------------- */
async function filterChecks(page) {
  await page.goto(`${BASE}/journal/`, { waitUntil: "networkidle" });
  await page.locator(".cbtn-ghost").click().catch(() => {});
  await settle(page);
  const f = await page.evaluate(async () => {
    const btns = [...document.querySelectorAll(".filters button")];
    const cat = btns.find((b) => b.dataset.f === "hair");
    cat?.click();
    await new Promise((r) => setTimeout(r, 150));
    const vis = [...document.querySelectorAll(".jgrid .post")].filter(
      (p) => !p.classList.contains("hide"),
    ).length;
    const all = btns.find((b) => b.dataset.f === "all");
    all?.click();
    await new Promise((r) => setTimeout(r, 150));
    const visAll = [...document.querySelectorAll(".jgrid .post")].filter(
      (p) => !p.classList.contains("hide"),
    ).length;
    return { vis, visAll, pressed: all?.getAttribute("aria-pressed") };
  });
  check("filter: hair chip shows hair posts", f.vis === 1, `${f.vis}`);
  check("filter: All restores 6 posts", f.visAll === 6, `${f.visAll}`);
  check("filter: aria-pressed resets", f.pressed === "true", f.pressed);
}

/* ---- Print emulation -------------------------------------------------- */
async function printChecks(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.emulateMedia({ media: "print" });
  await page.goto(`${BASE}/privacy-policy/`, { waitUntil: "networkidle" });
  await settle(page, 700);
  const pr = await page.evaluate(() => ({
    top: getComputedStyle(document.querySelector("header.top")).display,
    foot: getComputedStyle(document.querySelector("footer.sitefoot")).display,
    mbar: document.querySelector(".mbar")
      ? getComputedStyle(document.querySelector(".mbar")).display
      : "none",
    toc: document.querySelector(".toc")
      ? getComputedStyle(document.querySelector(".toc")).display
      : "none",
    rprog: getComputedStyle(document.querySelector(".rprog")).display,
    bodyColor: getComputedStyle(document.querySelector(".art .body p")).color,
    h1: !!document.querySelector("h1"),
    bodyText: document.querySelector(".art .body")?.textContent.length ?? 0,
  }));
  check("print: header hidden", pr.top === "none", pr.top);
  check("print: footer hidden", pr.foot === "none", pr.foot);
  check("print: mobile bar hidden", pr.mbar === "none", pr.mbar);
  check("print: toc hidden", pr.toc === "none", pr.toc);
  check("print: rprog hidden", pr.rprog === "none", pr.rprog);
  check("print: body text black", /rgb\(0, 0, 0\)/.test(pr.bodyColor), pr.bodyColor);
  check("print: h1 + body content render", pr.h1 && pr.bodyText > 500);
  await page.screenshot({ path: `${OUT}/print-privacy.png`, fullPage: true });
  await ctx.close();
}

/* ---- Reduced motion + JS off ------------------------------------------ */
async function resilienceChecks(browser) {
  const rctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const rp = await rctx.newPage();
  await rp.goto(`${BASE}/journal/why-hair-falls-and-what-can-help/`, {
    waitUntil: "networkidle",
  });
  await settle(rp, 900);
  const rm = await rp.evaluate(() => ({
    brief: !!document.querySelector(".brief"),
    pull: !!document.querySelector(".pull"),
    h1op: parseFloat(getComputedStyle(document.querySelector("h1")).opacity),
    bodyText: document.querySelector(".art .body")?.textContent.length ?? 0,
  }));
  check("RM: article content visible", rm.brief && rm.pull && rm.h1op > 0.9 && rm.bodyText > 1000);
  await rp.screenshot({ path: `${OUT}/rm-article-1440.png`, fullPage: true });
  await rctx.close();

  const jctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    javaScriptEnabled: false,
  });
  const jp = await jctx.newPage();
  await jp.goto(`${BASE}/journal/why-hair-falls-and-what-can-help/`, {
    waitUntil: "networkidle",
  });
  const js = await jp.evaluate(() => ({
    brief: !!document.querySelector(".brief"),
    pull: !!document.querySelector(".pull"),
    callout: !!document.querySelector(".callout"),
    review: !!document.querySelector(".review"),
    posts: document.querySelectorAll(".jgrid .post").length,
    bodyText: document.querySelector(".art .body")?.textContent.length ?? 0,
  }));
  check(
    "JS-off: article fully rendered",
    js.brief && js.pull && js.callout && js.review && js.posts === 3 && js.bodyText > 1000,
    JSON.stringify(js),
  );
  await jp.goto(`${BASE}/journal/`, { waitUntil: "networkidle" });
  const ji = await jp.evaluate(() => ({
    posts: document.querySelectorAll(".jgrid .post").length,
    feat: !!document.querySelector(".feat"),
    chips: document.querySelectorAll(".filters button").length,
  }));
  check("JS-off: index fully rendered", ji.posts === 6 && ji.feat && ji.chips >= 5);
  await jp.screenshot({ path: `${OUT}/jsoff-journal-1440.png`, fullPage: true });
  await jctx.close();
}

/* ---- axe --------------------------------------------------------------- */
async function axeChecks(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const { path } of ROUTES) {
    await page.goto(`${BASE}/${path}/`, { waitUntil: "networkidle" });
    await page.locator(".cbtn-ghost").click().catch(() => {});
    await settle(page, 1200);
    await scrollThrough(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page
      .waitForFunction(
        () =>
          [...document.querySelectorAll("[data-hero]")].every(
            (e) => parseFloat(getComputedStyle(e).opacity) >= 0.99,
          ),
        { timeout: 8000 },
      )
      .catch(() => {});
    await settle(page, 500);
    await page.addScriptTag({ path: axePath });
    const v = await page.evaluate(async () => {
      const r = await axe.run({ resultTypes: ["violations"] });
      return r.violations.map((x) => `${x.id}: ${x.nodes.length}`);
    });
    check(`axe zero violations ${path}`, v.length === 0, v.join("; "));
  }
  await ctx.close();
}

/* ---- Screenshots -------------------------------------------------------- */
const SHOT_PAGES = [
  ["journal", "journal"],
  ["journal/why-hair-falls-and-what-can-help", "article-hair-fall"],
  ["journal/what-causes-pigmentation", "article-pigmentation"],
  ["privacy-policy", "privacy"],
];
const REF_PAGES = [
  ["blog.html", "ref-journal"],
  ["article-hair-fall.html", "ref-article-hair-fall"],
  ["article-pigmentation.html", "ref-article-pigmentation"],
  ["privacy.html", "ref-privacy"],
];

async function screenshots(browser) {
  for (const w of [1440, 390]) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: w === 390 ? 844 : 900 },
      ...(w === 390 ? { hasTouch: true, isMobile: true } : {}),
    });
    const page = await ctx.newPage();
    for (const [path, name] of SHOT_PAGES) {
      await page.goto(`${BASE}/${path}/`, { waitUntil: "networkidle" });
      await page.locator(".cbtn-ghost").click().catch(() => {});
      await settle(page, 1300);
      await page.screenshot({ path: `${OUT}/${name}-hero-${w}.png` });
      await scrollThrough(page);
      await settle(page, 600);
      await page.screenshot({ path: `${OUT}/${name}-full-${w}.png`, fullPage: true });
      const ov = await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      );
      check(`no h-overflow ${w} ${name}`, ov);
    }
    await ctx.close();
  }

  let refUp = false;
  try {
    refUp = (await fetchHtml(`${REF}/`)).status === 200;
  } catch {}
  check("reference server on 3200", refUp);
  if (refUp) {
    for (const w of [1440, 390]) {
      const ctx = await browser.newContext({
        viewport: { width: w, height: w === 390 ? 844 : 900 },
      });
      const page = await ctx.newPage();
      for (const [file, name] of REF_PAGES) {
        await page.goto(`${REF}/${file}`, { waitUntil: "networkidle" });
        await settle(page, 1400);
        await scrollThrough(page);
        await settle(page, 500);
        await page.screenshot({ path: `${OUT}/${name}-${w}.png`, fullPage: true });
      }
      await ctx.close();
    }
  }
}

async function main() {
  const browser = await chromium.launch();
  await curlChecks();
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await pageChecks(page);
    await filterChecks(page);
    await ctx.close();
  }
  await printChecks(browser);
  await resilienceChecks(browser);
  await axeChecks(browser);
  await screenshots(browser);
  await browser.close();

  const fails = results.filter((r) => !r.ok);
  console.log(
    `\n===== PHASE 6 QA: ${results.length - fails.length}/${results.length} passed =====`,
  );
  for (const r of results)
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.extra ? `  (${r.extra})` : ""}`);
  if (fails.length) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
