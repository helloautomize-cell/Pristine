import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import {
  getAnswers,
  getArticles,
  getDoctor,
  getHome,
  getHubs,
  getLegals,
  getTreatments,
} from "@/lib/content";
import { getGuides } from "@/lib/content/guides";

const abs = (p: string) => `${env.SITE_URL}${p}`;

/**
 * XML sitemap. Only indexable routes; no /thank-you/.
 * lastModified comes from real content dates
 * (lastReviewed / dateModified / lastUpdated), never build time.
 * Empty while SITE_INDEXABLE is false.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!env.SITE_INDEXABLE) return [];

  const out: MetadataRoute.Sitemap = [];
  const add = (
    path: string,
    lastModified?: string,
    images?: string[],
  ) => {
    out.push({
      url: abs(path),
      ...(lastModified ? { lastModified } : {}),
      ...(images?.length ? { images: images.map(abs) } : {}),
    });
  };

  const home = getHome().data;
  const doctor = getDoctor().data;
  add("/", home.lastReviewed, [
    "/images/doctor/dr-divya-sahai-hero.jpg",
    "/images/clinic/clinic-front.jpg",
  ]);
  add("/dr-divya-sahai/", doctor.lastReviewed, [
    "/images/doctor/dr-divya-sahai-portrait.jpg",
  ]);

  add("/treatments/");
  for (const h of getHubs().data.hubs) add(`/treatments/${h.slug}/`);
  for (const t of getTreatments()) {
    add(`/treatments/${t.data.slug}/`, t.data.lastReviewed, [t.data.image]);
  }

  add("/contact/");
  add("/faq/");
  add("/journal/");
  for (const a of getArticles()) {
    add(`/journal/${a.data.slug}/`, a.data.dateModified, [a.data.image]);
  }
  const answers = getAnswers();
  add("/answers/", answers[0]?.data.dateModified);
  for (const a of answers) {
    add(`/answers/${a.data.slug}/`, a.data.dateModified);
  }
  const guides = getGuides();
  add("/guides/", guides[guides.length - 1]?.data.dateModified);
  for (const g of guides) {
    add(`/guides/${g.data.slug}/`, g.data.dateModified);
  }
  for (const l of getLegals()) add(`/${l.data.slug}/`, l.data.lastUpdated);

  return out;
}
