"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap, prefersReducedMotion } from "@/components/motion/gsap-client";

/**
 * All home-page scroll motion in one client leaf, ported from the reference
 * index.html script. Everything outside the hero lives here: statement word
 * light-up and the loupe drift, bento reveal/spotlight/counters, the pinned
 * horizontal treatments (desktop) with its progress bar and counter, the
 * doctor's sticky three-chapter story, the clinic zoom-out grid, the drawn
 * journey rail and the section reveals. Non-GSAP interactivity (mobile
 * treatments progress, doctor auto-advance, journey path geometry, bento
 * spotlight) always runs; when GSAP is missing or reduced-motion is on, a
 * static fallback leaves every element in its final visible state.
 */
export function HomeFx({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const RM = prefersReducedMotion();
    const q = <T extends Element>(s: string): T[] => [
      ...(root.querySelectorAll<T>(s) ?? []),
    ];
    const cleanups: (() => void)[] = [];
    let alive = true;
    let ctx: { revert: () => void } | undefined;

    /* ---- non-GSAP parts ------------------------------------------------- */

    // Statement loupe: base position before any scroll-driven drift.
    const sb = q<HTMLElement>("#skinBase")[0];
    const sm = q<HTMLElement>("#skinMag")[0];
    const lens = (tx: number) => {
      if (!sb || !sm) return;
      sb.setAttribute("transform", `translate(${tx} 0)`);
      sm.setAttribute(
        "transform",
        `translate(180 210) scale(2.4) translate(${-180 + tx} -210)`,
      );
    };
    lens(-120);

    // Doctor chapters: shared switcher for the pin and the mobile auto-cycle.
    const dms = q<HTMLElement>(".dm");
    const dss = q<HTMLElement>(".ds");
    const dps = q<HTMLElement>(".dr-prog i");
    const drNo = q<HTMLElement>("#drNo")[0];
    let dcur = 0;
    const drSet = (i: number) => {
      if (i === dcur) return;
      dms.forEach((m, k) => {
        m.classList.toggle("was", k === dcur);
        m.classList.toggle("on", k === i);
      });
      dss.forEach((s, k) => s.classList.toggle("on", k === i));
      dps.forEach((p, k) => p.classList.toggle("on", k === i));
      if (drNo) drNo.textContent = "0" + (i + 1);
      dcur = i;
    };
    let drTimer: ReturnType<typeof setInterval> | undefined;
    if (!RM && window.matchMedia("(max-width: 1023px)").matches) {
      drTimer = setInterval(() => {
        if (!document.hidden) drSet((dcur + 1) % 3);
      }, 3600);
      cleanups.push(() => clearInterval(drTimer));
    }

    // Journey path geometry (needs real layout, so it runs on resize too).
    const jw = q<HTMLElement>("#jrWrap")[0];
    const jsvg = q<SVGSVGElement>("#jrSvg")[0];
    const base = q<SVGPathElement>("#jrBase")[0];
    const drawP = q<SVGPathElement>("#jrDraw")[0];
    const jsteps = q<HTMLElement>(".jstep");
    let gsapOn = false;
    const buildPath = () => {
      if (!jw || !jsvg || !base || !drawP) return 0;
      const h = jw.offsetHeight;
      const mobile = window.innerWidth <= 860;
      let d: string;
      if (mobile) {
        d = `M20 0 L20 ${h}`;
        jsvg.setAttribute("viewBox", `0 0 40 ${h}`);
      } else {
        jsvg.setAttribute("viewBox", `0 0 200 ${h}`);
        const n = jsteps.length;
        d = "M100 0";
        for (let i = 0; i < n; i++) {
          const y0 = (i * h) / n;
          const y1 = ((i + 1) * h) / n;
          const xs = i % 2 ? 30 : 170;
          d += ` C ${xs} ${y0 + (h / n) * 0.35} ${200 - xs} ${y1 - (h / n) * 0.35} 100 ${y1}`;
        }
      }
      base.setAttribute("d", d);
      drawP.setAttribute("d", d);
      const L = drawP.getTotalLength();
      drawP.style.strokeDasharray = String(L);
      drawP.style.strokeDashoffset = gsapOn ? String(L) : "0";
      return L;
    };
    let JL = buildPath();
    const onResize = () => {
      JL = buildPath();
    };
    window.addEventListener("resize", onResize);
    cleanups.push(() => window.removeEventListener("resize", onResize));

    // Treatments strip on mobile/tablet: native swipe scroll + progress.
    const track = q<HTMLElement>("#hzTrack")[0];
    const bar = q<HTMLElement>("#hzBar")[0];
    const hzNo = q<HTMLElement>("#hzNo")[0];
    if (track) {
      const onScr = () => {
        if (window.innerWidth >= 1024) return;
        const max = track.scrollWidth - track.clientWidth;
        const p = max > 0 ? track.scrollLeft / max : 0;
        if (bar) bar.style.transform = `scaleX(${p})`;
        if (hzNo)
          hzNo.textContent = "0" + Math.min(4, 1 + Math.floor(p * 4.4));
      };
      track.addEventListener("scroll", onScr, { passive: true });
      cleanups.push(() => track.removeEventListener("scroll", onScr));
    }

    // Bento spotlight (calm: just the light, no tilt).
    const bxs = q<HTMLElement>(".bx");
    const onSpot = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", e.clientX - r.left + "px");
      el.style.setProperty("--y", e.clientY - r.top + "px");
    };
    bxs.forEach((el) => el.addEventListener("pointermove", onSpot));
    cleanups.push(() =>
      bxs.forEach((el) => el.removeEventListener("pointermove", onSpot)),
    );

    // Final visible state when there is no animation engine.
    const fallback = () => {
      jsteps.forEach((s) => s.classList.add("on"));
      if (drawP) drawP.style.strokeDashoffset = "0";
      q<HTMLElement>(".wlight .w").forEach((w) => w.classList.add("on"));
    };

    /* ---- GSAP parts ------------------------------------------------------ */

    loadGsap().then((loaded) => {
      if (!alive) return;
      if (!loaded) {
        fallback();
        return;
      }
      gsapOn = true;
      const { gsap, ScrollTrigger } = loaded;
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();

        // Statement: words light up with scroll; armed only near the
        // viewport so text keeps full contrast for users and audits.
        const stmt = q<HTMLElement>("#stmt")[0];
        const ws = q<HTMLElement>(".wlight .w");
        if (stmt) {
          ScrollTrigger.create({
            trigger: stmt,
            start: "top 100%",
            end: "bottom 0%",
            onToggle: (s: { isActive: boolean }) =>
              stmt.classList.toggle("armed", s.isActive),
          });
          ScrollTrigger.create({
            trigger: stmt,
            start: "top 80%",
            end: "bottom 45%",
            scrub: true,
            onUpdate: (s: { progress: number }) => {
              const k = Math.round(s.progress * ws.length);
              ws.forEach((w, i) => w.classList.toggle("on", i < k));
            },
          });
          const lo = { t: -120 };
          gsap.to(lo, {
            t: -420,
            ease: "none",
            onUpdate: () => lens(lo.t),
            scrollTrigger: {
              trigger: ".statement",
              start: "top 85%",
              end: "bottom 20%",
              scrub: true,
            },
          });
          gsap.from(
            "#loupe .lens-ring,#loupe .lens-ring2,#loupe .lens-handle,#loupe .lens-bg",
            {
              scale: 0.6,
              opacity: 0,
              transformOrigin: "180px 210px",
              duration: 1.2,
              ease: "expo.out",
              stagger: 0.06,
              scrollTrigger: { trigger: "#loupe", start: "top 85%" },
            },
          );
        }

        // Counters (the "17" tile).
        q<HTMLElement>("[data-count]").forEach((el) => {
          const t = +(el.dataset.count || 0);
          const o = { v: 0 };
          ScrollTrigger.create({
            trigger: el,
            start: "top 90%",
            once: true,
            onEnter: () =>
              gsap.to(o, {
                v: t,
                duration: 1.6,
                ease: "power3.out",
                onUpdate: () => {
                  el.textContent = String(Math.round(o.v));
                },
              }),
          });
        });

        // Bento + headings + posts + faq reveals.
        gsap.from(".bx", {
          y: 60,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".bento", start: "top 85%" },
        });
        gsap.from(".why .h2, .why .head p", {
          y: 50,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.1,
          scrollTrigger: { trigger: ".why", start: "top 85%" },
        });
        q<HTMLElement>(
          ".concern .head, .lib .head, .faq .h2, .jr .h2, .jr .kicker, .visit-card, .map-card",
        ).forEach((h) =>
          gsap.from(h, {
            y: 60,
            opacity: 0,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: h, start: "top 88%" },
          }),
        );
        gsap.from(".post", {
          y: 90,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: { trigger: ".posts", start: "top 88%" },
        });
        mm.add("(min-width: 1024px)", () => {
          gsap.from(".qa", {
            x: 60,
            opacity: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: { trigger: "#qas", start: "top 85%" },
          });
        });
        mm.add("(max-width: 1023px)", () => {
          gsap.from(".qa", {
            y: 50,
            opacity: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: { trigger: "#qas", start: "top 85%" },
          });
        });
        gsap.from(".pills li", {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.05,
          scrollTrigger: { trigger: ".pills", start: "top 90%" },
        });
        gsap.from(".cta h2, .cta p, .cta .magnet-wrap, .cta .alt", {
          y: 40,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".cta", start: "top 80%" },
        });

        // Pinned horizontal treatments (desktop only).
        mm.add("(min-width: 1024px)", () => {
          const tr = q<HTMLElement>("#hzTrack")[0];
          if (!tr) return;
          const dist = () =>
            tr.scrollWidth -
            window.innerWidth +
            parseFloat(getComputedStyle(tr).paddingLeft);
          const tw = gsap.to(tr, {
            x: () => -dist(),
            ease: "none",
            scrollTrigger: {
              trigger: "#treatments",
              start: "top top",
              end: () => "+=" + dist(),
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
              onUpdate: (s: { progress: number }) => {
                if (bar) bar.style.transform = `scaleX(${s.progress})`;
                if (hzNo)
                  hzNo.textContent =
                    "0" + Math.min(4, 1 + Math.floor(s.progress * 4.4));
              },
            },
          });
          q<HTMLElement>(".panel").forEach((p) =>
            gsap.fromTo(
              p.querySelector(".pr img"),
              { xPercent: -14, scale: 1.18 },
              {
                xPercent: 0,
                scale: 1.02,
                ease: "none",
                scrollTrigger: {
                  trigger: p,
                  containerAnimation: tw,
                  start: "left right",
                  end: "center center",
                  scrub: true,
                },
              },
            ),
          );
        });

        // Doctor: pinned story on desktop, gentle reveal everywhere.
        mm.add("(min-width: 1024px)", () => {
          ScrollTrigger.create({
            trigger: "#drPin",
            start: "top top",
            end: "+=180%",
            pin: true,
            scrub: true,
            onUpdate: (s: { progress: number }) =>
              drSet(Math.min(2, Math.floor(s.progress * 3))),
          });
        });
        gsap.from(".dr-media", {
          clipPath: "inset(12% 12% 12% 12% round 32px)",
          ease: "none",
          scrollTrigger: { trigger: "#doctor", start: "top 90%", end: "top 20%", scrub: true },
        });
        gsap.from(".dr-text > *", {
          y: 50,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.07,
          scrollTrigger: { trigger: "#doctor", start: "top 70%" },
        });

        // Clinic: storefront photo zooms out into the mosaic (desktop),
        // simple row reveal on small screens.
        mm.add("(min-width: 861px)", () => {
          const pin = q<HTMLElement>("#clPin")[0];
          const grid = q<HTMLElement>("#clGrid")[0];
          const hc = q<HTMLElement>(".cg.hc")[0];
          const rest = q<HTMLElement>(".cg:not(.hc)");
          if (!pin || !grid || !hc) return;
          const geo = () => {
            const gx = grid.offsetLeft;
            const gy = grid.offsetTop;
            return {
              x:
                pin.clientWidth / 2 -
                (gx + hc.offsetLeft + hc.offsetWidth / 2),
              y:
                window.innerHeight / 2 -
                (gy + hc.offsetTop + hc.offsetHeight / 2),
              s:
                Math.max(
                  pin.clientWidth / hc.offsetWidth,
                  window.innerHeight / hc.offsetHeight,
                ) * 1.02,
            };
          };
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: pin,
              start: "top top",
              end: "+=130%",
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });
          tl.fromTo(
            hc,
            {
              x: () => geo().x,
              y: () => geo().y,
              scale: () => geo().s,
              borderRadius: 0,
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              borderRadius: 26,
              ease: "power2.inOut",
              duration: 1,
              immediateRender: true,
            },
            0,
          )
            .fromTo(
              hc.querySelector("img"),
              { scale: 1.25 },
              { scale: 1, ease: "none", duration: 1 },
              0,
            )
            .fromTo(
              rest,
              { opacity: 0, scale: 0.7, y: 120 },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                ease: "expo.out",
                duration: 0.7,
                stagger: 0.07,
              },
              0.35,
            )
            .fromTo(
              ".cl-head",
              { opacity: 0, y: 40 },
              { opacity: 1, y: 0, duration: 0.5 },
              0.55,
            );
        });
        mm.add("(max-width: 860px)", () => {
          gsap.from(".cg", {
            y: 60,
            opacity: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: { trigger: "#clGrid", start: "top 85%" },
          });
        });

        // Journey rail: path draws with scroll, steps light up.
        if (jw && drawP) {
          ScrollTrigger.create({
            trigger: jw,
            start: "top 65%",
            end: "bottom 70%",
            scrub: true,
            onUpdate: (s: { progress: number }) => {
              drawP.style.strokeDashoffset = String(JL * (1 - s.progress));
            },
          });
        }
        jsteps.forEach((s) => {
          ScrollTrigger.create({
            trigger: s,
            start: "top 70%",
            end: "bottom 30%",
            toggleClass: "on",
          });
          gsap.from(s, {
            y: 70,
            opacity: 0,
            duration: 1,
            ease: "expo.out",
            scrollTrigger: { trigger: s, start: "top 90%" },
          });
        });
      }, root);
    });

    return () => {
      alive = false;
      cleanups.forEach((f) => f());
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={scope} className="home-fx">
      {children}
    </div>
  );
}
