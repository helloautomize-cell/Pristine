import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import http from "node:http";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
const matter = require("gray-matter");
const BASE = process.env.QA_BASE || "http://localhost:3100";
const OUT = "qa/screens/phase-4";
mkdirSync(OUT, { recursive: true });

const results = [];
const check = (name, ok, extra = "") =>
  results.push({ name, ok: !!ok, extra });
const settle = (p, ms = 800) => p.waitForTimeout(ms);

/* Scroll through the page so scroll-triggered reveals fire, then back up. */
async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.7;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 400));
  });
}

/* ---- Load expected content from frontmatter -------------------------- */
const TDIR = "resources/content/treatments";
const treatments = readdirSync(TDIR)
  .filter((f) => f.endsWith(".md"))
  .map((f) => matter(readFileSync(path.join(TDIR, f), "utf8")).data);
const HUBS = ["skin-care", "injectables", "laser", "hair-restoration"];

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;|&rsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, " ");

const fetchHtml = (url) =>
  new Promise((res, rej) => {
    http
      .get(url, (r) => {
        let d = "";
        r.on("data", (c) => (d += c));
        r.on("end", () => res({ status: r.statusCode, body: d }));
      })
      .on("error", rej);
  });

const HEADERS = { 200: true };
const head200 = async (url) => (await fetchHtml(url)).status === 200;

/* ---- Server-rendered HTML must contain steps, risks, FAQ answers ------ */
async function curlChecks() {
  for (const t of treatments) {
    const { body } = await fetchHtml(`${BASE}/treatments/${t.slug}/`);
    const html = decode(body);
    const missing = [];
    for (const s of t.steps) if (!html.includes(s.title)) missing.push(`step:${s.title}`);
    for (const r of t.risks) if (!html.includes(r.title)) missing.push(`risk:${r.title}`);
    for (const f of t.faqs) if (!html.includes(f.a.slice(0, 60))) missing.push("faq-answer");
    check(`html has steps/risks/faq answers ${t.slug}`, missing.length === 0, missing.slice(0, 3).join("; "));
  }
}

/* ---- Per-route browser checks (all 21) -------------------------------- */
async function routeChecks(page, slug, t, isHub, groupCount) {
  await page.goto(`${BASE}/treatments/${slug}/`, { waitUntil: "networkidle" });
  await page.locator(".cbtn-ghost").click().catch(() => {});
  await settle(page);

  const r = await page.evaluate(() => {
    const ans = document.querySelector("[data-answer]");
    const words = (ans?.textContent || "").trim().split(/\s+/).length;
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
    return {
      h1s: document.querySelectorAll("h1").length,
      answerWords: ans ? words : 0,
      faqs: document.querySelectorAll("details.qa").length,
      review: !!document.querySelector(".review"),
      related: [...document.querySelectorAll(".related .tcard a")]
        .map((a) => a.getAttribute("href"))
        .filter((h) => h && h.startsWith("/")),
      toc: !!document.querySelector(".toc"),
      glance: document.querySelectorAll(".glance > div").length,
      layers: document.querySelectorAll(".lsvg .ly.on").length,
      ctrack: document.querySelectorAll(".ctrack li").length,
      steps: document.querySelectorAll(".prose .steps li, .sec .steps li").length,
      nested: [...new Set(nested)],
      ov: document.documentElement.scrollWidth <= innerWidth,
    };
  });

  const expectFaq = isHub ? Math.min(4, groupCount) : t.faqs.length;
  check(`h1=1 ${slug}`, r.h1s === 1, `${r.h1s}`);
  check(`answer>=40w ${slug}`, r.answerWords >= 40, `${r.answerWords}w`);
  check(`faq count ${slug}`, r.faqs === expectFaq, `${r.faqs}/${expectFaq}`);
  check(`reviewer box ${slug}`, r.review);
  check(`no nested interactives ${slug}`, r.nested.length === 0, r.nested.join(";"));
  check(`no h-overflow 1440 ${slug}`, r.ov);
  if (!isHub) {
    check(`toc present ${slug}`, r.toc);
    check(`4 glance tiles ${slug}`, r.glance === 4, `${r.glance}`);
    check(`steps>=3 ${slug}`, r.steps >= 3, `${r.steps}`);
    check(`course rail ${slug}`, r.ctrack === t.course.length, `${r.ctrack}/${t.course.length}`);
    const expLayers = new Set(t.layers).size;
    check(`layer diagram ${slug}`, r.layers === expLayers, `${r.layers}/${expLayers}`);
  }

  // Related/hub card links resolve.
  const links = [...new Set(r.related)].slice(0, 6);
  let bad = [];
  for (const l of links) if (!(await head200(BASE + l))) bad.push(l);
  check(`card links 200 ${slug}`, bad.length === 0, bad.join(";"));

  // TOC scroll-spy highlights the current section (treatments only).
  if (!isHub) {
    await page.evaluate(() =>
      document.querySelector("#risks")?.scrollIntoView({ block: "center" }),
    );
    await settle(page, 500);
    const spy = await page.evaluate(() => {
      const on = [...document.querySelectorAll(".toc a")].find((a) =>
        a.classList.contains("on"),
      );
      return on?.getAttribute("href");
    });
    check(`toc spy ${slug}`, spy === "#risks", spy);
  }
}

