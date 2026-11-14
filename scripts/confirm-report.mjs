/**
 * Builds every page graph with the real lib/schema builders and writes
 * .confirm-report.json — the list of [CONFIRM] properties withheld from
 * JSON-LD (docs/05 rule 5). Run: node scripts/confirm-report.mjs
 */
import { createJiti } from "jiti";
import { writeFileSync } from "node:fs";

const jiti = createJiti(import.meta.url, {
  moduleCache: false,
  alias: { "@": `${process.cwd()}` },
});
const s = await jiti.import("../lib/schema/index.ts");
const { getTreatments, getArticles, getLegals, getHubs } = await jiti.import(
  "../lib/content/index.ts",
);

s.homeGraph();
s.doctorGraph();
s.treatmentsIndexGraph();
for (const h of getHubs().data.hubs) s.hubGraph(h);
for (const t of getTreatments()) s.treatmentGraph(t.data);
s.contactGraph();
s.faqPageGraph();
s.journalGraph();
for (const a of getArticles()) s.articleGraph(a.data);
for (const l of getLegals()) s.legalGraph(l.data);
s.thankYouGraph();
s.styleguideGraph();

const dropped = s.confirmDropped();
writeFileSync(
  ".confirm-report.json",
  JSON.stringify({ generated: new Date().toISOString(), dropped }, null, 2),
);
console.log(`wrote .confirm-report.json — ${dropped.length} withheld properties`);
for (const d of dropped) console.log(`  ${d.page} :: ${d.path}`);
