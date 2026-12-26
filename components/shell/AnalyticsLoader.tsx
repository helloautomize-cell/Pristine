"use client";

import { useEffect } from "react";
import { useConsent } from "@/lib/consent";
import { sanitizedLocation } from "@/lib/analytics";

/**
 * GA4 with Consent Mode v2 (advanced): the tag loads on every visit with
 * analytics_storage denied until the visitor accepts, so a visitor who has not
 * accepted sends only anonymous, cookie-free pings. ad_storage, ad_user_data
 * and ad_personalization are always denied.
 */
export function AnalyticsLoader({ gaId }: { gaId?: string }) {
  const { consent } = useConsent();

  useEffect(() => {
    if (!gaId || typeof window === "undefined") return;
    const analytics_storage = consent?.analytics ? "granted" : "denied";
    if (document.getElementById("ga4")) {
      window.gtag?.("consent", "update", { analytics_storage });
      return;
    }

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
      analytics_storage,
      wait_for_update: 500,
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
