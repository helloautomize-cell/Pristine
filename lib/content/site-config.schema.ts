import { z } from "zod";
import raw from "@/resources/content/site-config.json";

export const SiteConfig = z.object({
  name: z.string(),
  legalName: z.string(),
  tagline: z.string(),
  description: z.string(),
  url: z.string().url(),
  locale: z.string(),
  address: z.object({
    streetAddress: z.string(),
    addressLocality: z.string(),
    addressRegion: z.string(),
    postalCode: z.string(),
    addressCountry: z.string(),
    landmark: z.string(),
  }),
  geo: z.object({ latitude: z.string(), longitude: z.string() }),
  phone: z.object({ display: z.string(), e164: z.string(), whatsapp: z.string() }),
  email: z.string().email(),
  hours: z.object({
    days: z.string(),
    blocks: z
      .array(z.object({ opens: z.string(), closes: z.string() }))
      .min(1),
    display: z.string(),
    confirm: z.string(),
  }),
  foundingYear: z.string(),
  experienceYears: z.string(),
  practisingSince: z.string(),
  social: z.object({
    instagram: z.string(),
    facebook: z.string(),
    linkedin: z.string(),
    googleBusinessProfile: z.string(),
  }),
  serviceArea: z.array(z.string()),
  emergencyLine: z.string(),
  doctor: z.object({
    id: z.string(),
    name: z.string(),
    honorific: z.string(),
    credentials: z.string(),
    title: z.string(),
    role: z.string(),
    qualifications: z.array(
      z.object({ name: z.string(), institution: z.string(), year: z.string() }),
    ),
    registration: z.string(),
    registrationCouncil: z.string(),
    registrationNumber: z.string(),
    languages: z.array(z.string()),
    knowsAbout: z.array(z.string()),
  }),
  legalLastUpdated: z.string(),
  indexable: z.boolean(),
});

export type SiteConfigData = z.infer<typeof SiteConfig>;

export function validateSiteConfig(): void {
  const parsed = SiteConfig.safeParse(raw);
  if (!parsed.success) {
    throw new Error(`resources/content/site-config.json: ${parsed.error.message}`);
  }
}
