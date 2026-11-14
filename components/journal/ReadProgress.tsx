"use client";

import { useEffect, useRef } from "react";

/**
 * Fixed 3px bar under the header, ported from the reference: the fill is the
 * viewport-centre position inside .art .body. Harmless without JS (scaleX 0)
 * and under reduced motion.
 */
export function ReadProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bar.current;
    const body = document.querySelector<HTMLElement>(".art .body");
    if (!el || !body) return;
    const onScroll = () => {
      const r = body.getBoundingClientRect();
      const p = Math.min(
        1,
        Math.max(0, (window.innerHeight * 0.5 - r.top) / r.height),
      );
      el.style.transform = `scaleX(${p})`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return <div ref={bar} className="rprog" aria-hidden="true" />;
}
