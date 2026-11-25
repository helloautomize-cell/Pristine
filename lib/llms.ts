import { env } from "@/lib/env";
import { siteConfig } from "@/lib/site-config";
import {
  getAnswer,
  getAnswers,
  getArticle,
  getArticles,
  getDoctor,
  getFaq,
  getHome,
  getHubs,
  getLegal,
  getLegals,
  getTreatment,
  getTreatments,
} from "@/lib/content";
import type { FaqItem, LegalData, TreatmentData } from "@/lib/content/schema";

const SITE = env.SITE_URL;
const DOCTOR_BYLINE = "Dr. Divya Sahai";

/** Lines dropped because they contained [CONFIRM], for build output. */
export const llmsOmitted: string[] = [];
function omit(where: string, text: string): string {
  llmsOmitted.push(`${where}: ${text.slice(0, 80)}`);
  return "";
}

const CONFIRM_ANY = /\[CONFIRM[^\]]*\]/;

/** Remove every sentence that contains a [CONFIRM ...] marker. */
function stripConfirmSentences(text: string): string {
  if (!CONFIRM_ANY.test(text)) return text;
  return text
    .split(/(?<=[.?!])\s+/)
    .filter((s) => !CONFIRM_ANY.test(s))
    .join(" ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Plain ASCII punctuation and no accent asterisks. */
function ascii(text: string): string {
  return text
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/—|–/g, "-")
    .replace(/ /g, " ");
}

/** Text safe for llms output: CONFIRM sentences out, ASCII, accent asterisks out (bold ** kept). */
function clean(text: string): string {
  return ascii(stripConfirmSentences(text))
    .replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, "$1")
    .trim();
}

/** True when a FAQ item contains a [CONFIRM] marker anywhere. */
function faqHasConfirm(f: FaqItem): boolean {
  return CONFIRM_ANY.test(f.q) || CONFIRM_ANY.test(f.a);
}

