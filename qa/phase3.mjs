import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
const BASE = process.env.QA_BASE || "http://localhost:3100";
const REF = process.env.QA_REF || "http://localhost:3200";
const OUT = "qa/screens/phase-3";
mkdirSync(OUT, { recursive: true });

const results = [];
const check = (name, ok, extra = "") =>
  results.push({ name, ok: !!ok, extra });

const settle = async (page, ms = 900) => page.waitForTimeout(ms);

async function main() {
  const browser = await chromium.launch();

  /* ================= DESKTOP 1440 ================= */
  {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console: ${m.text()}`);
    });

    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator(".cbtn-ghost").click().catch(() => {});
    await settle(page);

    // Hero: h1, book CTA, doctor image loaded, live status text.
    const hero = await page.evaluate(() => {
      const v = (r) => r.top < innerHeight && r.bottom > 0;
      const h1 = document.querySelector("#h1")?.getBoundingClientRect();
      const doc = document.querySelector(".a-doc");
      return {
        h1: h1 && v(h1),
        docLoaded: doc ? doc.naturalWidth > 0 : false,
        status: document.querySelector(".a-info .live-t")?.textContent?.trim(),
        slats: document.querySelectorAll(".a-stage .slat").length,
        marquee: !!document.querySelector(".a-mq"),
      };
    });
    check("hero h1 visible at 1440", !!hero.h1);
    check("hero doctor image loaded", hero.docLoaded);
    check(
      "live status valid",
      /Open now|Opens today|Closed now|Open daily/.test(hero.status || ""),
      hero.status,
    );
    check("7 hero slats", hero.slats === 7, `${hero.slats}`);
    check("marquee present", hero.marquee);

    await page.screenshot({ path: `${OUT}/hero-1440.png` });

    // Statement word light-up.
    await page.evaluate(() =>
      document.querySelector("#stmt")?.scrollIntoView({ block: "center" }),
    );
    await settle(page, 1200);
    const lit1 = await page.evaluate(() => ({
      armed: document.querySelector(".wlight")?.classList.contains("armed"),
      on: document.querySelectorAll(".wlight .w.on").length,
      total: document.querySelectorAll(".wlight .w").length,
    }));
    check("statement armed", lit1.armed);
    check(
      "statement words lighting",
      lit1.on > 0 && lit1.on <= lit1.total,
      `${lit1.on}/${lit1.total}`,
    );
    await page.screenshot({ path: `${OUT}/statement-1440.png` });

    // Bento + why.
    await page.evaluate(() =>
      document.querySelector(".why")?.scrollIntoView(),
    );
    await settle(page);
    const bx = await page.evaluate(() => ({
      n: document.querySelectorAll(".bx").length,
      doc: document
        .querySelector(".b8")
        ?.textContent?.includes("Every plan is made by a"),
      chk: document
        .querySelector(".b1")
        ?.textContent?.includes("Checking below the surface"),
    }));
    check(
      "8 bento tiles (doctor-led + checking split)",
      bx.n === 8 && bx.doc && bx.chk,
      JSON.stringify(bx),
    );
    await page.screenshot({ path: `${OUT}/why-1440.png` });

    // Treatments pinned horizontal scroll.
    await page.evaluate(() =>
      document.querySelector("#treatments")?.scrollIntoView(),
    );
    await settle(page);
    const trBefore = await page.evaluate(
      () => document.querySelector("#hzTrack")?.style.transform || "",
    );
    // wheel through the pinned region
    for (let i = 0; i < 10; i++) {
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(90);
    }
    await settle(page);
    const trAfter = await page.evaluate(() => ({
      transform: document.querySelector("#hzTrack")?.style.transform || "",
      no: document.querySelector("#hzNo")?.textContent,
      bar: document.querySelector("#hzBar")?.style.transform,
    }));
    check(
      "treatments track translates on pin",
      /-?\d+/.test(trAfter.transform) && trAfter.transform !== trBefore,
      `${trBefore} -> ${trAfter.transform}`,
    );
    check("hz counter advances", trAfter.no !== "01", trAfter.no);
    await page.screenshot({ path: `${OUT}/treatments-mid-1440.png` });
    // finish the pinned region
    for (let i = 0; i < 14; i++) {
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(60);
    }
    await settle(page);
    const trEnd = await page.evaluate(
      () => document.querySelector("#hzNo")?.textContent,
    );
    check("hz counter reaches 04", trEnd === "04", trEnd);
    await page.screenshot({ path: `${OUT}/treatments-end-1440.png` });

    // Concern pills.
    const pills = await page.evaluate(() => ({
      n: document.querySelectorAll(".pills a").length,
      hrefs: [...document.querySelectorAll(".pills a")].every((a) =>
        a.getAttribute("href")?.startsWith("/treatments/"),
      ),
    }));
    check("9 concern pills -> treatments", pills.n === 9 && pills.hrefs, `${pills.n}`);

    // Doctor pinned chapters.
    await page.evaluate(() =>
      document.querySelector("#doctor")?.scrollIntoView(),
    );
    await settle(page);
    for (let i = 0; i < 8; i++) {
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(80);
    }
    const dr = await page.evaluate(() => ({
      on: document.querySelectorAll(".ds.on").length,
      onIdx: [...document.querySelectorAll(".ds")].findIndex((d) =>
        d.classList.contains("on"),
      ),
      no: document.querySelector("#drNo")?.textContent,
    }));
    check("doctor chapter switches", dr.onIdx > 0 && dr.on === 1, JSON.stringify(dr));
    await page.screenshot({ path: `${OUT}/doctor-1440.png` });

    // Continue to clinic mosaic.
    for (let i = 0; i < 10; i++) {
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(60);
    }
    await settle(page);
    await page.screenshot({ path: `${OUT}/clinic-1440.png` });

    // Journey draw + steps.
    await page.evaluate(() =>
      document.querySelector(".jr")?.scrollIntoView({ block: "center" }),
    );
    await settle(page);
    const jr = await page.evaluate(() => ({
      dash: document.querySelector("#jrDraw")?.style.strokeDashoffset,
      steps: document.querySelectorAll(".jstep").length,
      on: document.querySelectorAll(".jstep.on").length,
    }));
    check("6 journey steps", jr.steps === 6, `${jr.steps}`);
    check("journey steps light", jr.on > 0, `${jr.on} on, dash=${jr.dash}`);
    await page.screenshot({ path: `${OUT}/journey-1440.png` });

    // Journal: 3 posts.
    const posts = await page.evaluate(() => ({
      n: document.querySelectorAll(".post").length,
      links: [...document.querySelectorAll(".post a")].filter((a) =>
        a.getAttribute("href")?.startsWith("/journal/"),
      ).length,
      imgs: [...document.querySelectorAll(".post img")].filter(
        (i) => i.naturalWidth > 0,
      ).length,
    }));
    check("3 journal posts w/ imgs+links", posts.n === 3 && posts.imgs >= 3 && posts.links >= 3, JSON.stringify(posts));
    await page.evaluate(() =>
      document.querySelector(".lib")?.scrollIntoView(),
    );
    await settle(page);
    await page.screenshot({ path: `${OUT}/journal-1440.png` });

    // FAQ: 5 details, native toggle.
    await page.evaluate(() =>
      document.querySelector(".faq")?.scrollIntoView(),
    );
    await settle(page);
    const faq = await page.evaluate(() => {
      const ds = [...document.querySelectorAll("#qas details.qa")];
      if (ds.length !== 5) return { n: ds.length };
      const s = ds[0].querySelector("summary");
      s.click();
      const open = ds[0].open;
      s.click();
      return { n: ds.length, toggleWorks: open && !ds[0].open };
    });
    check("5 FAQ details, native toggle", faq.n === 5 && faq.toggleWorks, JSON.stringify(faq));
    await page.screenshot({ path: `${OUT}/faq-1440.png` });

    // Map facade -> iframe on click.
    await page.evaluate(() =>
      document.querySelector(".mapsec")?.scrollIntoView({ block: "center" }),
    );
    await settle(page);
    const mapBefore = await page.locator(".map-facade iframe").count();
    await page.locator(".mf-btn button, .mf-btn").first().click();
    await page.waitForSelector(".map-facade iframe", { timeout: 5000 });
    const mapSrc = await page
      .locator(".map-facade iframe")
      .getAttribute("src");
    check(
      "map facade -> iframe on click",
      mapBefore === 0 && /google\.com\/maps/.test(mapSrc || ""),
      mapSrc?.slice(0, 60),
    );
    await page.screenshot({ path: `${OUT}/map-1440.png` });

    // CTA canvas.
    await page.evaluate(() =>
      document.querySelector(".cta")?.scrollIntoView({ block: "center" }),
    );
    await settle(page);
    const cta = await page.evaluate(() => {
      const c = document.querySelector(".cta canvas");
      return c ? { w: c.width, h: c.height } : null;
    });
    check("cta canvas live", !!cta && cta.w > 0, JSON.stringify(cta));
    await page.screenshot({ path: `${OUT}/cta-1440.png` });

    // Full page.
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page, 400);
    await page.screenshot({ path: `${OUT}/full-1440.png`, fullPage: true });

    // Motion health: slow scroll, then fast jump — nothing stuck.
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page, 600);
    const H = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < H; y += 200) {
      await page.mouse.wheel(0, 200);
      await page.waitForTimeout(45);
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await settle(page, 1600);
    const stuck = await page.evaluate(() => {
      const skip = (el) =>
        el.closest(".a-mq, .a-stage, #hzTrack, .hz-bar, canvas, .marq, .map-facade iframe");
      const bad = [];
      document
        .querySelectorAll(
          ".wlight .w, .bx, .post, .qa, .pills li, .jstep, .cg, .dr-text > *, .visit-card, .map-card, .cta h2, .cta p, .cta .magnet-wrap, .panel",
        )
        .forEach((el) => {
          const cs = getComputedStyle(el);
          if (parseFloat(cs.opacity) < 0.98 && !skip(el))
            bad.push(`${el.className} op=${cs.opacity}`);
        });
      return bad;
    });
    check("no element stuck mid-animation", stuck.length === 0, stuck.slice(0, 4).join("; "));

    // Nested interactives on the page.
    const nested = await page.evaluate(() => {
      const bad = [];
      document.querySelectorAll("a, button").forEach((el) => {
        let p = el.parentElement;
        while (p) {
          if (p.tagName === "A" || p.tagName === "BUTTON") {
            bad.push(`${p.tagName}>${el.tagName}: ${(el.textContent || "").trim().slice(0, 24)}`);
            break;
          }
          p = p.parentElement;
        }
      });
      return bad;
    });
    check("no nested interactives", nested.length === 0, nested.slice(0, 3).join("; "));

    // No horizontal overflow at desktop.
    const ov = await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    );
    check("no horizontal overflow 1440", ov);

    // axe — wait for hero entrance + cookie banner exit to settle first.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page
      .waitForFunction(
        () => {
          const e = document.querySelector(".a-cr");
          return !e || parseFloat(getComputedStyle(e).opacity) >= 0.99;
        },
        { timeout: 8000 },
      )
      .catch(() => {});
    await settle(page, 1200);
    await page.addScriptTag({ path: axePath });
    const v = await page.evaluate(async () => {
      const r = await axe.run({ resultTypes: ["violations"] });
      return r.violations.map((x) => `${x.id}: ${x.nodes.length}`);
    });
    check("axe zero violations /", v.length === 0, v.join("; "));

    check("no console/page errors", errors.length === 0, errors.slice(0, 4).join(" | "));
    await ctx.close();
  }

  /* ================= TABLET 768 ================= */
  {
    const ctx = await browser.newContext({
      viewport: { width: 768, height: 1024 },
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator(".cbtn-ghost").click().catch(() => {});
    await settle(page);
    await page.screenshot({ path: `${OUT}/hero-768.png` });
    await page.screenshot({ path: `${OUT}/full-768.png`, fullPage: true });
    const ov = await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    );
    check("no horizontal overflow 768", ov);
    check("no errors 768", errors.length === 0, errors.slice(0, 3).join(" | "));
    await ctx.close();
  }

  /* ================= MOBILE 390 ================= */
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator(".cbtn-ghost").click().catch(() => {});
    await settle(page);

    // First viewport: h1, Book button, doctor's face.
    const first = await page.evaluate(() => {
      const inVp = (el) => {
        const r = el?.getBoundingClientRect();
        return r && r.top < innerHeight && r.bottom > 0;
      };
      const doc = document.querySelector(".a-doc")?.getBoundingClientRect();
      const face = doc && doc.top < innerHeight && doc.height > 0;
      const book = [...document.querySelectorAll(".heroA a, .heroA .btn")].find(
        (b) => /Book/.test(b.textContent || ""),
      );
      return {
        h1: inVp(document.querySelector("#h1")),
        book: inVp(book),
        face,
      };
    });
    check("390 first-view: h1 visible", first.h1);
    check("390 first-view: Book visible", first.book);
    check("390 first-view: doctor face", !!first.face);
    await page.screenshot({ path: `${OUT}/hero-390.png` });

    // Treatments swipe: track overflows horizontally, counter updates.
    await page.evaluate(() =>
      document.querySelector("#treatments")?.scrollIntoView(),
    );
    await settle(page, 600);
    const swipe = await page.evaluate(async () => {
      const tr = document.querySelector("#hzTrack");
      if (!tr) return null;
      const over = tr.scrollWidth > tr.clientWidth + 20;
      tr.scrollTo({ left: tr.scrollWidth, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 400));
      return {
        over,
        no: document.querySelector("#hzNo")?.textContent,
        bar: document.querySelector("#hzBar")?.style.transform,
      };
    });
    check(
      "390 treatments swipe-scrolls",
      swipe && swipe.over && swipe.no !== "01",
      JSON.stringify(swipe),
    );
    await page.screenshot({ path: `${OUT}/treatments-390.png` });

    // Full page + overflow.
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page, 400);
    await page.screenshot({ path: `${OUT}/full-390.png`, fullPage: true });
    const ov390 = await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    );
    check("no horizontal overflow 390", ov390);

    // Tap targets on visible interactives.
    const taps = await page.evaluate(() => {
      const bad = [];
      document
        .querySelectorAll("a, button, summary, [role=button]")
        .forEach((el) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          if (
            r.width === 0 ||
            r.height === 0 ||
            cs.display === "contents" ||
            cs.visibility !== "visible"
          )
            return;
          const inDoc = el.getBoundingClientRect().top < document.body.scrollHeight;
          if (!inDoc) return;
          const tag = (el.textContent || "").trim().slice(0, 22);
          if (r.height < 48 || r.width < 48)
            bad.push(`${el.tagName}.${String(el.className).slice(0, 18)} "${tag}" ${Math.round(r.width)}x${Math.round(r.height)}`);
        });
      return bad.slice(0, 8);
    });
    check("mobile tap targets >=48px", taps.length === 0, taps.join("; "));

    check("no errors 390", errors.length === 0, errors.slice(0, 3).join(" | "));
    await ctx.close();
  }

  /* ================= REDUCED MOTION ================= */
  {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator(".cbtn-ghost").click().catch(() => {});
    await settle(page);
    const rm = await page.evaluate(() => ({
      armed: document.querySelector(".wlight")?.classList.contains("armed"),
      words: document.querySelectorAll(".wlight .w").length,
      wordsOn: document.querySelectorAll(".wlight .w.on").length,
      trackX: document.querySelector("#hzTrack")?.style.transform || "none",
      stepsOn: document.querySelectorAll(".jstep.on").length,
    }));
    check(
      "RM: all words/steps visible, no pin transform",
      !rm.armed && rm.trackX === "none" && rm.stepsOn === 6,
      JSON.stringify(rm),
    );
    await page.screenshot({ path: `${OUT}/rm-hero-1440.png` });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await settle(page, 800);
    await page.screenshot({ path: `${OUT}/rm-full-1440.png`, fullPage: true });
    const rmVis = await page.evaluate(() => {
      const bad = [];
      document
        .querySelectorAll("h1,h2,p,a,.bx,.post,.qa,.jstep,.cg")
        .forEach((el) => {
          if (parseFloat(getComputedStyle(el).opacity) < 0.98)
            bad.push(el.className || el.tagName);
        });
      return [...new Set(bad)].slice(0, 5);
    });
    check("RM: nothing invisible after full scroll", rmVis.length === 0, rmVis.join("; "));
    await ctx.close();
  }

  /* ================= JS OFF ================= */
  {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      javaScriptEnabled: false,
    });
    const page = await ctx.newPage();
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const js = await page.evaluate(() => ({
      answer: document
        .querySelector(".answer-p")
        ?.textContent?.includes("doctor-led skin, hair and facial aesthetics"),
      faq: document.querySelectorAll("#qas details").length,
      fallback: document
        .querySelector(".a-info .live-t")
        ?.textContent?.includes("Open daily"),
      marquee: !!document.querySelector(".a-mq"),
      dimmed: [...document.querySelectorAll(".wlight .w")].some(
        (w) => parseFloat(getComputedStyle(w).opacity) < 0.98,
      ),
    }));
    check("JS-off: answer/faq/fallback/marquee present", js.answer && js.faq === 5 && js.fallback && js.marquee, JSON.stringify(js));
    check("JS-off: words not dimmed", !js.dimmed);
    await page.screenshot({ path: `${OUT}/jsoff-full-1440.png`, fullPage: true });
    await ctx.close();
  }

  /* ================= REFERENCE SHOTS ================= */
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const r = await page.goto(REF + "/index.html", { waitUntil: "networkidle", timeout: 15000 });
    if (r && r.ok()) {
      await settle(page, 1500);
      await page.screenshot({ path: `${OUT}/ref-hero-1440.png` });
      await page.screenshot({ path: `${OUT}/ref-full-1440.png`, fullPage: true });
      check("reference captured 1440", true);
    }
    await ctx.close();
    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p2 = await ctx2.newPage();
    const r2 = await p2.goto(REF + "/index.html", { waitUntil: "networkidle", timeout: 15000 });
    if (r2 && r2.ok()) {
      await settle(p2, 1500);
      await p2.screenshot({ path: `${OUT}/ref-hero-390.png` });
      await p2.screenshot({ path: `${OUT}/ref-full-390.png`, fullPage: true });
      check("reference captured 390", true);
    }
    const ctx3 = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    const p3 = await ctx3.newPage();
    const r3 = await p3.goto(REF + "/index.html", { waitUntil: "networkidle", timeout: 15000 });
    if (r3 && r3.ok()) {
      await settle(p3, 1500);
      await p3.screenshot({ path: `${OUT}/ref-hero-768.png` });
      check("reference captured 768", true);
    }
  } catch (e) {
    check("reference server reachable", false, String(e).slice(0, 80));
  }

  await browser.close();

  let fail = 0;
  for (const r of results) {
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.extra ? `  (${r.extra})` : ""}`);
    if (!r.ok) fail++;
  }
  console.log(`\n${results.length - fail}/${results.length} checks passed`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
