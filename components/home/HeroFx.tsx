"use client";

import { useEffect } from "react";
import { loadGsap, finePointer } from "@/components/motion/gsap-client";

/**
 * Hero A "Skyline" motion, ported from the reference:
 * - Intro timeline (slats rise, h1 lines unmask, doctor rises, info fades,
 *   marquee slides up) only when GSAP is ready within 1200 ms of load;
 *   otherwise the server-rendered final layout simply stays.
 * - Light scroll parallax on the cutout and the slat stage.
 * - On fine pointers the columns lean up toward the cursor.
 */
export function HeroFx() {
  useEffect(() => {
    let alive = true;
    let ctx: { revert: () => void } | undefined;
    const offs: (() => void)[] = [];

    loadGsap().then((loaded) => {
      if (!alive || !loaded) return;
      const { gsap } = loaded;
      ctx = gsap.context(() => {
        if (performance.now() <= 1200) {
          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          tl.from(".heroA .slat", {
            scaleY: 0,
            duration: 1.4,
            stagger: { each: 0.07, from: "center" },
          }, 0)
            .from(".heroA .slat span", { opacity: 0, duration: 0.6, stagger: 0.05 }, 0.9)
            .from(".heroA .a-doc", { yPercent: 10, duration: 1.3 }, 0.35)
            .from(".heroA .a-h .ln>span", { yPercent: 110, duration: 1.2, stagger: 0.1 }, 0.3)
            .from([".heroA .a-eye", ".heroA .a-info>*"], { y: 24, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.7)
            .from(".heroA .a-bar", { yPercent: 100, duration: 1 }, 0.1);
        }

        gsap.to(".heroA .a-doc", {
          yPercent: -4,
          ease: "none",
          scrollTrigger: { trigger: ".heroA", start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".heroA .a-stage", {
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: ".heroA", start: "top top", end: "bottom top", scrub: true },
        });
      });

      if (finePointer()) {
        const hero = document.querySelector<HTMLElement>(".heroA");
        const slats = [...document.querySelectorAll<HTMLElement>(".heroA .slat")];
        const base = slats.map((s) =>
          parseFloat(s.style.getPropertyValue("--h") || "0"),
        );
        const onMove = (e: PointerEvent) =>
          slats.forEach((s, i) => {
            const r = s.getBoundingClientRect();
            const d = (e.clientX - (r.left + r.width / 2)) / 260;
            gsap.to(s, {
              height: Math.min(104, base[i] + 13 * Math.exp(-d * d)) + "%",
              duration: 0.7,
              ease: "power3.out",
              overwrite: "auto",
            });
          });
        const onLeave = () =>
          slats.forEach((s, i) =>
            gsap.to(s, {
              height: base[i] + "%",
              duration: 1,
              ease: "power3.out",
              overwrite: "auto",
            }),
          );
        hero?.addEventListener("pointermove", onMove);
        hero?.addEventListener("pointerleave", onLeave);
        offs.push(() => {
          hero?.removeEventListener("pointermove", onMove);
          hero?.removeEventListener("pointerleave", onLeave);
        });
      }
    });

    return () => {
      alive = false;
      offs.forEach((f) => f());
      ctx?.revert();
    };
  }, []);

  return null;
}
