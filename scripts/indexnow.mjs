/**
 * IndexNow submission (docs/06 section 6). Posts URLs whose sitemap
 * lastModified is newer than the last successful run to
 * api.indexnow.org. State lives in .indexnow-state.json (committed).
 *
 * Runs only when VERCEL_ENV=production and SITE_INDEXABLE=true — wire it
 * to a Vercel deploy hook or a post-deploy GitHub Action step.
 *
 *   node scripts/indexnow.mjs            submit changed URLs
 *   node scripts/indexnow.mjs --dry-run  print the payload, send nothing
 *   node scripts/indexnow.mjs --all      submit every indexable URL
 */
import { createJiti } from "jiti";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const jiti = createJiti(import.meta.url, {
  moduleCache: false,
  alias: { "@": `${process.cwd()}` },
});
const { env } = await jiti.import("../lib/env.ts");
const { getArticles, getDoctor, getHome, getHubs, getLegals, getTreatments } =
  await jiti.import("../lib/content/index.ts");

const SITE = env.SITE_URL;
const STATE = ".indexnow-state.json";
const dryRun = process.argv.includes("--dry-run");
const submitAll = process.argv.includes("--all");

/** url -> lastModified, same sources as app/sitemap.ts. */
function urlDates() {
  const m = new Map();
  const abs = (p) => `${SITE}${p}`;
  m.set(abs("/"), getHome().data.lastReviewed);
  m.set(abs("/dr-divya-sahai/"), getDoctor().data.lastReviewed);
  m.set(abs("/treatments/"), null);
  for (const h of getHubs().data.hubs) m.set(abs(`/treatments/${h.slug}/`), null);
  for (const t of getTreatments())
    m.set(abs(`/treatments/${t.data.slug}/`), t.data.lastReviewed);
  m.set(abs("/contact/"), null);
  m.set(abs("/faq/"), null);
  m.set(abs("/journal/"), null);
  for (const a of getArticles())
    m.set(abs(`/journal/${a.data.slug}/`), a.data.dateModified);
  for (const l of getLegals()) m.set(abs(`/${l.data.slug}/`), l.data.lastUpdated);
  return m;
}

const gated =
  process.env.VERCEL_ENV === "production" && env.SITE_INDEXABLE === true;
if (!gated && !dryRun) {
  console.log(
    "indexnow: skipped (needs VERCEL_ENV=production and SITE_INDEXABLE=true)",
  );
  process.exit(0);
}

const previous = existsSync(STATE)
  ? JSON.parse(readFileSync(STATE, "utf8")).urls ?? {}
  : {};
const current = urlDates();
const changed = [...current.entries()]
  .filter(([u, lm]) => submitAll || previous[u] !== lm)
  .map(([u]) => u);

if (!changed.length) {
  console.log("indexnow: no changed URLs since last successful run");
  process.exit(0);
}

const payload = {
  host: new URL(SITE).host,
  key: env.INDEXNOW_KEY ?? "<INDEXNOW_KEY>",
  keyLocation: `${SITE}/${env.INDEXNOW_KEY ?? "<INDEXNOW_KEY>"}.txt`,
  urlList: changed,
};

if (dryRun) {
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}
if (!env.INDEXNOW_KEY) {
  console.error("indexnow: INDEXNOW_KEY is not set");
  process.exit(1);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});
console.log(`indexnow: ${res.status} — ${changed.length} urls submitted`);
if (res.status === 200 || res.status === 202) {
  writeFileSync(
    STATE,
    JSON.stringify(
      { submittedAt: new Date().toISOString(), urls: Object.fromEntries(current) },
      null,
      2,
    ),
  );
  console.log(`indexnow: state written to ${STATE}`);
} else {
  process.exit(1);
}
