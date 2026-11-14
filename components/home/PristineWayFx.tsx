"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/components/motion/gsap-client";

/**
 * Scroll driver for "The Pristine way". The section is tall and its stage is
 * CSS-sticky, so no pin spacer is needed: progress through the section picks
 * the chapter, moves the clock from 11:00 to 11:40 and writes the next part of
 * the note (class "is-live"). Below 1024px, with reduced motion or without JS,
 * every chapter and the whole note are shown; on phones parts fade in once
 * as they arrive (class "is-reveal").
 */
export function PristineWayFx() {
  useEffect(() => {
    const sec = document.getElementById("pway");
    if (!sec) return;
    const chs = [...sec.querySelectorAll<HTMLElement>(".pw-ch")];
    const parts = [...sec.querySelectorAll<HTMLElement>(".pn-sec")];
    const body = sec.querySelector<HTMLElement>("#pnBody");
    const time = sec.querySelector<HTMLElement>("#pwTime");
    const bar = sec.querySelector<HTMLElement>("#pwBar");
    const mq = window.matchMedia("(min-width: 1024px)");
    const RM = prefersReducedMotion();
    let cur = -1;
    let raf = 0;

    const set = (i: number) => {
      if (i === cur) return;
      cur = i;
      chs.forEach((c, k) => {
        c.classList.toggle("on", k === i);
        c.classList.toggle("done", k < i);
      });
      parts.forEach((p, k) => {
        p.classList.toggle("on", k <= i);
        p.classList.toggle("now", k === i);
      });
      // keep the part being written in view inside the paper
      if (body) {
        const target = parts[i];
        const room = body.clientHeight;
        const bottom = target.offsetTop + target.offsetHeight;
        const shift = Math.max(0, bottom - room + 8);
        body.style.setProperty("--shift", `${-shift}px`);
      }
    };

    const tick = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const span = sec.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
      const i = Math.min(chs.length - 1, Math.floor(p * chs.length * 0.999));
      set(i);
      if (time) {
        const m = Math.round(p * 40);
        time.textContent = `11:${String(m).padStart(2, "0")}`;
      }
      if (bar) bar.style.transform = `scaleX(${p})`;
      sec.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    let io: IntersectionObserver | undefined;
    const apply = () => {
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
      const live = mq.matches && !RM;
      sec.classList.toggle("is-live", live);
      sec.classList.toggle("is-reveal", !live && !RM);
      if (live) {
        cur = -1;
        window.addEventListener("scroll", onScroll, { passive: true });
        tick();
      } else {
        chs.forEach((c) => c.classList.add("on"));
        parts.forEach((p) => p.classList.add("on"));
        body?.style.setProperty("--shift", "0px");
        if (!RM) {
          io = new IntersectionObserver(
            (es) =>
              es.forEach((e) => {
                if (e.isIntersecting) {
                  e.target.classList.add("seen");
                  io?.unobserve(e.target);
                }
              }),
            { rootMargin: "0px 0px -12% 0px" },
          );
          [...chs, ...parts].forEach((el) => io?.observe(el));
        } else {
          [...chs, ...parts].forEach((el) => el.classList.add("seen"));
        }
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => {
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", apply);
      io?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
