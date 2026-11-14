import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";

const require = createRequire(import.meta.url);
const BASE = process.env.QA_BASE || "http://localhost:3100";
const OUT = "qa/screens/phase-2";
mkdirSync(OUT, { recursive: true });

const results = [];
const check = (name, ok, extra = "") =>
  results.push({ name, ok: !!ok, extra });

async function main() {
  const browser = await chromium.launch();

  /* ---------- desktop 1440 ---------- */
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  const gaHits = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("request", (r) => {
    if (/googletagmanager|google-analytics|\/gtag\//.test(r.url()))
      gaHits.push(r.url());
  });

  await page.goto(BASE + "/", { waitUntil: "networkidle" });

  // cookie banner screenshot (fresh visitor)
  await page.waitForSelector(".cookie", { timeout: 5000 });
  await page.screenshot({ path: `${OUT}/cookie-banner.png` });
  check("cookie banner renders", true);

  // header top
  await page.screenshot({ path: `${OUT}/header-top.png`, clip: { x: 0, y: 0, width: 1440, height: 100 } });

  // header scrolled (shrunk)
  await page.evaluate(() => window.scrollTo(0, 300));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/header-scrolled.png`, clip: { x: 0, y: 0, width: 1440, height: 84 } });
  const h = await page.locator(".twrap").evaluate((el) => el.getBoundingClientRect().height);
  check("header shrinks to ~68px after scroll", h <= 70, `h=${h}`);

  // no GA requests before consent
  check("no GA/gtm requests before consent", gaHits.length === 0, `${gaHits.length} hits`);

  // mega menu open 1440
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.hover(".navlink >> nth=0");
  await page.waitForSelector(".mega-vp[data-state='open']", { timeout: 4000 });
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${OUT}/mega-1440.png` });

  // mega panel inside viewport
  const vpBox = await page.locator(".mega-vp").boundingBox();
  check(
    "mega panel inside viewport at 1440",
    vpBox && vpBox.x >= 0 && vpBox.x + vpBox.width <= 1440,
    vpBox ? `x=${vpBox.x} w=${vpBox.width}` : "no box",
  );

  // nested interactives check
  const nested = await page.evaluate(() => {
    const bad = [];
    document
      .querySelectorAll(".mega-vp a, .mega-vp button, .nav a, .nav button")
      .forEach((el) => {
        let p = el.parentElement;
        while (p) {
          if (p.tagName === "A" || p.tagName === "BUTTON") {
            bad.push(el.tagName + ":" + (el.textContent || "").trim().slice(0, 30));
            break;
          }
          p = p.parentElement;
        }
      });
    return bad;
  });
  check("no nested interactives", nested.length === 0, nested.join("; "));

  // keyboard: tab to Treatments, Enter opens, Esc closes + focus returns
  await page.keyboard.press("Escape");
  let focused = null;
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    focused = await page.evaluate(() => ({
      cls: document.activeElement?.className || "",
      txt: (document.activeElement?.textContent || "").trim(),
    }));
    if (focused.cls.includes("navlink")) break;
  }
  check("tab reaches Treatments nav item", focused?.cls.includes("navlink"), JSON.stringify(focused));
  await page.keyboard.press("Enter");
  await page.waitForSelector(".mega-vp[data-state='open']", { timeout: 3000 }).catch(() => {});
  const openedByKey = await page.locator(".mega-vp[data-state='open']").count();
  check("keyboard opens mega menu", openedByKey === 1);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  const back = await page.evaluate(() => ({
    cls: document.activeElement?.className || "",
    txt: (document.activeElement?.textContent || "").trim(),
    state: document.querySelector(".mega-vp")?.getAttribute("data-state"),
  }));
  check(
    "Esc closes + focus returns to trigger",
    back.cls.includes("navlink") && back.txt === "Treatments" && back.state !== "open",
    JSON.stringify(back),
  );

  // GA fires after Accept (requires GA4_ID at build)
  await page.click(".cbtn-plum");
  await page.waitForTimeout(3000);
  check("one GA request after Accept", gaHits.length >= 1, `${gaHits.length} hits`);
  const gaScript = gaHits.find((u) => u.includes("gtag/js"));
  check("gtag/js loaded after Accept", !!gaScript, gaScript || "none");

  // footer desktop
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/footer-1440.png` });
  await ctx.close();

  /* ---------- 1024 mega panel ---------- */
  const ctx2 = await browser.newContext({ viewport: { width: 1024, height: 800 } });
  const p2 = await ctx2.newPage();
  await p2.goto(BASE + "/", { waitUntil: "networkidle" });
  await p2.click(".cbtn-ghost").catch(() => {});
  await p2.hover(".navlink >> nth=0");
  await p2.waitForSelector(".mega-vp[data-state='open']", { timeout: 4000 });
  await p2.waitForTimeout(450);
  await p2.screenshot({ path: `${OUT}/mega-1024.png` });
  const box2 = await p2.locator(".mega-vp").boundingBox();
  check(
    "mega panel inside viewport at 1024",
    box2 && box2.x >= 0 && box2.x + box2.width <= 1024,
    box2 ? `x=${box2.x} w=${box2.width}` : "no box",
  );
  await ctx2.close();

  /* ---------- mobile 390 ---------- */
  const ctx3 = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const p3 = await ctx3.newPage();
  await p3.goto(BASE + "/", { waitUntil: "networkidle" });
  await p3.click(".cbtn-ghost").catch(() => {});
  await p3.waitForTimeout(300);
  await p3.screenshot({ path: `${OUT}/mobile-bar.png`, clip: { x: 0, y: 844 - 90, width: 390, height: 90 } });

  // mobile sheet
  await p3.click(".menubtn");
  await p3.waitForSelector(".sheet[data-state='open']", { timeout: 4000 }).catch(() => {});
  await p3.waitForTimeout(400);
  await p3.screenshot({ path: `${OUT}/mobile-menu.png` });
  // open one accordion group
  await p3.click(".sheet-acc >> nth=0");
  await p3.waitForTimeout(350);
  await p3.screenshot({ path: `${OUT}/mobile-menu-accordion.png` });
  await p3.keyboard.press("Escape");
  await p3.waitForTimeout(400);
  const sheetGone = await p3.locator(".sheet").count();
  check("Esc closes mobile sheet", sheetGone === 0 || (await p3.locator(".sheet").isHidden()));

  // mobile bar hides while an input is focused
  await p3.evaluate(() => {
    const i = document.createElement("input");
    i.id = "focus-test";
    i.style.cssText = "position:fixed;top:120px;left:20px;z-index:99";
    document.body.appendChild(i);
    i.focus();
  });
  await p3.waitForTimeout(400);
  const mbarOff = await p3.evaluate(() =>
    document.querySelector(".mbar")?.classList.contains("off"),
  );
  check("mobile bar hides while input focused", mbarOff === true, `off=${mbarOff}`);
  await p3.evaluate(() => document.getElementById("focus-test")?.blur());

  // footer mobile (open a column accordion)
  await p3.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p3.waitForTimeout(500);
  await p3.screenshot({ path: `${OUT}/footer-390.png` });
  await ctx3.close();

  /* ---------- axe: 404 + placeholder ---------- */
  const ctx4 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p4 = await ctx4.newPage();
  const axePath = require.resolve("axe-core/axe.min.js");
  for (const [name, url] of [
    ["404", BASE + "/no-such-page/"],
    ["placeholder", BASE + "/contact/"],
  ]) {
    await p4.goto(url, { waitUntil: "networkidle" });
    await p4.click(".cbtn-ghost").catch(() => {});
    await p4.addScriptTag({ path: axePath });
    const v = await p4.evaluate(async () => {
      const r = await axe.run({ resultTypes: ["violations"] });
      return r.violations.map((x) => `${x.id}: ${x.nodes.length} nodes`);
    });
    check(`axe zero violations: ${name}`, v.length === 0, v.join("; "));
  }
  await p4.goto(BASE + "/no-such-page/", { waitUntil: "networkidle" });
  await p4.click(".cbtn-ghost").catch(() => {});
  await p4.screenshot({ path: `${OUT}/404.png` });
  await ctx4.close();

  await browser.close();

  check("no console/page errors (desktop pass)", errors.length === 0, errors.join(" | "));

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