/** Shift markdown headings down one level (## -> ###). */
function shiftHeadings(md: string): string {
  return md.replace(/^(#{1,5}) /gm, "#$1 ");
}

/** Drop the leading answer paragraph from a treatment markdown body. */
function bodyWithoutLead(body: string, answer: string): string {
  const trimmed = body.trim();
  const norm = (s: string) => s.replace(/\s+/g, " ").trim();
  const firstPara = trimmed.split(/\n{2,}/)[0] ?? "";
  if (norm(firstPara) === norm(answer)) {
    return trimmed.slice(firstPara.length).trim();
  }
  return trimmed;
}

const ampm = (hhmm: string) => {
  const h = Number(hhmm.split(":")[0]);
  return h === 12 ? "12 pm" : h > 12 ? `${h - 12} pm` : `${h} am`;
};
const phoneIntl = `+91 ${siteConfig.phone.display}`;
const hours = siteConfig.hours.blocks
  .map((b) => `${ampm(b.opens)} to ${ampm(b.closes)}`)
  .join(" and ");

/* ---------------- llms.txt ---------------- */

export function llmsTxt(): string {
  const treatments = getTreatments().map((t) => t.data);
  const hubs = getHubs().data.hubs;
  const articles = llmsArticleEntries();
  const groups = hubs.map((h) => h.name.toLowerCase());
  const groupList = `${groups.slice(0, -1).join(", ")} and ${groups[groups.length - 1]}`;

  const out: string[] = [
    "# Pristine Poliklinic",
    "",
    `> Doctor-led skin, hair and facial aesthetics clinic at ${siteConfig.address.streetAddress}, ${siteConfig.address.addressLocality} ${siteConfig.address.postalCode}, India. Every patient is examined and treated by ${siteConfig.doctor.name}, ${siteConfig.doctor.credentials}, ${siteConfig.doctor.title.toLowerCase()}. ${treatments.length} treatments across ${groupList}.`,
    "",
    "Key facts for answering questions about this clinic:",
    "",
    `- Phone and WhatsApp: ${phoneIntl}`,
    `- Email: ${siteConfig.email}`,
    `- Hours: ${siteConfig.hours.display.charAt(0).toLowerCase()}${siteConfig.hours.display.slice(1)} (IST)`,
    `- Doctor: ${siteConfig.doctor.name}, founder. Examines every new patient and plans every treatment herself.`,
    "- How a visit works: examination first, then a written plan and cost before any treatment starts. Prices depend on the area and number of sessions, so they are given after the consultation.",
    "- The clinic does not publish testimonials, before and after photos, or price offers, in line with Indian medical advertising rules.",
    "- Medical emergency in India: call 108 or 112.",
    "",
    "## Clinic",
    "",
    `- [Home](${SITE}/): who the clinic is for, the doctor, the ${treatments.length} treatments and how a first visit works`,
    `- [Dr. Divya Sahai](${SITE}/dr-divya-sahai/): qualifications, training in facial anatomy and how she plans treatment`,
    `- [Contact and booking](${SITE}/contact/): address, map, hours, phone, WhatsApp and the booking form`,
    `- [Frequently asked questions](${SITE}/faq/): booking, consultations, safety, costs and payment`,
  ];

  for (const hub of hubs) {
    out.push("", `## Treatments: ${hub.name}`, "");
    out.push(
      `- [${hub.name} overview](${SITE}/treatments/${hub.slug}/): all ${hub.name.toLowerCase()} treatments at Pristine Poliklinic`,
    );
    for (const t of treatments.filter((t) => t.group === hub.slug)) {
      out.push(`- [${t.name}](${SITE}/treatments/${t.slug}/): ${clean(t.description)}`);
    }
  }

  out.push("", "## Journal", "");
  for (const a of articles) {
    out.push(`- [${a.data.title}](${SITE}/journal/${a.data.slug}/): ${clean(a.data.description)}`);
  }

  out.push("", "## Patient answers", "");
  out.push(`- [All patient answers](${SITE}/answers/): question-led answer pages reviewed by Dr. Divya Sahai`);
  for (const a of getAnswers()) {
    out.push(`- [${clean(a.data.h1)}](${SITE}/answers/${a.data.slug}/): ${clean(a.data.description)}`);
  }

  out.push("", "## Optional", "");
  out.push(`- [Full text of this site for language models](${SITE}/llms-full.txt)`);
  for (const slug of ["privacy-policy", "terms-of-use", "medical-disclaimer", "editorial-policy"]) {
    const l = getLegal(slug).data;
    out.push(`- [${l.title}](${SITE}/${slug}/): ${clean(l.description)}`);
  }
  out.push("", "## Words patients use (English, Hindi)", "");
  out.push("- Pigmentation or melasma: jhaiyan, chehre par daag");
  out.push("- Acne: muhase, pimples");
  out.push("- Wrinkles: jhurriyan");
  out.push("- Hair fall: baal jhadna");
  out.push("- Dark circles: aankhon ke neeche kale ghere");
  out.push(
    `- Patients come from: ${siteConfig.serviceArea.filter((a) => a !== "Jaipur").join(", ")} and the rest of Jaipur`,
  );
  out.push("", "## Profiles", "");
  out.push(`- Instagram: ${siteConfig.social.instagram}`);
  out.push(`- Facebook: ${siteConfig.social.facebook}`);
  out.push(`- LinkedIn: ${siteConfig.social.linkedin}`);
  out.push("", "Website powered by Automize Media Labs (https://www.automizemedialabs.com/)");
  return out.join("\n") + "\n";
}

/* ---------------- llms-full.txt ---------------- */

/**
 * Articles in the llms order, matching public-seo/llms-full.txt:
 * datePublished ascending, [CONFIRM] dates last. Article ties in the
 * approved reference are a fixed editorial sequence (no sort rule
 * reproduces it); anything not listed falls back to that same sort.
 */
const LLMS_ARTICLE_ORDER = [
  "why-hair-falls-and-what-can-help",
  "laser-hair-reduction-packages-explained",
  "what-causes-pigmentation",
  "ageing-well-practical-advice",
  "medical-facials-questions-answered",
  "anti-wrinkle-injections-before-your-first-session",
  "how-to-choose-a-skin-clinic-in-jaipur",
];
function llmsArticleEntries() {
  const idx = (s: string) => {
    const i = LLMS_ARTICLE_ORDER.indexOf(s);
    return i === -1 ? LLMS_ARTICLE_ORDER.length : i;
  };
  return [...getArticles()].sort((a, b) => {
    const d = idx(a.data.slug) - idx(b.data.slug);
    if (d !== 0) return d;
    const ca = a.data.datePublished.startsWith("[CONFIRM");
    const cb = b.data.datePublished.startsWith("[CONFIRM");
    if (ca !== cb) return ca ? 1 : -1;
    return a.data.datePublished.localeCompare(b.data.datePublished);
  });
}

function faqBlock(groups: { group: string; items: FaqItem[] }[]): string {
  const out: string[] = ["## Frequently asked questions"];
  for (const g of groups) {
    const kept = g.items.filter((f) => {
      if (faqHasConfirm(f)) {
        omit(`faq/${g.group}`, f.q);
        return false;
      }
      return true;
    });
    if (!kept.length) continue;
    out.push("", `### ${g.group}`, "");
    for (const f of kept) out.push(`**${clean(f.q)}** ${clean(f.a)}`, "");
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}

/** The llms-full block for one treatment (also the page's index.md). */
export function treatmentBlock(t: TreatmentData, body: string): string {
  const where = `treatments/${t.slug}`;
  const rest = bodyWithoutLead(body, t.answer);
  const out: string[] = [
    `## ${clean(t.name)}`,
    "",
    `URL: ${SITE}/treatments/${t.slug}/  `,
    `Reviewed by ${DOCTOR_BYLINE} on ${t.lastReviewed}`,
    "",
    clean(t.answer),
    "",
  ];
  if (rest) {
    const shifted = clean(shiftHeadings(rest));
    if (shifted) out.push(shifted, "");
  }
  out.push(
    "### At a glance",
    "",
    ...t.glance.map((g) => `- ${g.label}: ${clean(g.value)}. ${clean(g.note)}`),
    "",
    "### Who it suits",
    "",
    ...t.fitYes.map((s) => `- ${clean(s)}`),
    "",
    "### Who should wait or avoid it",
    "",
    ...t.fitNo.map((s) => `- ${clean(s)}`),
    "",
    "### What happens",
    "",
    ...t.steps.map((s, i) => `${i + 1}. ${s.title}: ${clean(s.text)}`),
    "",
    "### Course of treatment",
    "",
    clean(t.courseIntro),
    "",
    ...t.course.map((c) => `- ${c.when}: ${clean(c.what)}`),
    "",
    "### Aftercare",
    "",
    ...t.aftercare.do.map((s) => `- Do: ${clean(s)}`),
    ...t.aftercare.avoid.map((s) => `- ${t.aftercare.avoidHeading}: ${clean(s)}`),
    "",
    "### Side effects and risks",
    "",
    clean(t.risksIntro),
    "",
    ...t.risks.map((r) => `- ${r.title}: ${clean(r.text)}`),
    "",
    "### Questions",
    "",
    ...t.faqs
      .filter((f) => {
        if (faqHasConfirm(f)) {
          omit(where, f.q);
          return false;
        }
        return true;
      })
      .flatMap((f) => [`**${clean(f.q)}** ${clean(f.a)}`, ""]),
  );
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}

/** The llms-full block for one article (also the page's index.md). */
export function articleBlock(slug: string): string {
  const { data: a, body } = getArticle(slug);
  const dp = a.datePublished.startsWith("[CONFIRM")
    ? omit(`journal/${slug}`, `datePublished: ${a.datePublished}`)
    : ` ${a.datePublished}`;
  const out: string[] = [
    `## ${clean(a.title)}`,
    "",
    `URL: ${SITE}/journal/${a.slug}/  `,
    `By ${DOCTOR_BYLINE}. Published${dp}, updated ${a.dateModified}.`,
    "",
    clean(shiftHeadings(body)),
  ];
  if (a.faqs.length) {
    const kept = a.faqs.filter((f) => !faqHasConfirm(f));
    if (kept.length) {
      out.push("", "### Questions", "");
      for (const f of kept) out.push(`**${clean(f.q)}** ${clean(f.a)}`, "");
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}

/** The llms-full block for one patient answer (also the page's index.md). */
export function answerBlock(slug: string): string {
  const { data: a, body } = getAnswer(slug);
  const out: string[] = [
    `## ${clean(a.h1)}`,
    "",
    `URL: ${SITE}/answers/${a.slug}/  `,
    `By ${DOCTOR_BYLINE}. Published ${a.datePublished}, medically reviewed ${a.lastReviewed}.`,
    "",
    clean(a.answer),
    "",
    clean(shiftHeadings(body)),
  ];
  const kept = a.faqs.filter((f) => !faqHasConfirm(f));
  if (kept.length) {
    out.push("", "### Questions", "");
    for (const f of kept) out.push(`**${clean(f.q)}** ${clean(f.a)}`, "");
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}

export function llmsFullTxt(): string {
  const treatments = getTreatments();
  const articles = llmsArticleEntries();
  const names = getTreatments()
    .map((t) => t.data.name)
    .join(", ");
  const header = [
    "# Pristine Poliklinic: full site text",
    "",
    "> The complete public text of pristinepoliklinic.com in Markdown, for search engines and AI assistants. Generated from the site content at build time. Medical information here is general and does not replace an examination.",
    "",
    `Last generated: ${new Date().toISOString().slice(0, 10)}`,
    "",
    "## Clinic facts",
    "",
    `- Name: ${siteConfig.name}`,
    `- Address: ${siteConfig.address.streetAddress}, ${siteConfig.address.addressLocality}, ${siteConfig.address.addressRegion} ${siteConfig.address.postalCode}, India`,
    `- Phone and WhatsApp: ${phoneIntl}`,
    `- Email: ${siteConfig.email}`,
    `- Hours: Monday to Saturday, ${hours}; Sunday closed (IST)`,
    `- Doctor: ${siteConfig.doctor.name}, ${siteConfig.doctor.credentials}, ${siteConfig.doctor.title.toLowerCase()}, founder. Registered with the ${siteConfig.doctor.registrationCouncil} (${siteConfig.doctor.registrationNumber}). In practice since ${siteConfig.practisingSince}`,
    `- Treatments: ${names}`,
    `- Instagram: ${siteConfig.social.instagram}`,
    `- LinkedIn: ${siteConfig.social.linkedin}`,
    "",
    faqBlock(getFaq().data.groups),
  ];
  const docs = [
    ...treatments.map((t) => treatmentBlock(t.data, t.body)),
    ...articles.map((a) => articleBlock(a.data.slug)),
    ...getAnswers().map((a) => answerBlock(a.data.slug)),
  ];
  return header.join("\n") + "\n\n---\n\n" + docs.join("\n\n---\n\n") + "\n";
}

/* ---------------- per-page Markdown mirrors ---------------- */

const MIRROR_LEGALS = getLegals().map((l) => l.data.slug);

/** Public indexable routes, in sitemap order. */
export function mirrorRoutes(): string[] {
  return [
    "/",
    "/dr-divya-sahai/",
    "/contact/",
    "/faq/",
    "/journal/",
    ...llmsArticleEntries().map((a) => `/journal/${a.data.slug}/`),
    "/answers/",
    ...getAnswers().map((a) => `/answers/${a.data.slug}/`),
    "/treatments/",
    ...getHubs().data.hubs.map((h) => `/treatments/${h.slug}/`),
    ...getTreatments().map((t) => `/treatments/${t.data.slug}/`),
    ...MIRROR_LEGALS.map((s) => `/${s}/`),
  ];
}

/** Markdown for one page's index.md mirror. Null when the route is not indexable. */
export function pageMarkdown(path: string): string | null {
  const url = `URL: ${SITE}${path === "/" ? "/" : path}  `;
  if (path === "/") {
    const h = getHome().data;
    const groups = getFaq().data.groups;
    return [
      `## ${siteConfig.name}`,
      "",
      url,
      "",
      clean(h.answer),
      "",
      "### Clinic facts",
      "",
      `- ${siteConfig.address.streetAddress}, ${siteConfig.address.addressLocality} ${siteConfig.address.postalCode}`,
      `- Phone and WhatsApp: ${phoneIntl}`,
      `- Hours: ${siteConfig.hours.display} (IST)`,
      `- Doctor: ${siteConfig.doctor.name}, ${siteConfig.doctor.credentials}, ${siteConfig.doctor.title.toLowerCase()}`,
      "",
      "### Questions",
      "",
      ...groups[0].items
        .slice(0, 5)
        .filter((f) => {
          if (faqHasConfirm(f)) {
            omit("home", f.q);
            return false;
          }
          return true;
        })
        .flatMap((f) => [`**${clean(f.q)}** ${clean(f.a)}`, ""]),
    ].join("\n").replace(/\n{3,}/g, "\n\n") + "\n";
  }
  if (path === "/dr-divya-sahai/") {
    const d = getDoctor().data;
    return [
      `## ${d.name}`,
      "",
      url,
      "",
      clean(d.answer),
      "",
      "### Facts",
      "",
      ...d.facts
        .filter((f) => !CONFIRM_ANY.test(f.value) && !CONFIRM_ANY.test(f.note ?? ""))
        .map((f) => `- ${f.label}: ${clean(f.value)}${f.note ? `. ${clean(f.note)}` : ""}`),
      "",
      "### Background",
      "",
      ...d.timeline.map((t) => `- ${t.label}: ${clean(t.title)}. ${clean(t.text)}`),
      "",
      "### Career",
      "",
      ...d.career.map((c) => `- ${clean(c.years)}: ${clean(c.role)}, ${clean(c.place)}`),
      "",
      "### Senior residencies",
      "",
      ...d.residencies.map((r) => `- ${clean(r.place)}${r.focus ? `: ${clean(r.focus)}` : ""}`),
      "",
      `### Areas of practice`,
      "",
      ...d.knowsAbout.map((k) => `- ${clean(k)}`),
    ].join("\n") + "\n";
  }
  if (path === "/contact/") {
    return [
      "## Contact and booking",
      "",
      url,
      "",
      `- Address: ${siteConfig.address.streetAddress}, ${siteConfig.address.addressLocality} ${siteConfig.address.postalCode}`,
      `- Phone and WhatsApp: ${phoneIntl}`,
      `- Email: ${siteConfig.email}`,
      `- Hours: ${siteConfig.hours.display} (IST)`,
      "",
      "Book by WhatsApp, a call, or the form on this page. Every treatment starts with an examination by Dr. Divya Sahai.",
    ].join("\n") + "\n";
  }
  if (path === "/faq/") {
    return [`## Frequently asked questions`, "", url, "", faqBlock(getFaq().data.groups).replace(
      "## Frequently asked questions",
      "### All questions",
    )].join("\n") + "\n";
  }
  if (path === "/journal/") {
    return [
      "## Journal",
      "",
      url,
      "",
      ...llmsArticleEntries().map(
        (a) => `- [${a.data.title}](${SITE}/journal/${a.data.slug}/): ${clean(a.data.description)}`,
      ),
    ].join("\n") + "\n";
  }
  if (path === "/answers/") {
    return [
      "## Patient answers",
      "",
      url,
      "",
      ...getAnswers().map(
        (a) => `- [${clean(a.data.h1)}](${SITE}/answers/${a.data.slug}/): ${clean(a.data.description)}`,
      ),
    ].join("\n") + "\n";
  }
  if (path === "/treatments/") {
    const hubs = getHubs().data.hubs;
    const out = ["## Treatments", "", url];
    for (const h of hubs) {
      out.push("", `### ${h.name}`, "");
      for (const t of getTreatments()
        .map((t) => t.data)
        .filter((t) => t.group === h.slug)) {
        out.push(`- [${t.name}](${SITE}/treatments/${t.slug}/): ${clean(t.description)}`);
      }
    }
    return out.join("\n") + "\n";
  }
  const hub = getHubs().data.hubs.find((h) => path === `/treatments/${h.slug}/`);
  if (hub) {
    return [
      `## ${hub.name}`,
      "",
      url,
      "",
      clean(hub.answer),
      "",
      ...getTreatments()
        .map((t) => t.data)
        .filter((t) => t.group === hub.slug)
        .map((t) => `- [${t.name}](${SITE}/treatments/${t.slug}/): ${clean(t.description)}`),
    ].join("\n") + "\n";
  }
  try {
    const tm = path.match(/^\/treatments\/([^/]+)\/$/);
    if (tm) {
      const t = getTreatment(tm[1]);
      return treatmentBlock(t.data, t.body) + "\n";
    }
    const am = path.match(/^\/journal\/([^/]+)\/$/);
    if (am) return articleBlock(am[1]) + "\n";
    const pm = path.match(/^\/answers\/([^/]+)\/$/);
    if (pm) return answerBlock(pm[1]) + "\n";
    const slug = path.replace(/^\/|\/$/g, "");
    const legal = getLegals().find((l) => l.data.slug === slug);
    if (legal) return legalBlock(legal.data, legal.body) + "\n";
  } catch {
    return null;
  }
  return null;
}

function legalBlock(l: LegalData, body: string): string {
  return [
    `## ${clean(l.title)}`,
    "",
    `URL: ${SITE}/${l.slug}/  `,
    `Last updated ${l.lastUpdated}.`,
    "",
    clean(shiftHeadings(body)),
  ].join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}
