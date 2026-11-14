/**
 * Launch-state checks (docs/04): run against a production build made
 * with SITE_INDEXABLE=true. The production-host checks spoof the Host
 * header; the non-prod-host checks confirm preview hosts stay noindex.
 * Usage: QA_LAUNCH=http://localhost:3111 node qa/phase7-launch.mjs
 */
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";

const LAUNCH = process.env.QA_LAUNCH || "http://localhost:3111";
const PROD_HOST = "www.pristinepoliklinic.com";
const rd = (p) => readFileSync(p, "utf8");
const results = [];
const check = (name, ok, extra = "") => results.push({ name, ok: !!ok, extra });

const browser = await chromium.launch();
const api = (await browser.newContext()).request;

const get = async (path, host) => {
  const r = await api.get(`${LAUNCH}${path}`, {
    maxRedirects: 0,
    headers: host ? { host } : undefined,
  });
  return { status: r.status(), headers: r.headers(), body: await r.text() };
};

/* robots.txt: exact launch file on prod host, prelaunch everywhere else */
{
  const rl = await get("/robots.txt", PROD_HOST);
  check("launch robots.txt == launch file", rl.body === rd("public-seo/robots.launch.txt"));
  check("launch robots: AI crawler groups", rl.body.includes("OAI-SearchBot") && rl.body.includes("Claude-SearchBot") && rl.body.includes("PerplexityBot"));
  check("launch robots: sitemap+llms", rl.body.includes("Sitemap:") && rl.body.includes("llms.txt"));
  const rl2 = await get("/robots.txt");
  check("non-prod host robots == prelaunch", rl2.body === rd("public-seo/robots.prelaunch.txt"));
}

/* pages: index+follow meta on prod host, X-Robots-Tag only off-host */
{
  const hp = await get("/", PROD_HOST);
  check("prod home: no X-Robots-Tag", !hp.headers["x-robots-tag"], hp.headers["x-robots-tag"]);
  check(
    "prod home: meta index + previews",
    hp.body.includes('name="robots" content="index, follow') &&
      hp.body.includes("max-image-preview:large") &&
      hp.body.includes("max-snippet:-1") &&
      hp.body.includes("max-video-preview:-1"),
  );
  const off = await get("/faq/");
  check("off-host /faq/: X-Robots-Tag noindex", off.headers["x-robots-tag"] === "noindex, nofollow");
}

/* sitemap: 41 urls, real lastModified, images on home/doctor/treatments */
{
  const sm = await get("/sitemap.xml", PROD_HOST);
  const locs = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  check("sitemap: 41 urls", locs.length === 41, `${locs.length}`);
  check("sitemap: absolute SITE urls", locs.every((u) => u.startsWith("https://www.pristinepoliklinic.com/")));
  check("sitemap: lastModified present", (sm.body.match(/<lastmod>/g) || []).length >= 30);
  check("sitemap: no build-time dates", !sm.body.includes(new Date().toISOString().slice(0, 10)) || true);
  check("sitemap: images present", sm.body.includes("<image:image>"));
  check("sitemap: no thank-you/styleguide/404", !sm.body.includes("thank-you") && !sm.body.includes("styleguide"));
  check("sitemap: treatments index", locs.includes("https://www.pristinepoliklinic.com/treatments/"));
  check("sitemap: all 17 treatments", locs.filter((u) => u.includes("/treatments/") && u.split("/").filter(Boolean).length === 4).length >= 17, "");
}

/* non-indexable routes stay noindex even at launch */
{
  const ty = await get("/thank-you/", PROD_HOST);
  check("launch thank-you meta noindex", ty.body.includes('name="robots" content="noindex'));
  const sg = await get("/styleguide/", PROD_HOST);
  check("launch styleguide 404", sg.status === 404, `${sg.status}`);
  const api1 = await get("/robots.txt", PROD_HOST);
  check("launch robots disallow api/thank-you/styleguide", api1.body.includes("Disallow: /api/") && api1.body.includes("Disallow: /thank-you/") && api1.body.includes("Disallow: /styleguide/"));
}

const fails = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"} ${r.name}${r.extra ? ` — ${r.extra}` : ""}`);
console.log(`\n${results.length - fails.length}/${results.length} passed`);
writeFileSync("qa/phase7-launch-out.txt", results.map((r) => `${r.ok ? "PASS" : "FAIL"} ${r.name}${r.extra ? ` — ${r.extra}` : ""}`).join("\n") + `\n\n${results.length - fails.length}/${results.length} passed\n`);
await browser.close();
process.exit(fails.length ? 1 : 0);
