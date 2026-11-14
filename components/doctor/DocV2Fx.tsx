"use client";

import { useEffect } from "react";
import { loadGsap, prefersReducedMotion } from "@/components/motion/gsap-client";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/**
 * Motion for the redesigned doctor sections.
 * - Hero: letters rise and the portrait wipes up; on scroll the two name
 *   words part and the portrait settles (GSAP scrub).
 * - Story, habits and promise use CSS-sticky stages inside tall sections and
 *   one rAF scroll driver (no GSAP pin), so they also work if GSAP fails.
 *   Below 1024px, under reduced motion or without JS, every part is shown in
 *   order; on phones parts fade in once (class "seen").
 */
export function DocV2Fx() {
  useEffect(() => {
    const RM = prefersReducedMotion();
    const mq = window.matchMedia("(min-width: 1024px)");
    const story = document.getElementById("story");
    const habits = document.getElementById("habits");
    const promise = document.getElementById("promise");
    const hero = document.getElementById("dxHero");
    let alive = true;
    let ctx: { revert: () => void } | undefined;
    let raf = 0;
    let io: IntersectionObserver | undefined;

    const progress = (sec: HTMLElement) => {
      const r = sec.getBoundingClientRect();
      const span = sec.offsetHeight - window.innerHeight;
      return clamp(-r.top / Math.max(1, span));
    };

    /* ---------- story ---------- */
    const track = story?.querySelector<HTMLElement>(".dxs-track");
    const chs = story ? [...story.querySelectorAll<HTMLElement>(".dxs-ch")] : [];
    const fill = story?.querySelector<HTMLElement>(".dxs-fill");
    const rulerItems = story ? [...story.querySelectorAll<HTMLElement>(".dxs-ruler li")] : [];
    const tickStory = () => {
      if (!story || !track) return;
      const p = progress(story);
      const dist = track.scrollWidth - window.innerWidth;
      track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
      if (fill) fill.style.transform = `scaleX(${p.toFixed(4)})`;
      const W = window.innerWidth;
      let cur = -1;
      chs.forEach((c, i) => {
        const left = c.getBoundingClientRect().left;
        const lp = clamp((W - left) / (W * 0.85));
        c.style.setProperty("--lp", lp.toFixed(3));
        c.classList.toggle("on", lp > 0.45);
        if (lp > 0.6) cur = i;
      });
      rulerItems.forEach((li, i) => {
        li.classList.toggle("on", i === cur);
        li.classList.toggle("done", i < cur);
      });
    };

    /* ---------- habits ---------- */
    const hIts = habits ? [...habits.querySelectorAll<HTMLElement>(".dxh-it")] : [];
    const plate = habits?.querySelector<HTMLElement>(".dxh-art .dxp");
    const clipRect = plate?.querySelector<SVGRectElement>(".dxp-cliprect");
    const scan = plate?.querySelector<SVGGElement>(".dxp-scan");
    const pts = plate ? [...plate.querySelectorAll<SVGGElement>(".pt")] : [];
    const plan = plate ? [...plate.querySelectorAll<HTMLElement>(".dxp-plan li")] : [];
    const pn = plate?.querySelector<HTMLElement>(".dxp-n");
    let hStep = -1;
    const tickHabits = () => {
      if (!habits || !plate) return;
      const p = progress(habits);
      const n = hIts.length || 3;
      const f = p * n * 0.9999;
      const step = Math.floor(f);
      const sp = clamp((f - step) / 0.8);
      if (step !== hStep) {
        hStep = step;
        habits.dataset.step = String(step + 1);
        plate.classList.remove("st-1", "st-2", "st-3");
        plate.classList.add(`st-${step + 1}`);
        if (pn) pn.textContent = `0${step + 1}`;
      }
      hIts.forEach((it, i) => {
        it.classList.toggle("on", i === step);
        it.classList.toggle("done", i < step);
        it.style.setProperty("--sp", i < step ? "1" : i === step ? sp.toFixed(3) : "0");
      });
      const s1 = step === 0 ? sp : 1;
      clipRect?.setAttribute("height", String(Math.round(s1 * 420)));
      if (scan) scan.style.transform = `translateY(${(s1 * 420).toFixed(1)}px)`;
      const s2 = step === 1 ? sp : step > 1 ? 1 : 0;
      pts.forEach((g, i) => g.classList.toggle("on", s2 * pts.length > i + 0.2));
      plan.forEach((li, i) => li.classList.toggle("on", s2 * plan.length > i + 0.1));
      const s3 = step === 2 ? sp : 0;
      plate.style.setProperty("--np", clamp(s3 / 0.75).toFixed(3));
      plate.classList.toggle("stopped", step === 2 && s3 > 0.75);
    };

    /* ---------- promise ---------- */
    const qIts = promise ? [...promise.querySelectorAll<HTMLElement>(".dxq-it")] : [];
    const qNote = promise?.querySelector<HTMLElement>(".dxq-note");
    const qN = document.getElementById("dxqN");
    const tickPromise = () => {
      if (!promise || !qNote) return;
      const p = progress(promise);
      const N = qIts.length;
      const unit = 1 / (N + 1.6);
      let kept = 0;
      qIts.forEach((it, i) => {
        const on = p > unit * (i + 0.5);
        it.classList.toggle("on", on);
        if (on) kept++;
      });
      qNote.classList.toggle("signed", p > unit * (N + 0.7));
      if (qN) qN.textContent = String(kept);
    };

    /* ---------- career (all widths; reduced motion shows all) ---------- */
    const car = document.querySelector<HTMLElement>(".dcar-list");
    const carIts = car ? [...car.querySelectorAll<HTMLElement>(".dcar-it")] : [];
    let craf = 0;
    const tickCareer = () => {
      craf = 0;
      if (!car) return;
      const H = window.innerHeight;
      const r = car.getBoundingClientRect();
      const p = clamp((H * 0.72 - r.top) / Math.max(1, r.height));
      car.style.setProperty("--cp", p.toFixed(3));
      carIts.forEach((it) =>
        it.classList.toggle("on", it.getBoundingClientRect().top < H * 0.72),
      );
    };
    const onCareer = () => {
      if (!craf) craf = requestAnimationFrame(tickCareer);
    };
    if (car) {
      if (RM) {
        car.style.setProperty("--cp", "1");
        carIts.forEach((it) => it.classList.add("on"));
      } else {
        car.classList.add("is-armed");
        window.addEventListener("scroll", onCareer, { passive: true });
        tickCareer();
      }
    }

    const tick = () => {
      raf = 0;
      tickStory();
      tickHabits();
      tickPromise();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const secs = [story, habits, promise].filter(
      (s): s is HTMLElement => !!s,
    );
    const apply = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io?.disconnect();
      const live = mq.matches && !RM;
      secs.forEach((s) => {
        s.classList.toggle("is-live", live);
        s.classList.toggle("is-reveal", !live && !RM);
      });
      if (live) {
        hStep = -1;
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        tick();
        return;
      }
      // static: reset driven styles, show finished states
      if (track) track.style.transform = "";
      chs.forEach((c) => c.style.setProperty("--lp", "1"));
      qIts.forEach((it) => it.classList.add("on"));
      if (qN) qN.textContent = String(qIts.length);
      const parts = [
        ...chs,
        ...hIts,
        ...qIts,
        ...(qNote ? [qNote] : []),
      ];
      if (RM) {
        parts.forEach((el) => el.classList.add("seen", "on"));
        qNote?.classList.add("signed");
        return;
      }
      io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add("seen", "on");
            if (e.target === qNote) qNote?.classList.add("signed");
            io?.unobserve(e.target);
          }),
        { rootMargin: "0px 0px -15% 0px" },
      );
      parts.forEach((el) => io?.observe(el));
    };
    apply();
    mq.addEventListener("change", apply);

    /* ---------- hero (GSAP) ---------- */
    if (hero) {
      if (RM) hero.classList.add("drawn");
      loadGsap().then((loaded) => {
        if (!alive) return;
        if (!loaded) {
          hero.classList.add("drawn");
          return;
        }
        const { gsap } = loaded;
        ctx = gsap.context(() => {
          const tl = gsap.timeline({ delay: 0.05 });
          tl.from(".dx-w .ch", {
            yPercent: 115,
            duration: 1.3,
            ease: "expo.out",
            stagger: 0.045,
          })
            .from(
              ".dx-por img",
              {
                clipPath: "inset(100% 0% 0% 0%)",
                yPercent: 6,
                duration: 1.5,
                ease: "expo.out",
              },
              0.15,
            )
            .from(
              "[data-dxh]",
              {
                y: 26,
                opacity: 0,
                duration: 1,
                ease: "expo.out",
                stagger: 0.07,
              },
              0.45,
            )
            .add(() => hero.classList.add("drawn"), 0.9);

          const st = {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
          };
          gsap.to(".dx-w1", { xPercent: -14, ease: "none", scrollTrigger: st });
          gsap.to(".dx-w2", { xPercent: 14, ease: "none", scrollTrigger: st });
          gsap.to(".dx-por", { yPercent: 8, scale: 1.05, ease: "none", scrollTrigger: st });
        }, hero);
      });
    }

    return () => {
      alive = false;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("scroll", onCareer);
      if (craf) cancelAnimationFrame(craf);
      mq.removeEventListener("change", apply);
      io?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      ctx?.revert();
    };
  }, []);

  return null;
}
