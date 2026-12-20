// IndexNow ping after a production build (Bing, Yandex, Seznam, Naver...).
// Plain Node 18+ ESM, no dependencies. It never fails the build: every
// error is caught and the process always exits 0.
import { readFile } from "node:fs/promises";
import path from "node:path";

const HOST = "www.pristinepoliklinic.co";
const KEY = "bad41a8795aefdc9a21231b2210fe724";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS = 10000;
const TIMEOUT_MS = 15000;

// Sitemaps written by this build, checked before falling back to the live one.
const LOCAL_SITEMAPS = [
  ".next/server/app/sitemap.xml.body",
  "out/sitemap.xml",
  "public/sitemap.xml",
];

const log = (msg) => console.log(`[indexnow] ${msg}`);

function locs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) =>
    m[1].replace(/&amp;/g, "&").trim(),
  );
}

async function fetchText(url, signal) {
  const res = await fetch(url, { signal, headers: { "user-agent": "indexnow-build-ping" } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.text();
}

async function collectUrls(signal) {
  let xml = "";
  let source = "";
  for (const rel of LOCAL_SITEMAPS) {
    try {
      const text = await readFile(path.join(process.cwd(), rel), "utf8");
      if (/<urlset|<sitemapindex/i.test(text)) {
        xml = text;
        source = rel;
        break;
      }
    } catch {
      // not present in this build
    }
  }
  if (!xml) {
    source = `https://${HOST}/sitemap.xml`;
    xml = await fetchText(source, signal);
  }

  let urls = [];
  if (/<sitemapindex/i.test(xml)) {
    for (const child of locs(xml).slice(0, 50)) {
      try {
        urls.push(...locs(await fetchText(child, signal)));
      } catch (e) {
        log(`skipped child sitemap ${child}: ${e.message}`);
      }
      if (urls.length >= MAX_URLS) break;
    }
  } else {
    urls = locs(xml);
  }

  const onHost = (list) =>
    [...new Set(list)].filter((u) => {
      try {
        return new URL(u).hostname === HOST;
      } catch {
        return false;
      }
    });

  let result = onHost(urls);
  if (result.length === 0 && !source.startsWith("https://")) {
    // Local sitemap had no URLs on the canonical host; use the live one.
    source = `https://${HOST}/sitemap.xml`;
    result = onHost(locs(await fetchText(source, signal)));
  }
  log(`${result.length} URLs from ${source}`);
  return result.slice(0, MAX_URLS);
}

async function main() {
  if (process.env.VERCEL_ENV !== "production") {
    log(`skipped (VERCEL_ENV=${process.env.VERCEL_ENV || "unset"})`);
    return;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const urlList = await collectUrls(controller.signal);
    if (urlList.length === 0) {
      log("no URLs found, nothing submitted");
      return;
    }
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
      signal: controller.signal,
    });
    log(`submitted ${urlList.length} URLs for ${HOST}: HTTP ${res.status}`);
  } finally {
    clearTimeout(timer);
  }
}

try {
  await main();
} catch (e) {
  console.log(`[indexnow] failed (build continues): ${e && e.message ? e.message : e}`);
}
process.exit(0);
