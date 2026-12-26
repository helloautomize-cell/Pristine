import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { renderMarkdown } from "@/lib/markdown";
import { Faq } from "@/lib/content/schema";
import type { Entry } from "@/lib/content";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const GUIDE_ICONS = [
  "sun",
  "tube",
  "tan",
  "hand",
  "spots",
  "window",
  "body",
  "face",
  "beam",
  "hormone",
  "beard",
  "checklist",
  "ink",
  "zap",
  "bandage",
  "brush",
  "scar",
  "syringe",
  "lips",
  "eye",
  "jaw",
  "cheek",
  "calendar",
  "smile",
  "drop",
  "clock",
  "hair",
  "baby",
  "flask",
  "part",
  "thermo",
  "head",
  "hairline",
  "pill",
  "flakes",
  "helmet",
  "scales",
  "bottle",
  "moon",
  "dropper",
  "shield",
  "alert",
  "pimple",
  "search",
  "cycle",
  "torso",
  "microscope",
  "apple",
  "rings",
  "hourglass",
  "sparkle",
  "razor",
  "comb",
  "calcheck",
] as const;
export type GuideIconName = (typeof GUIDE_ICONS)[number];

/** Patient guide: pillar or supporting article in a topic cluster. Text and icons only. */
export const Guide = z.object({
  type: z.literal("guide"),
  slug: z.string(),
  title: z.string().max(100),
  description: z.string().max(170),
  h1: z.string(),
  h1Accent: z.string(),
  category: z.string(),
  role: z.enum(["pillar", "support"]),
  pillar: z.string(),
  icon: z.enum(GUIDE_ICONS),
  excerpt: z.string(),
  answer: z.string().min(150).max(800),
  datePublished: z.string().regex(ISO_DATE),
  dateModified: z.string().regex(ISO_DATE),
  readingTime: z.string(),
  reviewer: z.literal("dr-divya-sahai"),
  lastReviewed: z.string().regex(ISO_DATE),
  treatments: z.array(z.string()),
  faqs: z.array(Faq).min(3).max(10),
  cta: z.object({ heading: z.string(), text: z.string() }),
});
export type GuideData = z.infer<typeof Guide>;

/** Topic clusters, in display order. */
export const GUIDE_CLUSTERS = [
  {
    category: "Sun protection",
    eyebrow: "Sun damage and sun protection",
    heading: "Living with *Jaipur's sun*",
  },
  {
    category: "Laser hair reduction",
    eyebrow: "Laser hair reduction by body area",
    heading: "Laser hair reduction, *area by area*",
  },
  {
    category: "Laser tattoo removal",
    eyebrow: "Laser tattoo removal",
    heading: "Laser tattoo removal, *explained*",
  },
  {
    category: "Dermal fillers",
    eyebrow: "Dermal fillers by face area",
    heading: "Dermal fillers, *face area by area*",
  },
  {
    category: "Anti-wrinkle injections",
    eyebrow: "What anti-wrinkle injections can treat",
    heading: "Anti-wrinkle injections, *beyond wrinkles*",
  },
  {
    category: "Hair loss in women",
    eyebrow: "Hair loss in women",
    heading: "Hair loss in women, *at every life stage*",
  },
  {
    category: "Hair loss in men",
    eyebrow: "Male pattern baldness and receding hairline",
    heading: "Hair loss in men, *stage by stage*",
  },
  {
    category: "Daily skincare",
    eyebrow: "Daily skincare for Indian skin",
    heading: "Daily skincare, *kept simple*",
  },
  {
    category: "Types of acne",
    eyebrow: "Hormonal, adult, fungal and body acne",
    heading: "Types of acne, *told apart*",
  },
  {
    category: "Pre-wedding care",
    eyebrow: "Skin and hair before the wedding",
    heading: "Before the wedding, *month by month*",
  },
] as const;

const DIR = path.join(process.cwd(), "resources", "content", "guides");

let cache: Entry<GuideData>[] | null = null;

/** All guides, oldest first. */
export function getGuides(): Entry<GuideData>[] {
  if (!cache) {
    cache = fs
      .readdirSync(DIR)
      .filter((f) => f.endsWith(".md"))
      .map((f) => {
        const raw = fs.readFileSync(path.join(DIR, f), "utf8");
        const { data, content } = matter(raw);
        const parsed = Guide.safeParse(data);
        if (!parsed.success) {
          const issues = parsed.error.issues
            .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
            .join("; ");
          throw new Error(`Content invalid: resources/content/guides/${f}: ${issues}`);
        }
        return {
          data: parsed.data,
          body: content,
          html: renderMarkdown(content),
          file: path.join("guides", f),
        };
      })
      .sort(
        (a, b) =>
          a.data.datePublished.localeCompare(b.data.datePublished) ||
          a.data.slug.localeCompare(b.data.slug),
      );
  }
  return cache;
}

export function getGuide(slug: string): Entry<GuideData> {
  const g = getGuides().find((x) => x.data.slug === slug);
  if (!g) throw new Error(`Guide not found: ${slug}`);
  return g;
}

/** Guides in one cluster: pillar first, then supporting guides by date. */
export function clusterGuides(category: string): Entry<GuideData>[] {
  const all = getGuides().filter((g) => g.data.category === category);
  return [
    ...all.filter((g) => g.data.role === "pillar"),
    ...all.filter((g) => g.data.role !== "pillar"),
  ];
}
