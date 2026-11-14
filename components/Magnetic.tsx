"use client";

import { useRef, type ReactNode } from "react";

/**
 * Magnetic pull up to 8px on fine pointers only. Disabled under
 * prefers-reduced-motion. transform is applied directly (no CSS transition
 * on it) so it cannot fight GSAP tweens.
 */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  return (
    <span
      ref={ref}
      style={{ display: "inline-flex" }}
      onPointerMove={(e) => {
        if (
          !window.matchMedia("(pointer: fine)").matches ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const el = ref.current?.firstElementChild as HTMLElement | null;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = e.clientX - r.left - r.width / 2;
        const dy = e.clientY - r.top - r.height / 2;
        const k = Math.min(1, 8 / Math.max(1, Math.hypot(dx, dy))) * 0.25;
        el.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      }}
      onPointerLeave={() => {
        const el = ref.current?.firstElementChild as HTMLElement | null;
        if (el) el.style.transform = "";
      }}
    >
      {children}
    </span>
  );
}
