"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap } from "@/components/motion/gsap-client";

/**
 * Inner-page motion and behaviours, ported from the reference inner-page
 * script: hero line entrance, [data-hero] and [data-stagger] reveals, the
 * .sfig photo wipe, the .lsvg depth-diagram timeline, session steps and
 * split cards, the course-track progress line, and the table-of-contents
 * scroll spy. The spy is functional so it runs even without GSAP; every
 * animated element is fully visible without JS or under reduced motion.
 */
export function InnerFx({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const q = <T extends Element>(s: string): T[] => [
      ...(root.querySelectorAll<T>(s) ?? []),
    ];
    const cleanups: (() => void)[] = [];
    let alive = true;
    let ctx: { revert: () => void } | undefined;

    /* ---- TOC scroll spy (functional; runs without GSAP) ---------------- */
    const toc = q<HTMLElement>(".toc")[0];
    if (toc) {
      const links = [
        ...toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
      ];
      const secs = links
        .map((a) => document.querySelector(a.getAttribute("href") ?? ""))
        .filter((s): s is HTMLElement => !!s);
      const bar = toc.querySelector<HTMLElement>(".bar");
      const spy = () => {
        let k = 0;
        secs.forEach((s, i) => {
          if (s.getBoundingClientRect().top < window.innerHeight * 0.35) k = i;
        });
        links.forEach((a, i) => a.classList.toggle("on", i === k));
        const a = links[k];
        if (bar && a && window.innerWidth > 1023) {
          bar.style.height = `${a.offsetTop + a.offsetHeight}px`;
        }
      };
      window.addEventListener("scroll", spy, { passive: true });
      window.addEventListener("resize", spy);
      spy();
      cleanups.push(() => {
        window.removeEventListener("scroll", spy);
        window.removeEventListener("resize", spy);
      });
    }

    /* ---- GSAP reveals --------------------------------------------------- */
    loadGsap().then((loaded) => {
      if (!alive || !loaded) return;
      const { gsap } = loaded;
      const has = (s: string) => q(s).length > 0;
      ctx = gsap.context(() => {
        // Hero: masked lines rise, then crumbs/lede/actions stagger in.
        if (has(".ih1 .ln > span"))
          gsap.from(".ih1 .ln > span", {
            yPercent: 110,
            rotate: 3,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.1,
            delay: 0.1,
          });
        if (has("[data-hero]"))
          gsap.from("[data-hero]", {
            y: 28,
            opacity: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.08,
            delay: 0.35,
          });

        // Hero photo: wipe up, image settles from a slight zoom.
        if (has(".sfig"))
          gsap.from(".sfig", {
            clipPath: "inset(100% 0 0 0 round 28px)",
            duration: 1.4,
            ease: "expo.inOut",
            delay: 0.2,
          });
        if (has(".sfig img, .sfig svg"))
          gsap.from(".sfig img, .sfig svg", {
            scale: 1.25,
            duration: 1.8,
            ease: "expo.out",
            delay: 0.2,
          });

        // Generic reveals.
        q<HTMLElement>("[data-stagger]").forEach((g) => {
          if (!g.children.length) return;
          gsap.from(g.children, {
            y: 70,
            opacity: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: g, start: "top 88%" },
          });
        });
        q<HTMLElement>("[data-rv]").forEach((el) =>
          gsap.from(el, {
            y: 60,
            opacity: 0,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 90%" },
          }),
        );

        // Article cover photo drifts with scroll.
        q<HTMLElement>(".art-cover img").forEach((im) =>
          gsap.fromTo(
            im,
            { yPercent: -10 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: im.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          ),
        );

        // Depth diagram: layers slide in, the probe draws to its target,
        // tip and ring pop, the active layers tint in, the ring pulses.
        const sv = q<SVGSVGElement>(".lsvg")[0];
        if (sv) {
          const probe = sv.querySelector<SVGPathElement>(".probe");
          if (probe) {
            const L = probe.getTotalLength();
            probe.style.strokeDasharray = String(L);
            const tl = gsap.timeline({
              scrollTrigger: { trigger: sv, start: "top 80%" },
            });
            tl.from(sv.querySelectorAll(".ly"), {
              x: 40,
              opacity: 0,
              duration: 0.8,
              ease: "expo.out",
              stagger: 0.08,
            })
              .fromTo(
                probe,
                { strokeDashoffset: L },
                { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" },
                "-=.3",
              )
              .from(
                sv.querySelectorAll(".tip,.ring"),
                {
                  scale: 0,
                  transformOrigin: "50% 50%",
                  duration: 0.6,
                  ease: "back.out(3)",
                },
                "-=.2",
              )
              .from(
                sv.querySelectorAll(".ly.on rect"),
                { fill: "#EEE6F5", duration: 0.6 },
                "-=.4",
              );
            const ring = sv.querySelector(".ring");
            if (ring)
              gsap.to(ring, {
                scale: 1.6,
                opacity: 0,
                transformOrigin: "50% 50%",
                duration: 1.6,
                repeat: -1,
                ease: "power1.out",
                delay: 2.4,
              });
          }
        }

        // Course track: items stagger, the rail draws with scroll.
        q<HTMLElement>(".ctrack").forEach((track) => {
          const items = track.querySelectorAll("li");
          if (!items.length) return;
          gsap.from(items, {
            y: 40,
            opacity: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.1,
            scrollTrigger: { trigger: track, start: "top 85%" },
          });
          const cl = track.querySelector(".cl");
          if (cl) {
            const vertical = window.matchMedia("(max-width: 860px)").matches;
            gsap.fromTo(
              cl,
              vertical ? { scaleY: 0 } : { scaleX: 0 },
              {
                ...(vertical ? { scaleY: 1 } : { scaleX: 1 }),
                ease: "none",
                scrollTrigger: {
                  trigger: track,
                  start: "top 85%",
                  end: "bottom 55%",
                  scrub: true,
                },
              },
            );
          }
        });

        // Session steps slide in from the right; fit/aftercare cards rise.
        q<HTMLElement>(".steps").forEach((ol) => {
          const items = ol.querySelectorAll("li");
          if (!items.length) return;
          gsap.from(items, {
            x: 60,
            opacity: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: { trigger: ol, start: "top 85%" },
          });
        });
        q<HTMLElement>(".split2").forEach((s) => {
          if (!s.children.length) return;
          gsap.from(s.children, {
            y: 50,
            opacity: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.1,
            scrollTrigger: { trigger: s, start: "top 85%" },
          });
        });

        // Closing CTA.
        if (has(".vpass"))
          gsap.from(".vp-main > *, .vp-stub", {
          y: 40,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".vpass", start: "top 80%" },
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
    <div ref={scope} className="inner-fx">
      {children}
    </div>
  );
}
