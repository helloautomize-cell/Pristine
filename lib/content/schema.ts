import { z } from "zod";

export const Faq = z.object({ q: z.string().min(8), a: z.string().min(20) });

export const Treatment = z.object({
  type: z.literal("treatment"),
  slug: z.string(),
  name: z.string(),
  group: z.enum(["skin-care", "injectables", "laser", "hair-restoration"]),
  groupName: z.string(),
  title: z.string().max(60),
  description: z.string().max(155),
  h1: z.string(),
  h1Accent: z.string(),
  lede: z.string(),
  answer: z.string().min(150).max(600),
  image: z.string(),
  imageAlt: z.string().min(10),
  icon: z.string(),
  schema: z.object({
    type: z.literal("MedicalProcedure"),
    procedureType: z.enum(["NoninvasiveProcedure", "PercutaneousProcedure"]),
  }),
  glance: z
    .array(z.object({ label: z.string(), value: z.string(), note: z.string() }))
    .length(4),
  howHeading: z.string(),
  layers: z.array(z.number().int().min(0).max(3)),
  layerNote: z.string(),
  fitYes: z.array(z.string()).min(3),
  fitNo: z.array(z.string()).min(3),
  areasHeading: z.string(),
  areas: z.array(z.string()),
  steps: z.array(z.object({ title: z.string(), text: z.string() })).min(3),
  courseIntro: z.string(),
  course: z.array(z.object({ when: z.string(), what: z.string() })),
  aftercare: z.object({
    do: z.array(z.string()),
    avoidHeading: z.string(),
    avoid: z.array(z.string()),
  }),
  risksIntro: z.string(),
  risks: z.array(z.object({ title: z.string(), text: z.string() })),
  faqs: z.array(Faq).min(4).max(8),
  related: z.array(z.string()).length(3),
  cta: z.object({ heading: z.string(), text: z.string() }),
  reviewer: z.literal("dr-divya-sahai"),
  lastReviewed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  oldUrl: z.string().startsWith("/"),
});

export const Article = z.object({
  type: z.literal("article"),
  slug: z.string(),
  title: z.string().max(60),
  description: z.string().max(155),
  h1: z.string(),
  category: z.string(),
  excerpt: z.string(),
  inBrief: z.string().min(150),
  intro: z.string(),
  datePublished: z.string(),
  dateModified: z.string(),
  readingTime: z.string(),
  author: z.string(),
  reviewer: z.string(),
  lastReviewed: z.string(),
  image: z.string(),
  imageAlt: z.string(),
  faqs: z.array(Faq),
  cta: z.object({ heading: z.string(), text: z.string() }),
  oldUrl: z.string(),
});

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Patient answer page: one question, answered first, text only (no images). */
export const Answer = z.object({
  type: z.literal("answer"),
  slug: z.string(),
  title: z.string().max(60),
  description: z.string().max(155),
  h1: z.string(),
  h1Accent: z.string(),
  category: z.string(),
  excerpt: z.string(),
  answer: z.string().min(150).max(600),
  datePublished: z.string().regex(ISO_DATE),
  dateModified: z.string().regex(ISO_DATE),
  readingTime: z.string(),
  reviewer: z.literal("dr-divya-sahai"),
  lastReviewed: z.string().regex(ISO_DATE),
  treatments: z.array(z.string()),
  faqs: z.array(Faq).min(3).max(8),
  cta: z.object({ heading: z.string(), text: z.string() }),
});

export const Legal = z.object({
  type: z.literal("legal"),
  slug: z.string(),
  title: z.string(),
  description: z.string().max(155),
  h1: z.string(),
  lede: z.string(),
  lastUpdated: z.string(),
  status: z.string(),
});

export const FaqPage = z.object({
  type: z.literal("faq"),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  groups: z.array(z.object({ group: z.string(), items: z.array(Faq) })),
});

export const Hubs = z.object({
  type: z.literal("hubs"),
  hubs: z.array(
    z.object({
      slug: z.string(),
      name: z.string(),
      title: z.string(),
      description: z.string(),
      h1: z.string(),
      answer: z.string(),
      oldUrl: z.string(),
    }),
  ),
});

export const HomePage = z.object({
  type: z.literal("page"),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  answer: z.string(),
  reviewer: z.string(),
  lastReviewed: z.string(),
});

export const Doctor = z.object({
  type: z.literal("doctor"),
  slug: z.string(),
  id: z.string(),
  title: z.string(),
  description: z.string(),
  name: z.string(),
  credentials: z.string(),
  jobTitle: z.string(),
  role: z.string(),
  answer: z.string(),
  images: z.object({
    hero: z.string(),
    portrait: z.string(),
    avatar: z.string(),
    candid: z.string(),
  }),
  facts: z.array(
    z.object({ label: z.string(), value: z.string(), note: z.string().optional() }),
  ),
  timeline: z.array(z.object({ label: z.string(), title: z.string(), text: z.string() })),
  career: z.array(z.object({ years: z.string(), role: z.string(), place: z.string() })),
  residencies: z.array(z.object({ place: z.string(), focus: z.string().optional() })),
  habits: z.array(z.object({ title: z.string(), text: z.string() })),
  promises: z.array(z.string()),
  knowsAbout: z.array(z.string()),
  reviewer: z.string(),
  lastReviewed: z.string(),
});

export type FaqItem = z.infer<typeof Faq>;
export type TreatmentData = z.infer<typeof Treatment>;
export type ArticleData = z.infer<typeof Article>;
export type AnswerData = z.infer<typeof Answer>;
export type LegalData = z.infer<typeof Legal>;
export type FaqPageData = z.infer<typeof FaqPage>;
export type HubsData = z.infer<typeof Hubs>;
export type HomePageData = z.infer<typeof HomePage>;
export type DoctorData = z.infer<typeof Doctor>;
