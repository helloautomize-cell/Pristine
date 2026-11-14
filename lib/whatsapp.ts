import { siteConfig } from "@/lib/site-config";

export function waLink(pageTitle: string): string {
  const text = `Hello, I would like to book a consultation. (From: ${pageTitle})`;
  return `https://wa.me/${siteConfig.phone.whatsapp}?text=${encodeURIComponent(text)}`;
}
