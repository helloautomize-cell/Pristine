"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/components/motion/gsap-client";

/**
 * Slow drifting light inside the closing CTA, ported from the reference.
 * Paints only while the canvas is on screen; a single static frame under
 * reduced motion.
 */
export function CtaCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const cx = cv?.getContext("2d");
    if (!cv || !cx) return;

    const sz = () => {
      const r = cv.getBoundingClientRect();
      cv.width = r.width * devicePixelRatio;
      cv.height = r.height * devicePixelRatio;
    };
    sz();
    window.addEventListener("resize", sz);

    const blobs = [
      [0.2, 0.3, 0.45, "185,166,232"],
      [0.8, 0.7, 0.5, "231,184,200"],
      [0.6, 0.2, 0.35, "118,80,160"],
    ] as const;
    const paint = (t: number) => {
      const W = cv.width;
      const H = cv.height;
      cx.clearRect(0, 0, W, H);
      blobs.forEach(([bx, by, r, c], i) => {
        const x = W * (bx + Math.sin(t / 3000 + i * 2) * 0.12);
        const y = H * (by + Math.cos(t / 3600 + i) * 0.14);
        const R = Math.max(W, H) * r;
        const g = cx.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, `rgba(${c},.55)`);
        g.addColorStop(1, `rgba(${c},0)`);
        cx.fillStyle = g;
        cx.fillRect(0, 0, W, H);
      });
    };

    if (prefersReducedMotion()) {
      paint(0);
      return () => window.removeEventListener("resize", sz);
    }

    let raf = 0;
    let vis = false;
    const io = new IntersectionObserver((e) => {
      vis = e[0].isIntersecting;
    });
    io.observe(cv);
    const loop = (t: number) => {
      if (vis) paint(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", sz);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}
