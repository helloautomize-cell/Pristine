"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { finePointer, loadGsap } from "@/components/motion/gsap-client";

/**
 * Doctor page motion for the sections kept from v1: the word light-up
 * intro, bento counter and spotlight, the credential line and the clinic
 * mosaic. The hero, story, habits and promise are driven by DocV2Fx. Under
 * reduced motion every animated element stays still (CSS carries the
 * fallbacks).
 */
export function DoctorFx({ children }: { children: ReactNode }) {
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

    /* ---- Bento spotlight (fine pointers only) -------------------------- */
    if (finePointer()) {
      const move = (el: HTMLElement) => (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--x", `${e.clientX - r.left}px`);
        el.style.setProperty("--y", `${e.clientY - r.top}px`);
      };
      q<HTMLElement>(".db").forEach((el) => {
        const fn = move(el);
        el.addEventListener("pointermove", fn);
        cleanups.push(() => el.removeEventListener("pointermove", fn));
      });
    }

    /* ---- GSAP ----------------------------------------------------------- */
    loadGsap().then((loaded) => {
      if (!alive || !loaded) return;
      const { gsap, ScrollTrigger } = loaded;
      ctx = gsap.context(() => {
        // Intro: words light up one by one as the line scrolls through.
        const words = q<HTMLElement>(".dintro-t .w");
        const intro = q<HTMLElement>(".dintro-t")[0];
        if (words.length && intro) {
          ScrollTrigger.create({
            trigger: intro,
            start: "top 78%",
            end: "bottom 42%",
            scrub: true,
            onToggle: (s) => intro.classList.toggle("armed", s.isActive),
            onUpdate: (s) => {
              const n = Math.floor(s.progress * words.length);
              words.forEach((w, i) => w.classList.toggle("on", i <= n));
            },
          });
        }

        // Facts bento: tiles stagger, the counter counts up, the face draws.
        const bento = q<HTMLElement>(".dbento")[0];
        if (bento) {
          gsap.from(bento.querySelectorAll(".db"), {
            y: 60,
            opacity: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.06,
            scrollTrigger: { trigger: bento, start: "top 85%" },
          });
        }
        q<HTMLElement>(".cnt").forEach((el) => {
          const n = Number(el.dataset.n ?? 0);
          const o = { v: 0 };
          gsap.to(o, {
            v: n,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = String(Math.round(o.v));
            },
            scrollTrigger: { trigger: el, start: "top 88%" },
          });
        });
        const face = q<SVGSVGElement>(".db-face svg")[0];
        if (face) {
          const paths = [...face.querySelectorAll("path")];
          const lens = paths.map((p) => p.getTotalLength());
          paths.forEach((p, i) => {
            p.style.strokeDasharray = `${lens[i]}`;
            p.style.strokeDashoffset = `${lens[i]}`;
          });
          paths.forEach((p) => {
            gsap.to(p, {
              strokeDashoffset: 0,
              duration: 1.4,
              ease: "power2.out",
              scrollTrigger: { trigger: face, start: "top 85%" },
            });
          });
        }

        // Credential timeline: the line draws, items rise.
        const tl = q<HTMLElement>(".tl")[0];
        if (tl) {
          const ln = tl.querySelector(".ln");
          if (ln) {
            gsap.to(ln, {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: tl,
                start: "top 85%",
                end: "bottom 60%",
                scrub: true,
              },
            });
          }
          gsap.from(tl.querySelectorAll(":scope > div"), {
            y: 50,
            opacity: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.12,
            scrollTrigger: { trigger: tl, start: "top 82%" },
          });
        }

        // Clinic mosaic: figures wipe up, photos drift.
        const mosaic = q<HTMLElement>(".mosaic")[0];
        if (mosaic) {
          gsap.from(mosaic.querySelectorAll("figure"), {
            clipPath: "inset(0 0 100% 0 round 24px)",
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.1,
            scrollTrigger: { trigger: mosaic, start: "top 82%" },
          });
          mosaic.querySelectorAll("img").forEach((img) => {
            gsap.fromTo(
              img,
              { yPercent: -9 },
              {
                yPercent: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: img,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
        }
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
