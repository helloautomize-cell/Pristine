"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { analytics } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-config";

/**
 * Static facade that hands over to the Google Maps iframe as the map scrolls
 * into view. The iframe mounts when the component nears the viewport and the
 * facade fades out once the map finishes loading, so there is no blank flash
 * and no third-party request while the section is far off screen.
 */
export function MapFacade({
  image,
  imageAlt,
  children,
}: {
  image?: string;
  imageAlt?: string;
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [live, setLive] = useState(false);
  const q = encodeURIComponent(
    `Pristine Poliklinic, ${siteConfig.address.streetAddress}, ${siteConfig.address.addressLocality}, ${siteConfig.address.addressRegion} ${siteConfig.address.postalCode}`,
  );

  useEffect(() => {
    const el = root.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setNear(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "700px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return (
    <div ref={root} className={`map-facade${live ? " live" : ""}`}>
      {near && (
        <iframe
          title={`Map to ${siteConfig.name}`}
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => {
            setLive(true);
            analytics.mapLoad();
          }}
        />
      )}
      <div className="mf-facade" aria-hidden="true">
        {children ??
          (image ? (
            <Image
              src={image}
              alt={imageAlt ?? ""}
              fill
              sizes="(max-width: 860px) 100vw, 50vw"
            />
          ) : null)}
      </div>
    </div>
  );
}
