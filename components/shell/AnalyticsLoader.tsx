"use client";

import { useEffect } from "react";
import { useConsent } from "@/lib/consent";
import { sanitizedLocation } from "@/lib/analytics";

/**
 * Injects GA4 only after analytics consent. Consent Mode v2 defaults are set
 * before the tag loads, with ad_storage, ad_user_data and ad_personalization
 * always denied.
 */
export function AnalyticsLoader({ gaId }: { gaId?: string }) {
  const { consent } = useConsent();

  useEffect(() => {
    if (!consent?.analytics || !gaId || typeof window === "undefined") return;
    if (document.getElementById("ga4")) return;

    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function gtag(..._args: unknown[]) {
        // gtag.js only reads Arguments objects, not arrays.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
      };

    window.gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted",
    });
    window.gtag("js", new Date());
    window.gtag("config", gaId, { page_location: sanitizedLocation() });

    const s = document.createElement("script");
    s.id = "ga4";
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(s);
  }, [consent, gaId]);

  return null;
}
