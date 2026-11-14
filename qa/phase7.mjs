import { chromium } from "playwright";
import { createRequire } from "node:module";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const matter = require("gray-matter");
const BASE = process.env.QA_BASE || "http://localhost:3110";
const SITE = "https://www.pristinepoliklinic.com";
const LAUNCH = process.env.QA_LAUNCH || ""; // e.g. http://localhost:3111 (indexable build)

const results = [];
const check = (name, ok, extra = "") => results.push({ name, ok: !!ok, extra });
const rd = (p) => readFileSync(p, "utf8");

/* ---- data ------------------------------------------------------------- */
const csv = rd("docs/seo-meta.csv")
  .trim()
  .split("\n")
  .slice(1)
  .map((l) => {
    const m = l.match(/^("(?:[^"]|"")*"|[^,]*),("(?:[^"]|"")*"|[^,]*),\d+,("(?:[^"]|"")*"|[^,]*)/);
    return m ? { path: m[1], title: unq(m[2]), description: unq(m[3]) } : null;
  })
  .filter(Boolean);
function unq(s) {
  return s.startsWith('"') ? s.slice(1, -1).replace(/""/g, '"') : s;
}

const TREATMENTS = readdirSync("resources/content/treatments")
  .filter((f) => f.endsWith(".md"))
  .map((f) => ({ file: f, ...matter(rd(`resources/content/treatments/${f}`)) }));
const ARTICLES = readdirSync("resources/content/articles")
  .filter((f) => f.endsWith(".md"))
  .map((f) => ({ file: f, ...matter(rd(`resources/content/articles/${f}`)) }));
const LEGALS = readdirSync("resources/content/legal")
  .filter((f) => f.endsWith(".md"))
  .map((f) => ({ file: f, ...matter(rd(`resources/content/legal/${f}`)) }));
const HUBS = [...rd("resources/content/hubs.md").matchAll(/^\s+slug: "?([\w-]+)"?$/gm)].map(
  (m) => m[1],
);
const REDIRECTS = JSON.parse(rd("config/redirects.json"));

const ROUTES = [
  "/", "/dr-divya-sahai/", "/treatments/",
  ...HUBS.map((s) => `/treatments/${s}/`),
  ...TREATMENTS.map((t) => `/treatments/${t.data.slug}/`),
  "/contact/", "/faq/", "/journal/",
  ...ARTICLES.map((a) => `/journal/${a.data.slug}/`),
  ...LEGALS.map((l) => `/${l.data.slug}/`),
];

const GLOBAL_IDS = [
  `${SITE}/#website`,
  `${SITE}/#clinic`,
  `${SITE}/#dr-divya-sahai`,
];

const browser = await chromium.launch();
const ctx = await browser.newContext();
const api = ctx.request;

const get = async (path, opts = {}) => {
  const r = await api.get(`${BASE}${path}`, { maxRedirects: 0, ...opts });
  return { status: r.status(), headers: r.headers(), body: await r.text(), location: r.headers()["location"] };
};

const ldScripts = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
    (m) => m[1],
  );

/* ---- 1 · per-route JSON-LD + metadata ---------------------------------- */
const dashRe = /[—–]/;
const csvMap = new Map(csv.map((r) => [r.path, r]));

