"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/components/motion/gsap-client";

/**
 * Concern cards: drawings play only while their card is on screen, the second
 * column drifts against the first on desktop, and the jump list marks the
 * concern currently in view.
 */
export function ConcernFx() {
  useEffect(() => {
    const sec = document.getElementById("concerns");
    if (!sec) return;
    const cards = [...sec.querySelectorAll<HTMLElement>(".cc[id]")];
    const links = new Map(
      [...sec.querySelectorAll<HTMLAnchorElement>(".co-jump a")].map((a) => [
        a.dataset.cc,
        a,
      ]),
    );
    const colB = sec.querySelector<HTMLElement>("#coColB");
    const RM = prefersReducedMotion();

    const play = new IntersectionObserver(
      (es) => es.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)),
      { threshold: 0.25 },
    );
    const spy = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const id = e.target.id.replace("cc-", "");
          links.forEach((a, k) => a.classList.toggle("on", k === id));
        }),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    cards.forEach((c) => {
      play.observe(c);
      spy.observe(c);
    });

    const mq = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    const tick = () => {
      raf = 0;
      if (!colB) return;
      if (!mq.matches || RM) {
        colB.style.transform = "";
        return;
      }
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (r.height + window.innerHeight)));
      colB.style.transform = `translate3d(0, ${(0.5 - p) * 220}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    tick();

    // Jump links scroll smoothly inside the page (and on phones, inside the row).
    const onJump = (e: Event) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(".co-jump a");
      if (!a) return;
      const card = document.getElementById(`cc-${a.dataset.cc}`);
      if (!card) return;
      e.preventDefault();
      card.scrollIntoView({
        behavior: RM ? "auto" : "smooth",
        block: "center",
        inline: "center",
      });
    };
    sec.addEventListener("click", onJump);

    return () => {
      play.disconnect();
      spy.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      sec.removeEventListener("click", onJump);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
