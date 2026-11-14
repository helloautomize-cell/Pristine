import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import http from "node:http";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
const matter = require("gray-matter");
const BASE = process.env.QA_BASE || "http://localhost:3110";
const FAIL_BASE = process.env.QA_FAIL_BASE || "http://localhost:3111";
const REF = process.env.QA_REF || "http://localhost:3200";
const OUT = "qa/screens/phase-5";
mkdirSync(OUT, { recursive: true });

const results = [];
const check = (name, ok, extra = "") =>
  results.push({ name, ok: !!ok, extra });
const settle = (p, ms = 800) => p.waitForTimeout(ms);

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

const faq = matter(readFileSync("resources/content/faq.md", "utf8")).data;
const doctor = matter(
  readFileSync("resources/content/doctors/dr-divya-sahai.md", "utf8"),
).data;

const ROUTES = [
  { slug: "dr-divya-sahai", name: "doctor" },
  { slug: "contact", name: "contact" },
  { slug: "faq", name: "faq" },
  { slug: "thank-you", name: "thank-you" },
];

/* ---- Server-rendered HTML contains required content ------------------ */
async function curlChecks() {
  const d = decode((await fetchHtml(`${BASE}/dr-divya-sahai/`)).body);
  check(
    "doctor html: answer visible with data-answer",
    d.includes('data-answer=""') || d.includes("data-answer"),
  );
  check(
    "doctor html: answer text",
    d.includes(decode(doctor.answer.slice(0, 80))),
  );
  for (const t of doctor.timeline)
    check(`doctor timeline ${t.title}`, d.includes(t.title));
  for (const p of doctor.promises)
    check(`doctor promise`, d.includes(p.slice(0, 50)));
  for (const h of doctor.habits)
    check(`doctor habit ${h.title}`, d.includes(h.title));

  const c = decode((await fetchHtml(`${BASE}/contact/`)).body);
  for (const s of [
    "Gate 2, C-22, Bhagat Singh Marg",
    "91165 22203",
    "pristinepoliklinic@gmail.com",
    "Tilak Nagar, Raja Park, Jawahar Nagar",
    "Medical emergency? Call 108 or 112",
    "Please do not include detailed medical information here",
    'name="website"',
    "I agree that Pristine Poliklinic may use these details",
    "I am the parent or guardian",
    "Load Google Map",
  ])
    check(`contact html: ${s.slice(0, 44)}`, c.includes(s));
  const selHtml =
    c.match(/<select[^>]*id="bf-concern"[\s\S]*?<\/select>/)?.[0] ?? "";
  const optCount = (selHtml.match(/<option/g) || []).length;
  check("contact: 17 treatments + unsure + placeholder", optCount === 19, `${optCount}`);
  check(
    "contact: consent unticked",
    !/name="consent"[^>]*checked/.test(c),
  );

  const f = decode((await fetchHtml(`${BASE}/faq/`)).body);
  let total = 0;
  for (const g of faq.groups) {
    check(`faq group ${g.group}`, f.includes(g.group));
    for (const it of g.items) {
      total++;
      if (!f.includes(decode(it.a.slice(0, 60))))
        check(`faq answer in html: ${it.q.slice(0, 40)}`, false);
    }
  }
  check(`faq: ${total} answers in html`, true);
  check("faq: no-results node", f.includes('id="nores"'));

  const ty = decode((await fetchHtml(`${BASE}/thank-you/`)).body);
  check("ty: thank-you renders", ty.includes("Thank you"));
  check("ty: emergency line", ty.includes("108"));
  check("ty: noindex meta", /name="robots"[^>]*noindex|noindex/i.test(ty));
  check("ty: mobile bar absent", !ty.includes('class="mbar"'));
}

/* ---- Per-route browser checks ---------------------------------------- */
async function pageChecks(page, slug) {
  await page.goto(`${BASE}/${slug}/`, { waitUntil: "networkidle" });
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
    return {
      h1s: document.querySelectorAll("h1").length,
      nested: [...new Set(nested)],
      ov: document.documentElement.scrollWidth <= innerWidth,
      wf: document.querySelectorAll(".wf-col").length,
      qa: document.querySelectorAll("details.qa").length,
      groups: document.querySelectorAll(".qgroup").length,
      cats: document.querySelectorAll(".cats button").length,
      form: !!document.querySelector("#bookForm"),
      dsm: document.querySelectorAll(".dsm").length,
      tl: document.querySelectorAll(".tl > div").length,
      scards: document.querySelectorAll(".scard").length,
      mosaic: document.querySelectorAll(".mosaic figure").length,
    };
  });
  check(`h1=1 ${slug}`, r.h1s === 1, `${r.h1s}`);
  check(`no nested interactives ${slug}`, r.nested.length === 0, r.nested.join(";"));
  check(`no h-overflow ${slug}`, r.ov);
  return r;
}

