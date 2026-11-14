"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { reopenConsent } from "@/lib/consent";
import { analytics } from "@/lib/analytics";
import { directionsUrl, siteConfig } from "@/lib/site-config";

/**
 * Email assembled on the client so the address never sits in the HTML.
 * Without JavaScript the noscript fallback shows the plain address.
 */
export function EmailLink() {
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => {
    const t = requestAnimationFrame(() => setHref(`mailto:${siteConfig.email}`));
    return () => cancelAnimationFrame(t);
  }, []);
  if (href) {
    return (
      <a className="flink" href={href}>
        <Icon name="mail" size={16} />
        {siteConfig.email}
      </a>
    );
  }
  return (
    <span className="flink fmail">
      <Icon name="mail" size={16} />
      <span>
        pristinepoliklinic [at] gmail [dot] com
        <noscript>{siteConfig.email}</noscript>
      </span>
    </span>
  );
}

export function DirectionsLink() {
  return (
    <a
      className="flink"
      href={directionsUrl()}
      target="_blank"
      rel="noopener"
      onClick={analytics.directionsClick}
    >
      <Icon name="pin" size={16} />
      Get directions
    </a>
  );
}

export function CookieSettings() {
  return (
    <button type="button" className="cset" onClick={reopenConsent}>
      Cookie settings
    </button>
  );
}
