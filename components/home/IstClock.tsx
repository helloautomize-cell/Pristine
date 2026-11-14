"use client";

import { useEffect, useRef } from "react";

/**
 * Analog clock on the hours bento tile, hands at the current time in
 * Asia/Kolkata. Decorative: the text next to it carries the real hours.
 * Without JS the hands simply point up.
 */
export function IstClock() {
  const hh = useRef<SVGPathElement>(null);
  const mh = useRef<SVGPathElement>(null);

  useEffect(() => {
    const tick = () => {
      const n = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
      );
      const h = ((n.getHours() % 12) + n.getMinutes() / 60) * 30;
      const m = n.getMinutes() * 6 + n.getSeconds() * 0.1;
      hh.current?.setAttribute("transform", `rotate(${h} 50 50)`);
      mh.current?.setAttribute("transform", `rotate(${m} 50 50)`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <svg className="clock" viewBox="0 0 100 100" aria-hidden="true">
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="none"
        stroke="rgba(255,255,255,.18)"
        strokeWidth="2"
      />
      <g stroke="rgba(255,255,255,.5)" strokeWidth="2" strokeLinecap="round">
        <path d="M50 8v6M50 86v6M8 50h6M86 50h6" />
      </g>
      <path
        ref={hh}
        d="M50 50 L50 28"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        ref={mh}
        d="M50 50 L50 16"
        stroke="#B9A6E8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="50" cy="50" r="3.5" fill="#FFFFFF" />
    </svg>
  );
}
