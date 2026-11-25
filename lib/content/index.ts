import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { renderMarkdown } from "@/lib/markdown";
import { validateSiteConfig } from "@/lib/content/site-config.schema";
import {
  Answer,
  Article,
  Doctor,
  FaqPage,
  HomePage,
  Hubs,
  Legal,
  Treatment,
  type AnswerData,
  type ArticleData,
  type DoctorData,
  type FaqPageData,
  type HomePageData,
  type HubsData,
  type LegalData,
  type TreatmentData,
} from "@/lib/content/schema";

const CONTENT = path.join(process.cwd(), "resources", "content");

export type Entry<T> = { data: T; body: string; html: string; file: string };

function load<T>(file: string, schema: z.ZodType<T>): Entry<T> {
  const abs = path.join(CONTENT, file);
  const raw = fs.readFileSync(abs, "utf8");
  const { data, content } = matter(raw);
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("; ");
    throw new Error(`Content invalid: resources/content/${file}: ${issues}`);
  }
  return { data: parsed.data, body: content, html: renderMarkdown(content), file };
}

function loadDir<T>(dir: string, schema: z.ZodType<T>): Entry<T>[] {
  return fs
    .readdirSync(path.join(CONTENT, dir))
    .filter((f) => f.endsWith(".md"))
    .map((f) => load(path.join(dir, f), schema));
}

/** Treatment order, grouped skin to hair. */
const TREATMENT_ORDER = [
  "hydrating-medical-facial",
  "anti-aging-facial",
  "chemical-peels",
  "hifu-skin-tightening",
  "skin-rejuvenation",
  "acne-scar-reduction",
  "pigmentation-melasma",
  "dark-circles-reduction",
  "large-pores-minimisation",
  "dermal-fillers",
  "non-surgical-facelift",
  "anti-wrinkle-injections",
  "laser-hair-reduction",
  "laser-pigmentation-reduction",
  "laser-tattoo-removal",
  "prp-gfc-therapy",
  "advanced-hair-regrowth",
];

let treatments: Entry<TreatmentData>[] | null = null;
export function getTreatments(): Entry<TreatmentData>[] {
  if (!treatments) {
    const all = loadDir("treatments", Treatment);
    all.sort((a, b) => TREATMENT_ORDER.indexOf(a.data.slug) - TREATMENT_ORDER.indexOf(b.data.slug));
    treatments = all;
  }
  return treatments;
}

export function getTreatment(slug: string): Entry<TreatmentData> {
  const t = getTreatments().find((t) => t.data.slug === slug);
  if (!t) throw new Error(`Treatment not found: ${slug}`);
  return t;
}

export function getHubs(): Entry<HubsData> {
  return load("hubs.md", Hubs);
}

let articles: Entry<ArticleData>[] | null = null;
export function getArticles(): Entry<ArticleData>[] {
  if (!articles) {
    articles = loadDir("articles", Article).sort((a, b) =>
      b.data.datePublished.localeCompare(a.data.datePublished),
    );
  }
  return articles;
}

export function getArticle(slug: string): Entry<ArticleData> {
  const a = getArticles().find((a) => a.data.slug === slug);
  if (!a) throw new Error(`Article not found: ${slug}`);
  return a;
}

let answers: Entry<AnswerData>[] | null = null;
/** Patient answer pages, newest first (ties by slug for a stable order). */
export function getAnswers(): Entry<AnswerData>[] {
  if (!answers) {
    answers = loadDir("answers", Answer).sort(
      (a, b) =>
        b.data.datePublished.localeCompare(a.data.datePublished) ||
        a.data.slug.localeCompare(b.data.slug),
    );
  }
  return answers;
}

export function getAnswer(slug: string): Entry<AnswerData> {
  const a = getAnswers().find((a) => a.data.slug === slug);
  if (!a) throw new Error(`Answer not found: ${slug}`);
  return a;
}

export function getLegal(slug: string): Entry<LegalData> {
  return load(path.join("legal", `${slug}.md`), Legal);
}

export function getLegals(): Entry<LegalData>[] {
  return loadDir("legal", Legal);
}

export function getFaq(): Entry<FaqPageData> {
  return load("faq.md", FaqPage);
}

export function getDoctor(): Entry<DoctorData> {
  return load(path.join("doctors", "dr-divya-sahai.md"), Doctor);
}

export function getHome(): Entry<HomePageData> {
  return load(path.join("pages", "home.md"), HomePage);
}

/** Loads and validates every content file. Call from an SSG page so the build fails on any error. */
export function validateAll(): void {
  validateSiteConfig();
  getTreatments();
  getArticles();
  getAnswers().forEach((a) => a.data.treatments.forEach((s) => getTreatment(s)));
  getLegals();
  getHubs();
  getFaq();
  getDoctor();
  getHome();
}