for (const path of ROUTES) {
  const { status, body } = await get(path);
  check(`route ${path}: 200`, status === 200);
  if (status !== 200) continue;

  const scripts = ldScripts(body);
  check(`${path}: exactly 1 ld+json script`, scripts.length === 1, `got ${scripts.length}`);
  if (scripts.length === 1) {
    let g = null;
    try {
      g = JSON.parse(scripts[0]);
      check(`${path}: valid JSON`, true);
    } catch {
      check(`${path}: valid JSON`, false);
    }
    if (g) {
      const nodes = g["@graph"] || [];
      check(`${path}: single @graph`, Array.isArray(nodes) && g["@context"] === "https://schema.org");
      const ids = nodes.map((n) => n["@id"]).filter(Boolean);
      for (const id of GLOBAL_IDS) {
        check(`${path}: global id ${id.split("/").pop()}`, ids.includes(id));
      }
      check(`${path}: no [CONFIRM`, !scripts[0].includes("[CONFIRM"));
      check(`${path}: no em/en dash`, !dashRe.test(scripts[0]));
      check(
        `${path}: no AggregateRating/Review`,
        !/AggregateRating|"Review"|"review"/.test(scripts[0]),
      );
      check(`${path}: no offers/price`, !/"offers"|"price":/.test(scripts[0]));
    }
  }

  const canon = body.match(/rel="canonical" href="([^"]+)"/)?.[1];
  check(`${path}: canonical`, canon === `${SITE}${path}`, canon || "none");

  const title = body.match(/<title>([^<]+)<\/title>/)?.[1] ?? "";
  const desc = body.match(/name="description" content="([^"]+)"/)?.[1] ?? "";
  const row = csvMap.get(path);
  if (row) {
    const suffix = " | Pristine Poliklinic";
    const expected =
      row.title.endsWith(suffix) || (row.title + suffix).length > 60
        ? row.title
        : row.title + suffix;
    check(`${path}: title = seo-meta.csv`, title === expected, `got "${title}"`);
    check(`${path}: title <= 60`, title.length <= 60, `${title.length}`);
    check(`${path}: description = seo-meta.csv`, decode(desc) === row.description);
    check(`${path}: description <= 155`, row.description.length <= 155);
  }
  check(`${path}: og:locale en_IN`, body.includes('"og:locale" content="en_IN"'));
  check(`${path}: og:site_name`, body.includes('og:site_name" content="Pristine Poliklinic"'));
  check(`${path}: twitter card`, body.includes('twitter:card" content="summary_large_image"'));
  check(
    `${path}: prelaunch noindex meta`,
    body.includes('name="robots" content="noindex'),
  );
}
function decode(s) {
  return s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
}

/* ---- 2 · deep graph checks ---------------------------------------------- */
async function graph(path) {
  const { body } = await get(path);
  return JSON.parse(ldScripts(body)[0])["@graph"];
}
const nodeById = (g, suffix) => g.find((n) => (n["@id"] || "").endsWith(suffix));
const nodeByType = (g, t) =>
  g.find((n) => n["@type"] === t || (Array.isArray(n["@type"]) && n["@type"].includes(t)));

// home
{
  const g = await graph("/");
  const clinic = nodeById(g, "#clinic");
  const doc = nodeById(g, "#dr-divya-sahai");
  check("home: clinic full (address+hours)", !!clinic?.address?.addressLocality && !!clinic.openingHoursSpecification);
  check("home: clinic medicalSpecialty", JSON.stringify(clinic?.medicalSpecialty) === '["PlasticSurgery","Dermatologic"]');
  check("home: physician full (jobTitle)", doc?.jobTitle === "Cosmetic and maxillofacial surgeon");
  check("home: physician no Dermatology", JSON.stringify(doc).indexOf("Dermatolog") === -1);
  check("home: physician credentials", (doc?.hasCredential || []).length === 2);
  check("home: clinic isAcceptingNewPatients", clinic?.isAcceptingNewPatients === true);
  check("home: clinic no priceRange (CONFIRM dropped)", !("priceRange" in (clinic || {})));
  check("home: clinic no geo/hasMap (CONFIRM dropped)", !clinic?.geo && !clinic?.hasMap);
  check("home: WebPage about clinic", nodeByType(g, "WebPage")?.about?.["@id"] === `${SITE}/#clinic`);
  const faq = nodeByType(g, "FAQPage");
  check("home: FAQPage 5 questions", faq?.mainEntity?.length === 5, `${faq?.mainEntity?.length}`);
}

// doctor page
{
  const g = await graph("/dr-divya-sahai/");
  const pp = nodeByType(g, "ProfilePage");
  check("doctor: ProfilePage mainEntity", pp?.mainEntity?.["@id"] === `${SITE}/#dr-divya-sahai`);
  const doc = nodeById(g, "#dr-divya-sahai");
  check("doctor: jobTitle exact", doc?.jobTitle === "Cosmetic and maxillofacial surgeon");
  check("doctor: knowsAbout present", (doc?.knowsAbout || []).length >= 4);
  check("doctor: image", !!doc?.image);
  check("doctor: breadcrumb 2 items", nodeByType(g, "BreadcrumbList")?.itemListElement?.length === 2);
  check("doctor: no specialty claims", !doc?.medicalSpecialty);
}

