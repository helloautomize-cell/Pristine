"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { Button } from "./Button";
import { analytics } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-config";

/**
 * Static facade + "Load Google Map" button. The Google Maps iframe is
 * mounted only after the visitor clicks, so no third-party request happens
 * before that. `children` may supply a custom facade visual instead of an
 * image.
 */
export function MapFacade({
  image,
  imageAlt,
  label = "Load Google Map",
  children,
}: {
  image?: string;
  imageAlt?: string;
  label?: string;
  children?: ReactNode;
}) {
  const [live, setLive] = useState(false);
  const q = encodeURIComponent(
    `Pristine Poliklinic, ${siteConfig.address.streetAddress}, ${siteConfig.address.addressLocality}, ${siteConfig.address.addressRegion} ${siteConfig.address.postalCode}`,
  );
  return (
    <div className={`map-facade${live ? " live" : ""}`}>
      {live ? (
        <iframe
          title={`Map to ${siteConfig.name}`}
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={analytics.mapLoad}
        />
      ) : (
        <>
          {children ??
            (image ? (
              <Image src={image} alt={imageAlt ?? ""} fill sizes="(max-width: 860px) 100vw, 50vw" />
            ) : null)}
          <span className="mf-btn">
            <Button variant="light" arrow={false} onClick={() => setLive(true)}>
              {label}
            </Button>
          </span>
        </>
      )}
    </div>
  );
}
