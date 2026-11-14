"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap } from "@/components/motion/gsap-client";

/**
 * Contact-page behaviours: marks the current day in the hours table (computed
 * in Asia/Kolkata, so it works without GSAP) and gives the bleed photo a
 * gentle parallax under full motion.
 */
export function ContactFx({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return;

    const istDay = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    ).getDay();
    root
      .querySelector(`.hours div[data-d="${istDay}"]`)
      ?.classList.add("today");

    let ctx: { revert: () => void } | undefined;
    let alive = true;
    loadGsap().then((loaded) => {
      if (!alive || !loaded) return;
      const { gsap } = loaded;
      ctx = gsap.context(() => {
        gsap.fromTo(
          ".bleed img",
          { yPercent: -6, scale: 1.12 },
          {
            yPercent: 6,
            scale: 1.12,
            ease: "none",
            scrollTrigger: {
              trigger: ".bleed",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }, root);
    });
    return () => {
      alive = false;
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={scope} className="inner-fx">
      {children}
    </div>
  );
}
