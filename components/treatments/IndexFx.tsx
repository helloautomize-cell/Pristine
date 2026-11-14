"use client";

import { useEffect } from "react";
import { finePointer, prefersReducedMotion } from "@/components/motion/gsap-client";

/**
 * Behaviours for /treatments/: the group filter buttons toggle .tcard.hide
 * (all cards stay in the HTML, so the list is complete without JS) and the
 * dark concern rows show a fixed photo that follows the cursor on fine
 * pointers, ported from the reference site.js.
 */
export function IndexFx() {
  useEffect(() => {
    const cleanups: (() => void)[] = [];

    /* ---- Filters -------------------------------------------------------- */
    const buttons = [...document.querySelectorAll<HTMLButtonElement>(".filters button")];
    const cards = [...document.querySelectorAll<HTMLElement>("#tgrid [data-g]")];
    const count = document.getElementById("tcount");
    if (buttons.length && cards.length) {
      const onClick = (b: HTMLButtonElement) => () => {
        const f = b.dataset.f ?? "all";
        buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        let n = 0;
        cards.forEach((c) => {
          const show = f === "all" || c.dataset.g === f;
          c.classList.toggle("hide", !show);
          if (show) n++;
        });
        if (count)
          count.textContent =
            f === "all"
              ? `Showing all ${n} treatments`
              : `Showing ${n} treatments in ${b.textContent?.trim()}`;
      };
      buttons.forEach((b) => {
        const fn = onClick(b);
        b.addEventListener("click", fn);
        cleanups.push(() => b.removeEventListener("click", fn));
      });
    }

    /* ---- Concern photo follows the cursor -------------------------------- */
    const rows = [...document.querySelectorAll<HTMLElement>(".crow")];
    const follow = document.getElementById("follow");
    if (rows.length && follow && finePointer() && !prefersReducedMotion()) {
      // Preload each row's image once.
      rows.forEach((r) => {
        const src = r.dataset.img;
        if (src && !follow.querySelector(`img[src="${src}"]`)) {
          const img = document.createElement("img");
          img.src = src;
          img.alt = "";
          follow.appendChild(img);
        }
      });
      const move = (e: MouseEvent) => {
        follow.style.transform = `translate(${e.clientX + 28}px, ${e.clientY - 130}px) scale(.9)`;
      };
      const enter = (r: HTMLElement) => () => {
        const src = r.dataset.img;
        follow.querySelectorAll("img").forEach((i) => i.classList.toggle("on", i.getAttribute("src") === src));
        follow.classList.add("on");
        window.addEventListener("mousemove", move);
      };
      const leave = () => {
        follow.classList.remove("on");
        window.removeEventListener("mousemove", move);
      };
      rows.forEach((r) => {
        const en = enter(r);
        r.addEventListener("mouseenter", en);
        r.addEventListener("mouseleave", leave);
        cleanups.push(() => {
          r.removeEventListener("mouseenter", en);
          r.removeEventListener("mouseleave", leave);
        });
      });
      cleanups.push(() => window.removeEventListener("mousemove", move));
    }

    return () => cleanups.forEach((f) => f());
  }, []);

  return null;
}
