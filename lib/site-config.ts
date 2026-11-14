import raw from "@/resources/content/site-config.json";
import type { SiteConfigData } from "@/lib/content/site-config.schema";

// Validated at build by validateAll() (lib/content). Kept dependency-free so
// client components can import it without pulling the schema library.
export const siteConfig = raw as SiteConfigData;
export type SiteConfig = SiteConfigData;

/**
 * Directions link. Until the Google Business Profile URL is confirmed,
 * fall back to a Maps search for the clinic name and address.
 */
export function directionsUrl(): string {
  const gbp = siteConfig.social.googleBusinessProfile;
  if (!gbp.startsWith("[CONFIRM")) return gbp;
  const q = `Pristine Poliklinic, ${siteConfig.address.streetAddress}, ${siteConfig.address.addressLocality}, ${siteConfig.address.postalCode}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