async function main() {
  const browser = await chromium.launch();

  /* Desktop checks for every route */
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    for (const t of treatments) await routeChecks(page, t.slug, t, false, 0);
    for (const slug of HUBS) {
      const groupCount = treatments.filter((t) => t.group === slug).length;
      await routeChecks(page, slug, null, true, groupCount);
    }
    await ctx.close();
  }

  /* curl-equivalent content checks */
  await curlChecks();

  /* Screenshots: 3 treatments + laser hub at 1440 and 390 */
  const shots = ["laser-hair-reduction", "dermal-fillers", "prp-gfc-therapy", "laser"];
  for (const w of [1440, 390]) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: w === 390 ? 844 : 900 },
      ...(w === 390 ? { hasTouch: true, isMobile: true } : {}),
    });
    const page = await ctx.newPage();
    for (const slug of shots) {
      await page.goto(`${BASE}/treatments/${slug}/`, { waitUntil: "networkidle" });
      await page.locator(".cbtn-ghost").click().catch(() => {});
      await settle(page, 1200);
      await page.screenshot({ path: `${OUT}/${slug}-hero-${w}.png` });
      await scrollThrough(page);
      await settle(page, 600);
      await page.screenshot({ path: `${OUT}/${slug}-full-${w}.png`, fullPage: true });
      const ov = await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      );
      check(`no h-overflow ${w} ${slug}`, ov);
    }
    await ctx.close();
  }

  /* Mobile overflow on ALL 21 routes at 390 */
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await ctx.newPage();
    for (const slug of [...treatments.map((t) => t.slug), ...HUBS]) {
      await page.goto(`${BASE}/treatments/${slug}/`, { waitUntil: "domcontentloaded" });
      await settle(page, 400);
      const ov = await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      );
      check(`no h-overflow 390 ${slug}`, ov);
    }
    await ctx.close();
  }

  /* Index page: filters + concern rows */
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/treatments/`, { waitUntil: "networkidle" });
    await page.locator(".cbtn-ghost").click().catch(() => {});
    await settle(page);
    await scrollThrough(page);
    await settle(page, 600);
    await page.screenshot({ path: `${OUT}/index-full-1440.png`, fullPage: true });
    const idx = await page.evaluate(async () => {
      const cards = [...document.querySelectorAll("#tgrid [data-g]")];
      const btns = [...document.querySelectorAll(".filters button")];
      const crows = document.querySelectorAll(".crow").length;
      const hubLinks = [...document.querySelectorAll(".hub-links a")].filter((a) =>
        /\/treatments\/(skin-care|injectables|laser|hair-restoration)\//.test(a.getAttribute("href") || ""),
      ).length;
      const btn = btns.find((b) => b.dataset.f === "laser");
      btn?.click();
      await new Promise((r) => setTimeout(r, 300));
      const visible = cards.filter((c) => !c.classList.contains("hide")).length;
      const count = document.getElementById("tcount")?.textContent || "";
      return { cards: cards.length, btns: btns.length, crows, hubLinks, visible, count };
    });
    check("index: 17 cards", idx.cards === 17, `${idx.cards}`);
    check("index: 5 filters", idx.btns === 5, `${idx.btns}`);
    check("index: laser filter -> 3 visible", idx.visible === 3, `${idx.visible}`);
    check("index: live count announces", /3/.test(idx.count), idx.count);
    check("index: 8 concern rows", idx.crows === 8, `${idx.crows}`);
    check("index: 4 hub links", idx.hubLinks === 4, `${idx.hubLinks}`);
    await ctx.close();
  }

  /* axe on one treatment + one hub */
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    for (const slug of ["laser-hair-reduction", "laser"]) {
      await page.goto(`${BASE}/treatments/${slug}/`, { waitUntil: "networkidle" });
      await page.locator(".cbtn-ghost").click().catch(() => {});
      await settle(page, 1400);
      await page.addScriptTag({ path: axePath });
      const v = await page.evaluate(async () => {
        const r = await axe.run({ resultTypes: ["violations"] });
        return r.violations.map((x) => `${x.id}: ${x.nodes.length}`);
      });
      check(`axe zero violations ${slug}`, v.length === 0, v.join("; "));
    }
    await ctx.close();
  }

  /* Reduced motion: everything visible */
  {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/treatments/laser-hair-reduction/`, {
      waitUntil: "networkidle",
    });
    await settle(page);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await settle(page, 800);
    const hidden = await page.evaluate(() => {
      const bad = [];
      document
        .querySelectorAll(".prose section, .glance > div, .tcard, .steps li, .ctrack li, .cta h2")
        .forEach((el) => {
          if (parseFloat(getComputedStyle(el).opacity) < 0.98)
            bad.push(el.className || el.tagName);
        });
      return [...new Set(bad)].slice(0, 5);
    });
    check("RM: nothing invisible after scroll", hidden.length === 0, hidden.join("; "));
    await page.screenshot({ path: `${OUT}/rm-lhr-1440.png`, fullPage: true });
    await ctx.close();
  }

  /* JS off: content fully present */
  {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      javaScriptEnabled: false,
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/treatments/laser-hair-reduction/`, {
      waitUntil: "networkidle",
    });
    const js = await page.evaluate(() => ({
      answer: !!document.querySelector("[data-answer]")?.textContent?.includes("Laser hair"),
      faq: document.querySelectorAll("details.qa").length,
      steps: document.querySelectorAll(".steps li").length,
      risks: document.querySelectorAll("ul.dots li").length,
      review: !!document.querySelector(".review"),
    }));
    check(
      "JS-off: answer/faqs/steps/risks/review",
      js.answer && js.faq >= 4 && js.steps >= 3 && js.risks >= 1 && js.review,
      JSON.stringify(js),
    );
    await page.screenshot({ path: `${OUT}/jsoff-lhr-1440.png`, fullPage: true });
    await ctx.close();
  }

  await browser.close();

  const fails = results.filter((r) => !r.ok);
  console.log(`\n===== PHASE 4 QA: ${results.length - fails.length}/${results.length} passed =====`);
  for (const r of results)
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.extra ? `  (${r.extra})` : ""}`);
  if (fails.length) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
