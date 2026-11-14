/**
 * Entity consistency check (docs/08). Fetches rendered pages and the
 * machine-readable files from a running build and asserts the canonical
 * strings appear wherever the entity is named, and that no variant
 * spelling or phone format leaks in. Usage:
 *   node scripts/entity-check.mjs [baseUrl]   (default http://localhost:3110)
 */
const BASE = process.argv[2] ?? "http://localhost:3110";

const PAGES = [
  "/",
  "/contact/",
  "/dr-divya-sahai/",
  "/faq/",
  "/treatments/laser-hair-reduction/",
  "/journal/",
  "/privacy-policy/",
  "/llms.txt",
  "/llms-full.txt",
];

// Canonical values (docs/08-entity-facts.md).
const CANON = {
  name: "Pristine Poliklinic",
  street: "Gate 2, C-22, Bhagat Singh Marg",
  locality: "Tilak Nagar",
  pin: "302004",
  phoneIntl: "+91 91165 22203",
  phoneDisplay: "91165 22203",
  email: "pristinepoliklinic@gmail.com",
  hours: "11 am to 5 pm",
  doctor: "Dr. Divya Sahai",
  credentials: "MDS, FFAC",
};

// Where each canonical string must appear.
const REQUIRED = {
  "/": [CANON.name, CANON.street, CANON.locality, CANON.phoneDisplay, CANON.email],
  "/contact/": [CANON.name, CANON.street, CANON.locality, CANON.pin, CANON.phoneDisplay, CANON.email, CANON.hours],
  "/dr-divya-sahai/": [CANON.doctor, CANON.credentials],
  "/llms.txt": [CANON.name, CANON.street, CANON.locality, CANON.pin, CANON.phoneIntl, CANON.email, CANON.hours, CANON.doctor],
  "/llms-full.txt": [CANON.name, CANON.street, CANON.locality, CANON.pin, CANON.phoneIntl, CANON.email, CANON.hours, CANON.doctor, CANON.credentials],
};

// Variant spellings and formats that must never appear.
const BANNED = [
  /pristine\s+polyclinic/i,
  /pristine\s+skin\s+clinic/i,
  /tilaknagar/i,
  /pristine[ \t]+poliklinic[ \t]*[-|][ \t]*\S/i, // keywords added to the name
  /\+91[\s-]?91168/, // the [CONFIRM] second phone must not leak
  /\+91-91165/, // hyphenated international format
  /91165-22203/, // hyphenated display format
];

// Phone digits as a run (919116522203) are fine inside tel/wa.me hrefs but
// must never appear in visible text.
const BANNED_VISIBLE = [/919116522203/];

const texts = new Map();
const fails = [];
const ok = (msg) => console.log(`PASS ${msg}`);
const fail = (msg) => {
  fails.push(msg);
  console.log(`FAIL ${msg}`);
};

for (const p of PAGES) {
  const res = await fetch(`${BASE}${p}`);
  if (!res.ok) {
    fail(`${p}: ${res.status}`);
    continue;
  }
  texts.set(p, await res.text());
}

for (const [p, needed] of Object.entries(REQUIRED)) {
  const text = texts.get(p);
  if (!text) continue;
  for (const needle of needed) {
    if (text.includes(needle)) ok(`${p}: contains "${needle}"`);
    else fail(`${p}: missing "${needle}"`);
  }
}

for (const [p, text] of texts) {
  for (const re of BANNED) {
    const m = text.match(re);
    if (m) fail(`${p}: banned variant "${m[0]}"`);
  }
  const visible = text
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/(?:href|src|action|content)="[^"]*"/g, '""');
  for (const re of BANNED_VISIBLE) {
    const m = visible.match(re);
    if (m) fail(`${p}: bare phone digits in visible text "${m[0]}"`);
  }
}
if (!fails.length) ok("no banned variants anywhere");

// JSON-LD telephone on the home graph must be the canonical international form.
const home = texts.get("/") ?? "";
const ld = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (ld) {
  const graph = JSON.parse(ld[1]);
  const clinic = graph["@graph"].find((n) => n["@id"]?.endsWith("#clinic"));
  if (clinic?.telephone === CANON.phoneIntl) ok("JSON-LD telephone = +91 91165 22203");
  else fail(`JSON-LD telephone is ${JSON.stringify(clinic?.telephone)}`);
  const addr = clinic?.address;
  const flat = JSON.stringify(addr ?? {});
  const addrOk =
    flat.includes(CANON.street) &&
    addr?.postalCode === CANON.pin &&
    flat.includes("Tilak Nagar") &&
    flat.includes("Jaipur");
  if (addrOk) ok("JSON-LD address exact");
  else fail(`JSON-LD address mismatch: ${flat}`);
} else {
  fail("home page has no ld+json script");
}

console.log(`\n${fails.length ? `${fails.length} FAILURES` : "entity check ok"}`);
process.exit(fails.length ? 1 : 0);
