import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = new URLSearchParams(process.argv[2] ?? "").get("out") ?? "qa/screens/phase-1";
fs.mkdirSync(OUT, { recursive: true });

const shots = [
  { name: "styleguide-1440", url: "/styleguide/", width: 1440, height: 900 },
  { name: "styleguide-390", url: "/styleguide/", width: 390, height: 844 },
  { name: "home-1440", url: "/", width: 1440, height: 900 },
];

const browser = await chromium.launch();
const errors = [];
for (const s of shots) {
  const page = await browser.newPage({ viewport: { width: s.width, height: s.height } });
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") pageErrors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) pageErrors.push(`${r.status()} ${r.url()}`);
  });
  await page.goto(BASE + s.url, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${s.name}.png`, fullPage: true });
  console.log(`${s.name}.png  ${s.width}x${s.height}  console errors: ${pageErrors.length}`);
  pageErrors.forEach((e) => errors.push(`${s.name}: ${e}`));
  await page.close();
}
await browser.close();
if (errors.length) {
  console.log("CONSOLE ERRORS:\n" + errors.join("\n"));
  process.exit(1);
}
console.log("No console errors.");
