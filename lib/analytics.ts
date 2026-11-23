import { hasAnalytics } from "@/lib/consent";

/**
 * GA4 event helpers. Every helper is a no-op until analytics consent is
 * granted and gtag exists. No names, phone numbers or health details are
 * ever sent.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Page location with every query parameter stripped except utm_*. */
export function sanitizedLocation(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const u = new URL(window.location.href);
  for (const k of [...u.searchParams.keys()]) {
    if (!k.startsWith("utm_")) u.searchParams.delete(k);
  }
  return u.toString();
}

function send(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined" || !hasAnalytics() || typeof window.gtag !== "function") {
    return;
  }
  window.gtag("event", event, { ...params, page_location: sanitizedLocation() });
}

export const analytics = {
  bookClick: () => send("book_click"),
  callClick: () => send("call_click"),
  whatsappClick: () => send("whatsapp_click"),
  bookingWhatsappClick: () =>
    send("whatsapp_click", { placement: "booking_form" }),
  directionsClick: () => send("directions_click"),
  mapLoad: () => send("map_load"),
  generateLead: (formType: string) => send("generate_lead", { form_type: formType }),
};
