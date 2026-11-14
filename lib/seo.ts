import type { Metadata } from "next";
import { env } from "@/lib/env";
import { siteConfig } from "@/lib/site-config";

export const BRAND = siteConfig.name;

/** Absolute canonical URL for a site path (path must start with "/"). */
export function absUrl(path: string): string {
  return `${env.SITE_URL}${path}`;
}

/**
 * Page metadata for every route (docs/04 §2, §3, §5):
 * title + description from content (equal to docs/seo-meta.csv), absolute
 * self canonical, openGraph (locale en_IN, site name) and twitter
 * summary_large_image. og:image/twitter:image come from each route's
 * opengraph-image.tsx convention. The brand suffix is appended only when
 * the result stays at 60 characters or less and the title does not
 * already carry it. Robots follow the SITE_INDEXABLE switch.
 */
export function buildMetadata({
  path,
  title,
  description,
  type = "website",
}: {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
}): Metadata {
  const url = absUrl(path);
  const suffix = ` | ${BRAND}`;
  const fullTitle =
    title === BRAND || title.endsWith(suffix) || (title + suffix).length > 60
      ? title
      : title + suffix;
  const indexable = env.SITE_INDEXABLE;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: {
      canonical: url,
      types: { "text/markdown": absUrl(path === "/" ? "/index.md" : `${path}index.md`) },
    },
    robots: indexable
      ? {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        }
      : { index: false, follow: false, nocache: true },
    openGraph: {
      type,
      locale: "en_IN",
      siteName: BRAND,
      url,
      title: fullTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}