// one hub
{
  const g = await graph("/treatments/skin-care/");
  const cp = nodeByType(g, "CollectionPage");
  const il = nodeByType(g, "ItemList");
  check("hub: CollectionPage", !!cp);
  check("hub: ItemList with treatment refs", (il?.itemListElement || []).length >= 6);
  check("hub: hasPart treatment webpages", (cp?.hasPart || []).every((p) => p["@id"]?.includes("#webpage")));
}

// three treatments
const ALSO = {
  "laser-hair-reduction": /Also called:[\s\S]*?anchahe baal/,
  "pigmentation-melasma": /Also called:[\s\S]*?jhaiyan/i,
  "anti-wrinkle-injections": /Also called:[\s\S]*?jhurriyan/i,
};
for (const slug of ["laser-hair-reduction", "pigmentation-melasma", "anti-wrinkle-injections"]) {
  const p = `/treatments/${slug}/`;
  const g = await graph(p);
  const t = TREATMENTS.find((x) => x.data.slug === slug);
  const mwp = nodeByType(g, "MedicalWebPage");
  const proc = nodeByType(g, "MedicalProcedure");
  check(`${slug}: MedicalWebPage`, !!mwp);
  check(`${slug}: MedicalProcedure`, !!proc);
  check(`${slug}: reviewedBy doctor`, mwp?.reviewedBy?.["@id"] === `${SITE}/#dr-divya-sahai`);
  check(`${slug}: lastReviewed`, mwp?.lastReviewed === t.data.lastReviewed);
  check(`${slug}: medicalAudience Patient`, mwp?.medicalAudience?.audienceType === "Patient");
  check(`${slug}: speakable [data-answer]`, (mwp?.speakable?.cssSelector || []).includes("[data-answer]"));
  check(`${slug}: primaryImageOfPage`, !!mwp?.primaryImageOfPage?.url);
  check(`${slug}: procedure procedureType`, proc?.procedureType?.includes("schema.org/"));
  check(`${slug}: procedure howPerformed`, (proc?.howPerformed || "").length > 60);
  check(`${slug}: procedure provider clinic`, proc?.provider?.["@id"] === `${SITE}/#clinic`);
  const faqN = nodeByType(g, "FAQPage");
  check(`${slug}: FAQPage count == content`, faqN?.mainEntity?.length === t.data.faqs.length);

  const { body } = await get(p);
  check(`${slug}: visible also-called`, ALSO[slug].test(body));
  check(
    `${slug}: alternateName present`,
    (proc?.alternateName || []).length >= 1,
    JSON.stringify(proc?.alternateName),
  );
  // crumbs match
  const visCrumbs = [...body.matchAll(/<nav class="crumbs"[\s\S]*?<\/nav>/g)]
    .flatMap((m) => [...m[0].matchAll(/>([^<>\/]{2,60})<\/(?:a|span)>/g)].map((x) => x[1].trim()))
    .filter((x) => x && x !== "/" && !x.startsWith("<"));
  const bc = nodeByType(g, "BreadcrumbList")?.itemListElement?.map((i) => i.name) ?? [];
  check(`${slug}: crumbs match`, JSON.stringify(visCrumbs) === JSON.stringify(bc), `${JSON.stringify(visCrumbs)} vs ${JSON.stringify(bc)}`);
}

// contact
{
  const g = await graph("/contact/");
  check("contact: ContactPage", !!nodeByType(g, "ContactPage"));
  check("contact: full clinic", !!nodeById(g, "#clinic")?.address);
  check("contact: contactPoint", !!nodeById(g, "#clinic")?.contactPoint?.telephone);
}

