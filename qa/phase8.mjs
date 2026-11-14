/**
 * Phase 8 QA — GEO/AEO/AI search (prompts/08).
 * Runs against the prelaunch production build on :3110.
 */
import { execFileSync } from "node:child_process";

const BASE = process.env.BASE_URL ?? "http://localhost:3110";
const fails = [];
let passes = 0;
const ok = (m) => { passes++; console.log(`PASS ${m}`); };
const fail = (m) => { fails.push(m); console.log(`FAIL ${m}`); };
const flag = (m) => console.log(`FLAG ${m}`);
const check = (cond, passMsg, failMsg) => { if (cond) ok(passMsg); else fail(failMsg); };

const get = (path, opts = {}) => fetch(`${BASE}${path}`, { redirect: "manual", ...opts });
const text = async (path) => (await get(path)).text();
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;

const BANNED = [
  "delve", "navigate", "embark", "realm", "tapestry", "testament",
  "seamless", "comprehensive", "holistic", "robust", "leverage",
  "empower", "elevate", "unlock", "tailored", "cutting-edge",
  "state-of-the-art", "game-changer", "peace of mind", "rest assured",
  "one-stop", "it's important to note", "in today's fast-paced world",
  "look no further",
];
const bannedRe = new RegExp(`\\b(${BANNED.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "i");

const INDEXABLE = [
  "/", "/dr-divya-sahai/", "/contact/", "/faq/", "/journal/",
  "/journal/why-hair-falls-and-what-can-help/",
  "/journal/laser-hair-reduction-packages-explained/",
  "/journal/what-causes-pigmentation/",
  "/journal/ageing-well-practical-advice/",
  "/journal/medical-facials-questions-answered/",
  "/journal/anti-wrinkle-injections-before-your-first-session/",
  "/journal/how-to-choose-a-skin-clinic-in-jaipur/",
  "/treatments/",
  "/treatments/skin-care/", "/treatments/injectables/",
  "/treatments/laser/", "/treatments/hair-restoration/",
  "/treatments/hydrating-medical-facial/", "/treatments/anti-aging-facial/",
  "/treatments/chemical-peels/", "/treatments/hifu-skin-tightening/",
  "/treatments/skin-rejuvenation/", "/treatments/acne-scar-reduction/",
  "/treatments/pigmentation-melasma/", "/treatments/dark-circles-reduction/",
  "/treatments/large-pores-minimisation/", "/treatments/dermal-fillers/",
  "/treatments/non-surgical-facelift/", "/treatments/anti-wrinkle-injections/",
  "/treatments/laser-hair-reduction/", "/treatments/laser-pigmentation-reduction/",
  "/treatments/laser-tattoo-removal/", "/treatments/prp-gfc-therapy/",
  "/treatments/advanced-hair-regrowth/",
  "/privacy-policy/", "/terms-of-use/", "/medical-disclaimer/",
  "/editorial-policy/", "/patient-rights/", "/appointments-and-refunds/",
  "/accessibility/",
];

/* ---------- llms.txt / llms-full.txt ---------- */

for (const p of ["/llms.txt", "/llms-full.txt"]) {
  const res = await get(p);
  const ct = res.headers.get("content-type") ?? "";
  check(res.status === 200, `${p}: 200 no redirect`, `${p}: ${res.status}`);
  check(ct.includes("text/plain"), `${p}: text/plain`, `${p}: ${ct}`);
  const body = await res.text();
  check(!body.includes("[CONFIRM"), `${p}: no [CONFIRM`, `${p}: contains [CONFIRM`);
  check(!/[—–]/.test(body), `${p}: no em/en dashes`, `${p}: has em/en dash`);
  check(!/[“”‘’]/.test(body), `${p}: straight quotes only`, `${p}: curly quotes`);
  const bw = body.match(bannedRe);
  check(!bw, `${p}: no banned words`, `${p}: banned word "${bw?.[0]}"`);
}

const llms = await text("/llms.txt");
const llmsLinks = [...llms.matchAll(/\[([^\]]+)\]\((https:\/\/www\.pristinepoliklinic\.com[^)]+)\)/g)];
const treatmentLinks = llmsLinks.filter((l) => l[2].match(/\/treatments\/[^/]+\/$/) && !["skin-care", "injectables", "laser", "hair-restoration"].some((h) => l[2].endsWith(`/${h}/`)));
const hubLinks = llmsLinks.filter((l) => l[2].match(/\/treatments\/(skin-care|injectables|laser|hair-restoration)\/$/));
const articleLinks = llmsLinks.filter((l) => l[2].startsWith("https://www.pristinepoliklinic.com/journal/"));
const legalLinks = llmsLinks.filter((l) => /\/(privacy-policy|terms-of-use|medical-disclaimer|editorial-policy|patient-rights|appointments-and-refunds|accessibility)\/$/.test(l[2]));
check(treatmentLinks.length === 17, `llms.txt: 17 treatments`, `llms.txt: ${treatmentLinks.length} treatment links`);
check(hubLinks.length === 4, `llms.txt: 4 hubs`, `llms.txt: ${hubLinks.length} hub links`);
check(articleLinks.length === 7, `llms.txt: 7 articles`, `llms.txt: ${articleLinks.length} article links`);
check(legalLinks.length === 4, `llms.txt: 4 legal links`, `llms.txt: ${legalLinks.length} legal links`);

// every URL inside llms.txt resolves on the site (map prod host -> local)
for (const [, , u] of llmsLinks) {
  const local = u.replace("https://www.pristinepoliklinic.com", "") || "/";
  const res = await get(local);
  check(res.status === 200, `llms link -> 200 ${local}`, `llms link ${local}: ${res.status}`);
}

// llms-full structure: clinic facts, faq, 17 treatment blocks, 7 article blocks
const full = await text("/llms-full.txt");
const h2s = [...full.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
check(
  h2s.filter((h) => h === "Clinic facts" || h === "Frequently asked questions").length === 2,
  "llms-full: clinic facts + FAQ sections",
  "llms-full: header sections wrong",
);
check(
  (full.match(/^---$/gm) ?? []).length === 24,
  "llms-full: 24 separators (17 treatments + 7 articles)",
  `llms-full: ${(full.match(/^---$/gm) ?? []).length} separators`,
);
check(
  !full.includes("consultation fee"),
  "llms-full: all-CONFIRM FAQ item dropped",
  "llms-full: CONFIRM fee question leaked",
);
check(
  !full.includes("walk-ins are seen") && !full.includes("sterilisation method"),
  "llms-full: CONFIRM-marked FAQ answers dropped",
  "llms-full: partial-CONFIRM answers leaked",
);

/* ---------- Markdown mirrors ---------- */

for (const p of INDEXABLE) {
  const mirror = p === "/" ? "/index.md" : `${p}index.md`;
  const res = await get(mirror);
  const ct = res.headers.get("content-type") ?? "";
  const xr = res.headers.get("x-robots-tag") ?? "";
  check(res.status === 200, `mirror ${mirror}: 200`, `mirror ${mirror}: ${res.status}`);
  check(ct.includes("text/markdown"), `mirror ${mirror}: text/markdown`, `mirror ${mirror}: ${ct}`);
  check(xr.includes("noindex"), `mirror ${mirror}: noindex`, `mirror ${mirror}: x-robots-tag ${xr || "missing"}`);
  const body = await res.text();
  if (body.includes("[CONFIRM") || /[—–]/.test(body)) fail(`mirror ${mirror}: CONFIRM/dash leak`);
}

// treatment + article mirrors == their blocks inside llms-full
{
  const mirror = await text("/treatments/laser-hair-reduction/index.md");
  const block = full.split("\n---\n").find((b) => b.includes("https://www.pristinepoliklinic.com/treatments/laser-hair-reduction/"));
  check(!!block && mirror.trim() === block.trim(), "treatment mirror == llms-full block", "treatment mirror differs from llms-full block");
}
{
  const mirror = await text("/journal/what-causes-pigmentation/index.md");
  const block = full.split("\n---\n").find((b) => b.includes("/journal/what-causes-pigmentation/"));
  check(!!block && mirror.trim() === block.trim(), "article mirror == llms-full block", "article mirror differs from llms-full block");
}

// <link rel="alternate" type="text/markdown"> on every indexable page
for (const p of INDEXABLE) {
  const html = await text(p);
  const link = html.match(/<link rel="alternate" type="text\/markdown" href="([^"]+)"/);
  const expect = `https://www.pristinepoliklinic.com${p === "/" ? "/index.md" : `${p}index.md`}`;
  check(!!link && link[1] === expect, `${p}: markdown alternate link`, `${p}: markdown link ${link ? link[1] : "missing"}`);
}

/* ---------- data-answer ---------- */

const answersOutOfRange = [];
const noScripts = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ");
for (const p of INDEXABLE) {
  const html = noScripts(await text(p));
  const els = [...html.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)[^>]*\sdata-answer(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?[^>]*>/g)];
  if (els.length !== 1) { fail(`${p}: ${els.length} data-answer elements`); continue; }
  ok(`${p}: exactly one data-answer`);
  const open = els[0][0];
  const tag = els[0][1];
  const start = html.indexOf(open) + open.length;
  const close = html.indexOf(`</${tag}>`, start);
  const inner = (close > start ? html.slice(start, close) : "")
    .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const wc = words(inner);
  if (wc < 40 || wc > 110) answersOutOfRange.push(`${p}: ${wc} words`);
}
for (const m of answersOutOfRange) flag(`data-answer out of 40-110 range: ${m}`);

/* ---------- speakable in JSON-LD ---------- */

for (const [p, type] of [["/treatments/laser-hair-reduction/", "MedicalWebPage"], ["/dr-divya-sahai/", "ProfilePage"], ["/journal/what-causes-pigmentation/", "BlogPosting"]]) {
  const html = await text(p);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const node = graph["@graph"].find((n) => n["@type"] === type || (Array.isArray(n["@type"]) && n["@type"].includes(type)));
  const sel = node?.speakable?.cssSelector ?? [];
  check(
    sel.includes("[data-answer]") && sel.includes("h1"),
    `${p}: ${type} speakable cssSelector`,
    `${p}: speakable ${JSON.stringify(node?.speakable)}`,
  );
}

/* ---------- server-rendered hidden content ---------- */

{
  const html = await text("/faq/");
  const details = (html.match(/<details class="qa"/g) ?? []).length;
  const answers = (html.match(/class="ans"/g) ?? []).length;
  check(
    details >= 16 && answers === details,
    `faq page: ${details} Q&A in raw HTML`,
    `faq page: ${details} details, ${answers} answers`,
  );
  check(html.includes("Dr. Divya examines every new patient"), "faq answers server-rendered", "faq answers missing from HTML");
}
{
  const html = await text("/treatments/laser-hair-reduction/");
  const details = (html.match(/<details class="qa"/g) ?? []).length;
  check(details >= 4, `treatment faqs: ${details} in raw HTML`, `treatment faqs: ${details}`);
  check(html.includes("patch test"), "treatment accordion content in raw HTML", "treatment accordion content missing");
}

/* ---------- prelaunch safety ---------- */

{
  const robots = await text("/robots.txt");
  check(robots.includes("Disallow: /"), "prelaunch robots disallows all", "prelaunch robots wrong");
}

/* ---------- indexnow + entity check + headings test ---------- */

try {
  const out = execFileSync("node", ["scripts/indexnow.mjs", "--dry-run"], { encoding: "utf8" });
  const payload = JSON.parse(out);
  check(
    payload.host === "www.pristinepoliklinic.com" && Array.isArray(payload.urlList),
    `indexnow dry-run: ${payload.urlList.length} urls`,
    `indexnow payload wrong: ${out.slice(0, 120)}`,
  );
} catch (e) {
  fail(`indexnow dry-run failed: ${String(e).slice(0, 120)}`);
}

try {
  execFileSync("node", ["scripts/entity-check.mjs", BASE], { encoding: "utf8" });
  ok("entity-check: all canonical strings, no variants");
} catch (e) {
  fail(`entity-check failed:\n${e.stdout?.slice(-600)}`);
}

try {
  execFileSync("node", ["scripts/llms-headings-test.mjs"], { encoding: "utf8" });
  ok("llms headings test passes");
} catch (e) {
  fail(`headings test failed:\n${e.stdout?.slice(-400)}`);
}

console.log(`\n${passes} passed, ${fails.length} failed, ${answersOutOfRange.length} flagged`);
if (answersOutOfRange.length) console.log("flags:", answersOutOfRange.join(" | "));
process.exit(fails.length ? 1 : 0);
