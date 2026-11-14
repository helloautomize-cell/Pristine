/**
 * Internal link graph audit (docs/04 §4). Crawls the built site on
 * BASE_URL and prints, per treatment page, inbound and outbound
 * internal links. Fails when any rule breaks:
 *  - every treatment: >= 4 distinct inbound internal pages,
 *    >= 1 inbound journal article
 *  - every article: >= 2 outbound treatment links
 *  - every hub: links to all its treatments
 *  - no "click here"-style anchor text
 * Usage: BASE_URL=http://localhost:3110 node scripts/link-graph.mjs
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const BASE = (process.env.BASE_URL || "http://localhost:3110").replace(/\/$/, "");
const ROOT = process.cwd();
const rd = (...p) => readFileSync(path.join(ROOT, ...p), "utf8");

/* --- content-derived route lists (no ts import) ------------------------- */
const treatmentSlugs = readdirSync(path.join(ROOT, "resources/content/treatments"))
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, ""));
const articleSlugs = readdirSync(path.join(ROOT, "resources/content/articles"))
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, ""));
const legalSlugs = readdirSync(path.join(ROOT, "resources/content/legal"))
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, ""));
const hubSlugs = [...rd("resources/content/hubs.md").matchAll(/^\s+slug: "?([\w-]+)"?$/gm)]
  .map((m) => m[1]);

const TREATMENT_URLS = treatmentSlugs.map((s) => `/treatments/${s}/`);
const ARTICLE_URLS = articleSlugs.map((s) => `/journal/${s}/`);
const HUB_URLS = hubSlugs.map((s) => `/treatments/${s}/`);
const ROUTES = [
  "/", "/dr-divya-sahai/", "/treatments/", ...HUB_URLS, ...TREATMENT_URLS,
  "/contact/", "/faq/", "/journal/", ...ARTICLE_URLS,
  ...legalSlugs.map((s) => `/${s}/`),
];

const BAD_ANCHOR = /^(click here|here|read more|link|learn more)$/i;
const strip = (u) => u.split("#")[0].split("?")[0];

/* --- crawl --------------------------------------------------------------- */
const pages = new Map(); // url -> {out: Map<url, anchors[]>}
const fetchPage = async (u) => {
  const r = await fetch(`${BASE}${u}`, { redirect: "follow" });
  if (!r.ok) throw new Error(`${u} -> ${r.status}`);
  return r.text();
};

console.log(`crawling ${ROUTES.length} routes on ${BASE}`);
for (const u of ROUTES) {
  const html = await fetchPage(u);
  const out = new Map();
  for (const m of html.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const href = m[1];
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const anchor = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const dest = strip(href);
    if (!out.has(dest)) out.set(dest, []);
    out.get(dest).push(anchor);
  }
  pages.set(u, out);
}

/* --- analysis ------------------------------------------------------------ */
const inbound = new Map(ROUTES.map((u) => [u, new Map()])); // url -> (fromUrl -> anchors)
for (const [from, out] of pages) {
  for (const [to, anchors] of out) {
    if (!inbound.has(to)) inbound.set(to, new Map());
    inbound.get(to).set(from, [...(inbound.get(to).get(from) ?? []), ...anchors]);
  }
}

const fails = [];
const report = [];
const isTreatment = (u) => TREATMENT_URLS.includes(u);
const isArticle = (u) => ARTICLE_URLS.includes(u);

for (const t of TREATMENT_URLS) {
  const ins = inbound.get(t) ?? new Map();
  const fromJournal = [...ins.keys()].filter(isArticle);
  report.push(`\n${t}`);
  report.push(`  inbound (${ins.size}): ${[...ins.keys()].join(", ")}`);
  report.push(`  outbound (${pages.get(t)?.size ?? 0}): ${[...(pages.get(t)?.keys() ?? [])].join(", ")}`);
  if (ins.size < 4) fails.push(`${t}: only ${ins.size} inbound pages (<4)`);
  if (!fromJournal.length) fails.push(`${t}: no inbound journal article link`);
}

for (const a of ARTICLE_URLS) {
  const outs = [...(pages.get(a)?.keys() ?? [])];
  const toTreatments = outs.filter(isTreatment);
  report.push(`\n${a}`);
  report.push(`  outbound to treatments (${toTreatments.length}): ${toTreatments.join(", ")}`);
  if (toTreatments.length < 2) fails.push(`${a}: only ${toTreatments.length} treatment links (<2)`);
}

for (const h of HUB_URLS) {
  const outs = new Set(pages.get(h)?.keys() ?? []);
  const expected = TREATMENT_URLS.filter((t) =>
    rd(`resources/content/treatments/${t.slice(12, -1)}.md`).includes(`group: ${h.slice(12, -1)}`),
  );
  const missing = expected.filter((t) => !outs.has(t));
  if (missing.length) fails.push(`${h}: missing treatment links -> ${missing.join(", ")}`);
}

for (const [from, out] of pages) {
  for (const [to, anchors] of out) {
    for (const a of anchors) {
      if (BAD_ANCHOR.test(a)) fails.push(`${from}: weak anchor "${a}" -> ${to}`);
    }
  }
}

const text = report.join("\n");
writeFileSync("qa/link-graph.txt", `${text}\n`);
console.log(text);
if (fails.length) {
  console.log(`\nFAIL ${fails.length}`);
  for (const f of fails) console.log(` - ${f}`);
  process.exit(1);
}
console.log("\nlink graph ok");