// faq
{
  const g = await graph("/faq/");
  const fp = nodeByType(g, "FAQPage");
  const { body } = await get("/faq/");
  const visibleQ = (body.match(/<summary>/g) || []).length;
  const faqMd = rd("resources/content/faq.md");
  const allConfirmAnswers = [...faqMd.matchAll(/a: "(\[CONFIRM[^\]]*\]?)"/g)].length;
  const expectedQ = visibleQ - allConfirmAnswers;
  check(
    "faq: FAQPage covers confirmable questions",
    fp?.mainEntity?.length === expectedQ,
    `${fp?.mainEntity?.length} vs ${expectedQ} (${allConfirmAnswers} all-CONFIRM answers dropped)`,
  );
  check("faq: every Question has Answer", (fp?.mainEntity || []).every((q) => q.acceptedAnswer?.text));
}

// journal index
{
  const g = await graph("/journal/");
  check("journal: CollectionPage", !!nodeByType(g, "CollectionPage"));
  check("journal: ItemList 7 posts", nodeByType(g, "ItemList")?.itemListElement?.length === 7);
}

// two articles
for (const slug of ["why-hair-falls-and-what-can-help", "what-causes-pigmentation"]) {
  const g = await graph(`/journal/${slug}/`);
  const bp = nodeByType(g, "BlogPosting");
  const a = ARTICLES.find((x) => x.data.slug === slug);
  check(`${slug}: BlogPosting`, !!bp);
  check(`${slug}: headline`, bp?.headline === a.data.title);
  check(`${slug}: datePublished`, bp?.datePublished === a.data.datePublished);
  check(`${slug}: dateModified`, bp?.dateModified === a.data.dateModified);
  check(`${slug}: author+reviewer+publisher`, bp?.author?.["@id"] === `${SITE}/#dr-divya-sahai` && bp?.reviewedBy?.["@id"] === `${SITE}/#dr-divya-sahai` && bp?.publisher?.["@id"] === `${SITE}/#clinic`);
  check(`${slug}: wordCount > 0`, (bp?.wordCount || 0) > 100);
  check(`${slug}: articleSection`, bp?.articleSection === a.data.category);
  check(`${slug}: MedicalCondition about`, (bp?.about || []).some((c) => c["@type"] === "MedicalCondition"));
}

// legal
{
  const g = await graph("/privacy-policy/");
  check("legal: WebPage", !!nodeByType(g, "WebPage"));
  check("legal: breadcrumb", !!nodeByType(g, "BreadcrumbList"));
}

// stable ids on treatment
{
  const g = await graph("/treatments/laser-hair-reduction/");
  const ids = g.map((n) => n["@id"]).filter(Boolean);
  const p = `${SITE}/treatments/laser-hair-reduction/`;
  for (const id of [`${p}#webpage`, `${p}#procedure`, `${p}#breadcrumb`, `${p}#faq`]) {
    check(`stable id ${id.split("#")[1]}`, ids.includes(id));
  }
}

/* ---- 3 · redirects ------------------------------------------------------- */
for (const r of REDIRECTS) {
  const res = await get(r.source);
  const expect = r.destination;
  const abs = `${BASE}${r.destination}`;
  check(
    `redirect ${r.source}: one 301`,
    res.status === 301 && (res.location === expect || res.location === abs),
    `${res.status} -> ${res.location}`,
  );
  if (res.status === 301) {
    const dest = await get(new URL(res.location, BASE).pathname);
    check(`redirect ${r.source}: dest 200`, dest.status === 200, `${dest.status}`);
  }
}
// case-insensitive
for (const src of ["/About-Us", "/BLOG", "/Laser-Hair-Removal"]) {
  const res = await get(src);
  check(`case redirect ${src}: 301`, res.status === 301, `${res.status} -> ${res.location}`);
}

/* ---- 4 · robots + headers ------------------------------------------------ */
{
  const res = await get("/robots.txt");
  check("robots.txt: prelaunch file", res.body === rd("public-seo/robots.prelaunch.txt"));
  check("robots.txt: status 200", res.status === 200);
}
for (const path of ["/", "/faq/", "/journal/what-causes-pigmentation/"]) {
  const res = await get(path);
  check(`${path}: X-Robots-Tag noindex`, res.headers["x-robots-tag"] === "noindex, nofollow");
  check(`${path}: HSTS`, res.headers["strict-transport-security"] === "max-age=63072000; includeSubDomains; preload");
  check(`${path}: nosniff`, res.headers["x-content-type-options"] === "nosniff");
  check(`${path}: referrer-policy`, res.headers["referrer-policy"] === "strict-origin-when-cross-origin");
  check(`${path}: permissions-policy`, res.headers["permissions-policy"] === "camera=(), microphone=(), geolocation=(), interest-cohort=()");
  check(`${path}: x-frame`, res.headers["x-frame-options"] === "SAMEORIGIN");
  check(`${path}: CSP`, (res.headers["content-security-policy"] || "").includes("default-src 'self'"));
}