/* ---- Booking form helpers -------------------------------------------- */
async function fillValid(page, { phone = "091165 22203", age = "34" } = {}) {
  await page.fill("#bf-name", "Ravi Sharma");
  await page.fill("#bf-phone", phone);
  await page.fill("#bf-age", age);
  await page.selectOption("#bf-concern", "Laser hair reduction");
  await page.locator('.days input[value="morning"]').check().catch(() =>
    page.locator('.days input[value="morning"]').evaluate((e) => (e.checked = true)),
  );
  await page.check("#bf-consent");
}

async function submitAndState(page, expectNav = false) {
  await page.locator('#bookForm button[type="submit"]').click();
  if (expectNav) {
    await page.waitForURL(/thank-you/, { timeout: 15000 }).catch(() => {});
  }
  await settle(page, 2500);
  return {
    url: page.url(),
    failed: await page.locator(".f-fail").count(),
    errors: await page.locator(".f-sum").count(),
    summaryFocused: await page.evaluate(
      () => document.activeElement?.classList?.contains("f-sum") ?? false,
    ),
  };
}

async function formTests(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  /* required fields */
  await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
  await page.locator(".cbtn-ghost").click().catch(() => {});
  await settle(page, 3500); // let the 3s min-fill window pass
  await page.locator('#bookForm button[type="submit"]').click();
  await settle(page, 1500);
  const req = await page.evaluate(() => ({
    sum: !!document.querySelector(".f-sum"),
    items: document.querySelectorAll(".f-sum li").length,
    fieldErrs: document.querySelectorAll(".f-err").length,
    focused: document.activeElement?.classList?.contains("f-sum"),
    consentInvalid:
      document.getElementById("bf-consent")?.getAttribute("aria-invalid") ===
      "true",
  }));
  check("form: error summary on empty submit", req.sum);
  check("form: >=4 summary items", req.items >= 4, `${req.items}`);
  check("form: inline field errors", req.fieldErrs >= 4, `${req.fieldErrs}`);
  check("form: summary received focus", req.focused);
  check("form: consent flagged invalid", req.consentInvalid);

  /* values kept on error */
  await page.fill("#bf-name", "Kept Name");
  await page.locator('#bookForm button[type="submit"]').click();
  await settle(page, 1500);
  const kept = await page.evaluate(
    () => document.querySelector("#bf-name")?.value,
  );
  check("form: data kept after error", kept === "Kept Name", kept);

  /* mobile normalisation: 5116522203 invalid */
  await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
  await page.locator(".cbtn-ghost").click().catch(() => {});
  await settle(page, 3500);
  await fillValid(page, { phone: "5116522203" });
  let st = await submitAndState(page);
  check(
    "mobile 5116522203 rejected",
    st.errors === 1 && !st.url.includes("thank-you"),
    st.url,
  );

  /* mobile normalisation: 091165 22203 valid */
  await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
  await page.locator(".cbtn-ghost").click().catch(() => {});
  await settle(page, 3500);
  await fillValid(page, { phone: "091165 22203" });
  st = await submitAndState(page, true);
  check(
    "mobile 091165 22203 accepted",
    st.url.includes("/thank-you/?type=appointment") || st.url.includes("type=appointment"),
    st.url,
  );
  const ty1 = await page.evaluate(() => ({
    name: document.body.textContent.includes("Ravi"),
    time: /IST/.test(document.body.textContent),
  }));
  check("thank-you shows first name", ty1.name);
  check("thank-you shows IST time", ty1.time);

  /* mobile normalisation: +91 9116522203 valid */
  await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
  await settle(page, 3500);
  await fillValid(page, { phone: "+91 9116522203" });
  st = await submitAndState(page, true);
  check("mobile +91 9116522203 accepted", st.url.includes("thank-you"), st.url);

  /* under-18 rule */
  await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
  await settle(page, 3500);
  await fillValid(page, { age: "15" });
  st = await submitAndState(page);
  const gErrs = await page.evaluate(() =>
    [...document.querySelectorAll(".f-sum li")].map((l) => l.textContent),
  );
  check(
    "under-18: guardian errors required",
    st.errors === 1 && gErrs.some((x) => /guardian/i.test(x)),
    gErrs.join(";"),
  );
  await page.fill("#bf-guardianName", "Meena Sharma");
  await page.check("#bf-guardianConsent");
  st = await submitAndState(page, true);
  check("under-18: guardian consent passes", st.url.includes("thank-you"), st.url);

  /* honeypot rejection */
  await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
  await settle(page, 3500);
  await fillValid(page);
  await page.evaluate(
    () => (document.querySelector("#bf-website").value = "spam-bot.example"),
  );
  st = await submitAndState(page);
  check("honeypot rejected", st.failed === 1 && !st.url.includes("thank-you"), st.url);

  /* minimum fill time */
  await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
  await fillValid(page);
  await page.evaluate(
    () => (document.querySelector('input[name="ft"]').value = String(Date.now())),
  );
  st = await submitAndState(page);
  check("min fill time rejects fast submit", st.failed === 1, st.url);

  await ctx.close();

  /* failure state keeps data (fail server) */
  const failProc = spawn("npx", ["next", "start", "-p", "3111"], {
    env: { ...process.env, BOOKING_TEST_FAIL: "1" },
    stdio: "ignore",
    shell: true,
  });
  try {
    let up = false;
    for (let i = 0; i < 60 && !up; i++) {
      try {
        up = (await fetchHtml(`${FAIL_BASE}/contact/`)).status === 200;
      } catch {}
      if (!up) await new Promise((r) => setTimeout(r, 1000));
    }
    check("fail server up", up);
    if (up) {
      const fctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
      });
      const fp = await fctx.newPage();
      await fp.goto(`${FAIL_BASE}/contact/`, { waitUntil: "networkidle" });
      await settle(fp, 3500);
      await fillValid(fp);
      st = await submitAndState(fp);
      const kept = await fp.evaluate(
        () => document.querySelector("#bf-name")?.value,
      );
      const callWa = await fp.evaluate(() => ({
        call: !!document.querySelector('.f-fail a[href^="tel:"]'),
        wa: !!document.querySelector('.f-fail a[href*="wa.me"]'),
      }));
      check("failure: fail summary shown", st.failed === 1);
      check("failure: data kept", kept === "Ravi Sharma", kept);
      check("failure: call + whatsapp shown", callWa.call && callWa.wa);
      await fctx.close();
    }
  } finally {
    failProc.kill();
  }

  /* JavaScript disabled: real form POST */
  {
    const jctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      javaScriptEnabled: false,
    });
    const jp = await jctx.newPage();
    await jp.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
    await jp.fill("#bf-name", "Nojs Patient");
    await jp.fill("#bf-phone", "091165 22203");
    await jp.fill("#bf-age", "40");
    await jp.selectOption("#bf-concern", "Laser hair reduction");
    await jp.check("#bf-consent");
    await jp.locator('#bookForm button[type="submit"]').click();
    await jp.waitForURL(/thank-you/, { timeout: 20000 }).catch(() => {});
    await settle(jp, 1200);
    check("JS-off: submit reaches thank-you", jp.url().includes("thank-you"), jp.url());
    await jp.screenshot({ path: `${OUT}/jsoff-thank-you-1440.png` });
    await jctx.close();
  }
}

