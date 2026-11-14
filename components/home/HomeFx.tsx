"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap, prefersReducedMotion } from "@/components/motion/gsap-client";

/**
 * All home-page scroll motion in one client leaf, ported from the reference
 * index.html script. Everything outside the hero lives here (the story and
 * concern sections have their own small drivers): bento reveal/spotlight/
 * counters, section reveals for the concern cards and the visit pass, the
 * horizontal treatments, the doctor's sticky three-chapter story, the clinic
 * zoom-out grid, the drawn journey rail and the section reveals. Non-GSAP
 * interactivity (treatments progress, doctor auto-advance, journey path geometry, bento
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

    // Doctor chapters: shared switcher for the pin and the mobile auto-cycle.
    const dms = q<HTMLElement>(".dm");
    const dss = q<HTMLElement>(".ds");
    const dps = q<HTMLElement>(".dr-prog i");
    let dcur = 0;
    const drSet = (i: number) => {
      if (i === dcur) return;
      dms.forEach((m, k) => {
        m.classList.toggle("was", k === dcur);
        m.classList.toggle("on", k === i);
      });
      dss.forEach((s, k) => s.classList.toggle("on", k === i));
      dps.forEach((p, k) => p.classList.toggle("on", k === i));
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

    // Native swipe progress on small screens and with reduced motion.
    const treatmentSection = q<HTMLElement>("#treatments")[0];
    const track = q<HTMLElement>("#hzTrack")[0];
    const bar = q<HTMLElement>("#hzBar")[0];
    const onTreatmentScroll = () => {
      if (!track || treatmentSection?.hasAttribute("data-pinned")) return;
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? track.scrollLeft / max : 0;
      if (bar) bar.style.transform = `scaleX(${p})`;
    };
    track?.addEventListener("scroll", onTreatmentScroll, { passive: true });
    cleanups.push(() =>
      track?.removeEventListener("scroll", onTreatmentScroll),
    );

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
          ".lib .head, .faq .h2, .jr .h2, .jr .kicker, .visit-card, .map-card",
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
        gsap.from(".co-intro > *", {
          y: 40,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.07,
          scrollTrigger: { trigger: ".concern2", start: "top 80%" },
        });
        gsap.from(".cc", {
          y: 80,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: { trigger: "#coCards", start: "top 85%" },
        });
        gsap.from(".vp-card", {
          y: 80,
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: ".vpass", start: "top 85%" },
        });
        gsap.from(".vp-main > *:not(.vp-mono)", {
          y: 36,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.08,
          delay: 0.15,
          scrollTrigger: { trigger: ".vpass", start: "top 80%" },
        });
        gsap.from(".vp-dl > div, .vp-days", {
          x: 30,
          opacity: 0,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.08,
          delay: 0.3,
          scrollTrigger: { trigger: ".vpass", start: "top 80%" },
        });

        // Original desktop horizontal scroll and progress bar.
        mm.add("(min-width: 1024px)", () => {
          if (!track || !treatmentSection) return;
          const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
          track.scrollLeft = 0;
          treatmentSection.dataset.pinned = "true";
          const tween = gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: treatmentSection,
              // Let tall stages scroll fully into view before moving sideways.
              start: "bottom bottom",
              end: () => "+=" + distance(),
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
              onUpdate: (s: { progress: number }) => {
                if (bar) bar.style.transform = `scaleX(${s.progress})`;
              },
            },
          });
          return () => {
            tween.scrollTrigger?.kill(true);
            tween.kill();
            gsap.set(track, { clearProps: "transform" });
            delete treatmentSection.dataset.pinned;
          };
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

        // Journey rail: the path draws with scroll, a glowing traveller rides
        // its tip, and each card is unveiled from the rail side, then its
        // icon draws, its number, title and text follow, and the bar fills.
        const dot = q<SVGGElement>("#jrDot")[0];
        const place = (pr: number) => {
          if (!drawP || !dot) return;
          const pt = drawP.getPointAtLength(JL * pr);
          dot.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
        };
        if (jw && drawP) {
          place(0);
          ScrollTrigger.create({
            trigger: jw,
            start: "top 65%",
            end: "bottom 70%",
            scrub: true,
            onUpdate: (s: { progress: number }) => {
              drawP.style.strokeDashoffset = String(JL * (1 - s.progress));
              place(s.progress);
            },
            onRefresh: (s: { progress: number }) => place(s.progress),
          });
        }
        jsteps.forEach((s, i) => {
          ScrollTrigger.create({
            trigger: s,
            start: "top 70%",
            end: "bottom 30%",
            toggleClass: "on",
            onLeave: () => s.classList.add("done"),
            onEnterBack: () => s.classList.remove("done"),
          });
          const fromLeft = window.innerWidth <= 860 || i % 2 === 1;
          const tl = gsap.timeline({
            scrollTrigger: { trigger: s, start: "top 88%" },
            defaults: { ease: "expo.out" },
          });
          tl.fromTo(
            s,
            {
              clipPath: fromLeft
                ? "inset(0% 100% 0% 0% round 26px)"
                : "inset(0% 0% 0% 100% round 26px)",
              x: fromLeft ? -40 : 40,
            },
            {
              clipPath: "inset(0% 0% 0% 0% round 26px)",
              x: 0,
              duration: 1.2,
              // the rail node sits outside the card, so drop the clip after
              clearProps: "clipPath",
            },
          )
            // animate the svg, not .ji: .ji has a CSS transform transition
            .from(s.querySelector(".ji svg"), { scale: 0.4, opacity: 0, duration: 0.9 }, 0.35)
            .from(
              [s.querySelector(".n"), s.querySelector("h3"), s.querySelector("p")],
              { y: 26, opacity: 0, duration: 0.8, stagger: 0.08 },
              0.4,
            );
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