/* ---- 5 · sitemap (prelaunch = empty) -------------------------------------- */
{
  const res = await get("/sitemap.xml");
  check("sitemap: 200", res.status === 200);
  check("sitemap: empty prelaunch", !res.body.includes("<loc>"));
}

/* ---- 6 · OG images -------------------------------------------------------- */
const PNG = [0x89, 0x50, 0x4e, 0x47];
for (const p of [
  "/opengraph-image",
  "/dr-divya-sahai/opengraph-image",
  "/treatments/laser-hair-reduction/opengraph-image",
  "/journal/what-causes-pigmentation/opengraph-image",
]) {
  const r = await api.get(`${BASE}${p}`);
  const buf = Buffer.from(await r.body());
  const isPng = PNG.every((b, i) => buf[i] === b);
  const dims = isPng ? `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}` : "?";
  check(`og ${p}: 200 png 1200x630`, r.status() === 200 && isPng && dims === "1200x630", `${r.status()} ${dims}`);
}

/* ---- 7 · launch-mode checks (optional second server) ---------------------- */
if (LAUNCH) {
  const lget = async (path, host) => {
    const r = await api.get(`${LAUNCH}${path}`, {
      maxRedirects: 0,
      headers: host ? { host } : undefined,
    });
    return { status: r.status(), headers: r.headers(), body: await r.text() };
  };
  const prod = "www.pristinepoliklinic.com";

  const rl = await lget("/robots.txt", prod);
  check("launch robots.txt == launch file", rl.body === rd("public-seo/robots.launch.txt"));
  const rlLocal = await lget("/robots.txt");
  check("launch robots on non-prod host == prelaunch", rlLocal.body === rd("public-seo/robots.prelaunch.txt"));

  const hp = await lget("/", prod);
  check("launch home: no X-Robots-Tag", !hp.headers["x-robots-tag"]);
  check(
    "launch home: meta index+preview",
    hp.body.includes('name="robots" content="index, follow') &&
      hp.body.includes("max-image-preview:large") &&
      hp.body.includes("max-snippet:-1"),
  );
  const lp = await lget("/faq/");
  check("launch non-prod host keeps X-Robots-Tag", lp.headers["x-robots-tag"] === "noindex, nofollow");

  const sm = await lget("/sitemap.xml", prod);
  const locs = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  check("launch sitemap: 41 urls", locs.length === 41, `${locs.length}`);
  check("launch sitemap: lastModified dates", (sm.body.match(/lastmod/g) || []).length >= 30);
  check("launch sitemap: image entries", sm.body.includes("<image:image>"));
  check("launch sitemap: no thank-you/styleguide", !sm.body.includes("thank-you") && !sm.body.includes("styleguide"));

  const ty = await lget("/thank-you/", prod);
  check("launch thank-you still noindex", ty.body.includes('name="robots" content="noindex'));
  const sg = await lget("/styleguide/", prod);
  check("launch styleguide 404s", sg.status === 404, `${sg.status}`);
}

/* ---- summary -------------------------------------------------------------- */
const fails = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"} ${r.name}${r.extra ? ` — ${r.extra}` : ""}`);
console.log(`\n${results.length - fails.length}/${results.length} passed`);
writeFileSync(
  "qa/phase7-out.txt",
  results.map((r) => `${r.ok ? "PASS" : "FAIL"} ${r.name}${r.extra ? ` — ${r.extra}` : ""}`).join("\n") + `\n\n${results.length - fails.length}/${results.length} passed\n`,
);
await browser.close();
process.exit(fails.length ? 1 : 0);
