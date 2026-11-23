import { z } from "zod";

const Env = z.object({
  SITE_URL: z.string().url().default("https://www.pristinepoliklinic.com"),
  SITE_INDEXABLE: z
    .string()
    .default("false")
    .transform((v) => v === "true"),
  GA4_ID: z.string().optional(),
  INDEXNOW_KEY: z.string().optional(),
});

const parsed = Env.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment: ${parsed.error.message}`);
}

export const env = parsed.data;

/** Production canonical host. Responses on any other host are noindexed. */
export const PROD_HOST = new URL(env.SITE_URL).host;

export function isIndexableRequest(host: string | null): boolean {
  return env.SITE_INDEXABLE && host === PROD_HOST;
}