/* ---- Motion check (docs/10 section 2) on the doctor page -------------- */
async function motionCheck(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/dr-divya-sahai/`, { waitUntil: "networkidle" });
  await page.locator(".cbtn-ghost").click().catch(() => {});
  await settle(page, 1500);

  // Slow scroll in 200px steps, then a jump to the bottom.
  await page.mouse.move(700, 450);
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 200) {
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(50);
    if (y > 6000) break; // cap runtime; page is long
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await settle(page, 1500);

  const stuck = await page.evaluate(() => {
    const decorative =
      ".wf-track, .wf-col, .dsm, .dsm img, .mosaic img, .dq-ph img, .tl .ln, .scard, .scard svg, .scard svg *, .db-face svg, .db-face svg *, .cursor, .cursor-dot, .progress, canvas";
    const bad = [];
    document
      .querySelectorAll(
        ".db, .dch, .tl > div, .dq-list li, .mosaic figure, .cats button, .qa, [data-stagger] > *, .sec-head, .cta h2, .cta p",
      )
      .forEach((el) => {
        if (el.closest(decorative)) return;
        const cs = getComputedStyle(el);
        if (parseFloat(cs.opacity) < 0.98) {
          bad.push(`opacity:${el.className || el.tagName}`);
          return;
        }
        if (cs.transform && cs.transform !== "none") {
          const m = cs.transform.match(/matrix\(([^)]+)\)/);
          if (m) {
            const parts = m[1].split(",").map(Number);
            if (Math.abs(parts[4] || 0) > 2 || Math.abs(parts[5] || 0) > 2)
              bad.push(`transform:${el.className || el.tagName}`);
          }
        }
      });
    return [...new Set(bad)].slice(0, 8);
  });
  check("motion: nothing stuck after scroll", stuck.length === 0, stuck.join("; "));

  // Waterfall keeps drifting (decorative) but columns exist.
  const wfOk = await page.evaluate(async () => {
    const t = document.querySelector(".wf-track");
    if (!t) return { exists: false, moved: false };
    const y0 = t.style.transform;
    await new Promise((r) => setTimeout(r, 600));
    return { exists: true, moved: t.style.transform !== y0 };
  });
  check("motion: waterfall ticker runs", wfOk.exists && wfOk.moved, JSON.stringify(wfOk));
  await ctx.close();

  /* Reduced motion: all content visible at first paint, nothing moves. */
  const rctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const rp = await rctx.newPage();
  await rp.goto(`${BASE}/dr-divya-sahai/`, { waitUntil: "networkidle" });
  await settle(rp, 900);
  const rm = await rp.evaluate(async () => {
    const wColor = getComputedStyle(document.querySelector(".dintro-t .w")).color;
    const t0 = document.querySelector(".wf-track")?.style.transform ?? "";
    await new Promise((r) => setTimeout(r, 700));
    const t1 = document.querySelector(".wf-track")?.style.transform ?? "";
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 500));
    const hidden = [];
    document
      .querySelectorAll(".db, .dch, .tl > div, .dq-list li, .mosaic figure, .scard")
      .forEach((el) => {
        if (parseFloat(getComputedStyle(el).opacity) < 0.98)
          hidden.push(el.className);
      });
    return { wColor, still: t0 === t1, hidden: [...new Set(hidden)] };
  });
  check("RM: intro words lit", !/217,\s*208,\s*228/.test(rm.wColor), rm.wColor);
  check("RM: waterfall still", rm.still);
  check("RM: nothing invisible", rm.hidden.length === 0, rm.hidden.join(";"));
  await rp.screenshot({ path: `${OUT}/rm-doctor-1440.png`, fullPage: true });
  await rctx.close();

  /* JS off: all content visible */
  const jctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    javaScriptEnabled: false,
  });
  const jp = await jctx.newPage();
  await jp.goto(`${BASE}/dr-divya-sahai/`, { waitUntil: "networkidle" });
  const js = await jp.evaluate(() => {
    const wColor = getComputedStyle(document.querySelector(".dintro-t .w")).color;
    return {
      wColor,
      dsmOn: !!document.querySelector(".dsm.on"),
      chapters: document.querySelectorAll(".dch").length,
      promises: document.querySelectorAll(".dq-list li").length,
      timeline: document.querySelectorAll(".tl > div").length,
      answer: document.querySelector("[data-answer]")?.textContent?.length ?? 0,
    };
  });
  check(
    "JS-off doctor: all content visible",
    js.dsmOn && js.chapters === 3 && js.promises === 4 && js.timeline === 4 && js.answer > 40,
    JSON.stringify(js),
  );
  check("JS-off: intro words lit", !/217,\s*208,\s*228/.test(js.wColor), js.wColor);
  await jp.screenshot({ path: `${OUT}/jsoff-doctor-1440.png`, fullPage: true });
  await jctx.close();
}

/* ---- Screenshots ------------------------------------------------------ */
async function screenshots(browser) {
  const shots = ROUTES.map((r) => r.slug);
  for (const w of [1440, 390]) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: w === 390 ? 844 : 900 },
      ...(w === 390 ? { hasTouch: true, isMobile: true } : {}),
    });
    const page = await ctx.newPage();
    for (const slug of shots) {
      await page.goto(`${BASE}/${slug}/`, { waitUntil: "networkidle" });
      await page.locator(".cbtn-ghost").click().catch(() => {});
      await settle(page, 1400);
      await page.screenshot({ path: `${OUT}/${slug}-hero-${w}.png` });
      await scrollThrough(page);
      await settle(page, 700);
      await page.screenshot({ path: `${OUT}/${slug}-full-${w}.png`, fullPage: true });
      const ov = await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      );
      check(`no h-overflow ${w} ${slug}`, ov);
    }
    await ctx.close();
  }

  /* Reference screenshots for the three designed pages. */
  const refPages = [
    ["about.html", "ref-doctor"],
    ["contact.html", "ref-contact"],
    ["faq.html", "ref-faq"],
  ];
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
      for (const [file, name] of refPages) {
        await page.goto(`${REF}/${file}`, { waitUntil: "networkidle" });
        await settle(page, 1600);
        await scrollThrough(page);
        await settle(page, 600);
        await page.screenshot({ path: `${OUT}/${name}-${w}.png`, fullPage: true });
      }
      await ctx.close();
    }
  }
}

/* ---- axe on all four routes ------------------------------------------- */
async function axeChecks(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const { slug } of ROUTES) {
    await page.goto(`${BASE}/${slug}/`, { waitUntil: "networkidle" });
    await page.locator(".cbtn-ghost").click().catch(() => {});
    await settle(page, 1400);
    // Headless starves rAF when idle, which can freeze GSAP tweens mid-flight.
    // A full scroll pumps frames so every entrance/scrub tween reaches its end.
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
    await settle(page, 600);
    await page.addScriptTag({ path: axePath });
    const v = await page.evaluate(async () => {
      const r = await axe.run({ resultTypes: ["violations"] });
      return r.violations.map((x) => `${x.id}: ${x.nodes.length}`);
    });
    check(`axe zero violations ${slug}`, v.length === 0, v.join("; "));
  }
  await ctx.close();
}

async function main() {
  const browser = await chromium.launch();
  await curlChecks();
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    for (const { slug } of ROUTES) {
      const r = await pageChecks(page, slug);
      if (slug === "dr-divya-sahai") {
        check("doctor: 3 waterfall cols", r.wf === 3);
        check("doctor: 3 story images", r.dsm === 3);
        check("doctor: 4 timeline items", r.tl === 4);
        check("doctor: 3 habit cards", r.scards === 3);
        check("doctor: 4 mosaic figures", r.mosaic === 4);
      }
      if (slug === "contact") check("contact: booking form", r.form);
      if (slug === "faq") {
        check("faq: 4 groups", r.groups === 4);
        check("faq: 17 details", r.qa === 17, `${r.qa}`);
        check("faq: 5 chips", r.cats === 5);
      }
    }
    /* FAQ filtering */
    await page.goto(`${BASE}/faq/`, { waitUntil: "networkidle" });
    await page.locator(".cbtn-ghost").click().catch(() => {});
    await settle(page);
    const f = await page.evaluate(async () => {
      const btn = [...document.querySelectorAll(".cats button")].find(
        (b) => b.dataset.c === "g2",
      );
      btn?.click();
      await new Promise((r) => setTimeout(r, 200));
      const vis = [...document.querySelectorAll(".qa")].filter(
        (q) => !q.classList.contains("hide"),
      ).length;
      const groups = [...document.querySelectorAll(".qgroup")].filter(
        (g) => !g.classList.contains("hide"),
      ).length;
      const all = [...document.querySelectorAll(".cats button")].find(
        (b) => b.dataset.c === "all",
      );
      all?.click();
      await new Promise((r) => setTimeout(r, 200));
      const q = document.getElementById("q");
      q.value = "laser";
      q.dispatchEvent(new Event("input", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 200));
      const hit = [...document.querySelectorAll(".qa")].filter(
        (x) => !x.classList.contains("hide"),
      ).length;
      const mark = document.querySelectorAll(".qa-hl mark").length;
      q.value = "zzzzqqqq";
      q.dispatchEvent(new Event("input", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 200));
      const nores = document.getElementById("nores")?.classList.contains("on");
      return { vis, groups, hit, mark, nores };
    });
    check("faq: safety chip -> 3 visible", f.vis === 3, `${f.vis}`);
    check("faq: chip hides other groups", f.groups === 1, `${f.groups}`);
    check("faq: search 'laser' shows matches", f.hit >= 1, `${f.hit}`);
    check("faq: search adds <mark>", f.mark >= 1, `${f.mark}`);
    check("faq: no-results shows", f.nores);
    await ctx.close();
  }
  await formTests(browser);
  await motionCheck(browser);
  await axeChecks(browser);
  await screenshots(browser);
  await browser.close();

  const fails = results.filter((r) => !r.ok);
  console.log(
    `\n===== PHASE 5 QA: ${results.length - fails.length}/${results.length} passed =====`,
  );
  for (const r of results)
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.extra ? `  (${r.extra})` : ""}`);
  if (fails.length) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
