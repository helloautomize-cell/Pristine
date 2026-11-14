"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { finePointer, loadGsap } from "@/components/motion/gsap-client";

/**
 * Doctor page motion, ported from the reference about page: the waterfall
 * hero ticker that speeds up with scroll velocity, the word light-up intro,
 * bento counter and spotlight, the sticky story image wipe, the stacking
 * habit cards, the credential line, the promise list and the clinic mosaic.
 * The story image swap uses an IntersectionObserver so it also works when
 * GSAP fails to load; under reduced motion every animated element stays
 * still (CSS carries the fallbacks).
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

    /* ---- Story chapter swap (functional; no GSAP needed) --------------- */
    const dsms = q<HTMLElement>(".dsm");
    const chapters = q<HTMLElement>(".dch");
    const counter = q<HTMLElement>("#dsN")[0];
    if (dsms.length && chapters.length) {
      const io = new IntersectionObserver(
        (ents) => {
          ents.forEach((e) => {
            if (!e.isIntersecting) return;
            const i = Number((e.target as HTMLElement).dataset.i ?? 0);
            dsms.forEach((m, mi) => {
              m.classList.toggle("on", mi === i);
              m.classList.toggle("was", mi < i);
            });
            if (counter) counter.textContent = String(i + 1).padStart(2, "0");
          });
        },
        { rootMargin: "-45% 0px -45% 0px" },
      );
      chapters.forEach((c) => io.observe(c));
      cleanups.push(() => io.disconnect());
    }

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
        // Waterfall: three tracks drift on their own, scroll velocity boosts.
        const tracks = q<HTMLElement>(".wf-track");
        if (tracks.length) {
          const speeds = [26, -34, 22];
          const ys = tracks.map((t, i) =>
            speeds[i] < 0 ? -t.scrollHeight / 2 : 0,
          );
          let vel = 0;
          ScrollTrigger.create({
            onUpdate: (self) => {
              vel = self.getVelocity();
            },
          });
          gsap.ticker.add((_t: number, dt: number) => {
            const dtS = dt / 1000;
            vel *= Math.pow(0.05, dtS);
            tracks.forEach((tr, i) => {
              const h = tr.scrollHeight / 2;
              if (!h) return;
              const dir = speeds[i] < 0 ? -1 : 1;
              ys[i] -= (speeds[i] + vel * 0.1 * dir) * dtS;
              if (ys[i] <= -h) ys[i] += h;
              if (ys[i] > 0) ys[i] -= h;
              tr.style.transform = `translate3d(0, ${ys[i]}px, 0)`;
            });
          });
        }

        // Hero: masked lines rise, then text blocks stagger in.
        gsap.from(".dh-h .ln > span", {
          yPercent: 110,
          rotate: 2,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.09,
          delay: 0.1,
        });
        // [data-hero] is animated by InnerFx, which wraps this page.
        gsap.from(".wf-col", {
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.12,
          delay: 0.2,
        });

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

        // Stacking habit cards: earlier cards shrink under the next.
        const scards = q<HTMLElement>(".scard");
        scards.forEach((card, i) => {
          if (i === scards.length - 1) return;
          gsap.to(card, {
            scale: 0.94,
            opacity: 0.55,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top 140px",
              end: "bottom top",
              scrub: true,
            },
          });
        });
        q<SVGSVGElement>(".scard svg").forEach((sv) => {
          const ps = [
            ...sv.querySelectorAll<SVGGeometryElement>("path,circle"),
          ];
          const lens = ps.map((p) => p.getTotalLength());
          ps.forEach((p, i) => {
            p.style.strokeDasharray = `${lens[i]}`;
            p.style.strokeDashoffset = `${lens[i]}`;
          });
          ps.forEach((p) => {
            gsap.to(p, {
              strokeDashoffset: 0,
              duration: 1.2,
              ease: "power2.out",
              scrollTrigger: { trigger: sv, start: "top 80%" },
            });
          });
        });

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

        // Promise list slides in; the cutout drifts with scroll.
        const dqList = q<HTMLElement>(".dq-list")[0];
        if (dqList) {
          gsap.from(dqList.querySelectorAll("li"), {
            x: 70,
            opacity: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: dqList, start: "top 80%" },
          });
        }
        const dqPh = q<HTMLElement>(".dq-ph img")[0];
        if (dqPh) {
          gsap.fromTo(
            dqPh,
            { yPercent: -7 },
            {
              yPercent: 7,
              ease: "none",
              scrollTrigger: {
                trigger: ".dq-ph",
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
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
