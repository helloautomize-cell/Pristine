import type { gsap as GsapNS } from "gsap";
import type { ScrollTrigger as ScrollTriggerNS } from "gsap/ScrollTrigger";

export type Gsap = typeof GsapNS;
export type ScrollTrigger = typeof ScrollTriggerNS;

let cached: { gsap: Gsap; ScrollTrigger: ScrollTrigger } | null = null;
let loading: Promise<{ gsap: Gsap; ScrollTrigger: ScrollTrigger } | null> | null = null;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

/**
 * Loads GSAP + ScrollTrigger once, on the client only.
 * Ports the two hard-won rules from the reference site.js:
 * 1. CSS transitions on transform/opacity are switched off while a tween runs
 *    so they cannot fight GSAP and leave elements stuck mid-way.
 * 2. ScrollTrigger.refresh() runs on late image loads, font readiness and
 *    meaningful body-height changes.
 */
export async function loadGsap() {
  if (typeof window === "undefined" || prefersReducedMotion()) return null;
  if (cached) return cached;
  if (!loading) {
    loading = Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([g, st]) => {
        const gsap = g.gsap;
        const ScrollTrigger = st.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.config({ ignoreMobileResize: true });

        const guard =
          <A extends unknown[], R>(fn: (...a: A) => R, vi: number) =>
          (...args: A): R => {
            const vars = { ...((args[vi] as object) ?? {}) } as Record<
              string,
              unknown
            > & { onComplete?: (...a: unknown[]) => void };
            const els = gsap.utils
              .toArray(args[0] as Element | Element[] | string)
              .filter((e: unknown): e is HTMLElement => !!e && !!(e as HTMLElement).style);
            els.forEach((e) => (e.style.transition = "none"));
            const oc = vars.onComplete;
            vars.onComplete = function (this: unknown, ...a: unknown[]) {
              const st = vars.scrollTrigger as { scrub?: boolean } | undefined;
              if (!st || !st.scrub) els.forEach((e) => (e.style.transition = ""));
              if (oc) oc.apply(this, a);
            };
            args[vi] = vars as A[number];
            return fn.apply(gsap, args);
          };
        gsap.from = guard(gsap.from.bind(gsap), 1) as typeof gsap.from;
        gsap.fromTo = guard(gsap.fromTo.bind(gsap), 2) as typeof gsap.fromTo;

        let rt: ReturnType<typeof setTimeout>;
        const rf = () => {
          clearTimeout(rt);
          rt = setTimeout(() => ScrollTrigger.refresh(), 180);
        };
        document
          .querySelectorAll("img")
          .forEach((i) => {
            if (!i.complete) i.addEventListener("load", rf, { once: true });
          });
        if (document.fonts?.ready) document.fonts.ready.then(rf);
        if ("ResizeObserver" in window) {
          let lh = document.body.scrollHeight;
          new ResizeObserver(() => {
            const h = document.body.scrollHeight;
            if (Math.abs(h - lh) > 40) {
              lh = h;
              rf();
            }
          }).observe(document.body);
        }
        window.addEventListener("load", () => ScrollTrigger.refresh());

        cached = { gsap, ScrollTrigger };
        return cached;
      },
    );
  }
  return loading;
}
