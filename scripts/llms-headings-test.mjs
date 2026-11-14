/**
 * llms headings test (prompts/08 step 2): builds llms.txt and
 * llms-full.txt from content and asserts the list of ## / ### heading
 * lines matches the approved references in public-seo/ exactly.
 * Added articles would append new ## blocks, which the test tolerates
 * by matching the reference sequence in order.
 */
import { createJiti } from "jiti";
import { readFileSync } from "node:fs";

const jiti = createJiti(import.meta.url, {
  moduleCache: false,
  alias: { "@": `${process.cwd()}` },
});
const { llmsTxt, llmsFullTxt } = await jiti.import("../lib/llms.ts");

const headings = (txt) =>
  txt.split("\n").filter((l) => /^#{2,3} /.test(l));

let fails = 0;

// llms.txt: the section headings (## lines) must match exactly.
const refMap = headings(readFileSync("public-seo/llms.txt", "utf8"));
const gotMap = headings(llmsTxt());
if (refMap.join("\n") === gotMap.join("\n")) {
  console.log(`PASS llms.txt headings: ${gotMap.length} match`);
} else {
  fails++;
  console.log("FAIL llms.txt headings differ:");
  const max = Math.max(refMap.length, gotMap.length);
  for (let i = 0; i < max; i++) {
    if (refMap[i] !== gotMap[i])
      console.log(`  line ${i}: ref ${JSON.stringify(refMap[i])} got ${JSON.stringify(gotMap[i])}`);
  }
}

// llms-full.txt: every reference heading must appear in order.
const refFull = headings(readFileSync("public-seo/llms-full.txt", "utf8"));
const gotFull = headings(llmsFullTxt());
let gi = 0;
const missing = [];
for (const h of refFull) {
  const found = gotFull.indexOf(h, gi);
  if (found === -1) missing.push(h);
  else gi = found + 1;
}
if (!missing.length) {
  console.log(`PASS llms-full.txt headings: all ${refFull.length} present in order (${gotFull.length} generated)`);
} else {
  fails++;
  console.log(`FAIL llms-full.txt: ${missing.length} reference headings missing/out of order:`);
  for (const h of missing.slice(0, 20)) console.log(`  ${h}`);
}

process.exit(fails ? 1 : 0);
