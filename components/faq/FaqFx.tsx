"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap } from "@/components/motion/gsap-client";

/**
 * FAQ page behaviour, ported from the reference script: the search box and
 * the category chips only hide `.qa` items; every answer stays in the HTML.
 * A matching term is wrapped in <mark> inside the question, and an answer
 * that matches while its question does not is opened.
 */
export function FaqFx({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const q = <T extends Element>(s: string): T[] => [
      ...(root.querySelectorAll<T>(s) ?? []),
    ];

    const cats = q<HTMLButtonElement>(".cats button");
    const groups = q<HTMLElement>(".qgroup");
    const input = q<HTMLInputElement>("#q")[0];
    const nores = q<HTMLElement>("#nores")[0];
    if (!input || !cats.length || !groups.length || !nores) return;

    /* Original question/answer text per item. */
    const orig = new Map<
      HTMLElement,
      { tn: ChildNode | null; qt: string; at: string }
    >();
    q<HTMLElement>(".qa").forEach((a) => {
      const sum = a.querySelector("summary");
      const tn =
        sum &&
        ([...sum.childNodes].find(
          (n) =>
            !(n instanceof HTMLElement && n.classList.contains("pm")),
        ) as ChildNode | undefined);
      orig.set(a, {
        tn: tn ?? null,
        qt: a.querySelector("summary")?.textContent?.trim() ?? "",
        at: a.querySelector(".ans")?.textContent?.trim() ?? "",
      });
    });

    let cat = "all";

    const run = () => {
      const t = input.value.trim().toLowerCase();
      let n = 0;
      groups.forEach((g) => {
        let gv = 0;
        g.querySelectorAll<HTMLElement>(".qa").forEach((a) => {
          const o = orig.get(a);
          if (!o) return;
          const txt = `${o.qt} ${o.at}`.toLowerCase();
          const ok = (cat === "all" || g.id === cat) && (!t || txt.includes(t));
          a.classList.toggle("hide", !ok);
          if (ok) {
            gv++;
            n++;
          }
          const sum = a.querySelector("summary");
          const hl = sum?.querySelector(".qa-hl");
          if (hl) sum?.removeChild(hl);
          if (o.tn && "data" in o.tn) {
            (o.tn as CharacterData).data = o.qt;
          }
          if (t && ok && sum) {
            const esc = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const safe = o.qt
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;");
            const sp = document.createElement("span");
            sp.className = "qa-hl";
            sp.innerHTML = safe.replace(
              new RegExp(`(${esc})`, "ig"),
              "<mark>$1</mark>",
            );
            if (o.tn && "data" in o.tn) {
              (o.tn as CharacterData).data = "";
            }
            sum.insertBefore(sp, sum.querySelector(".pm"));
          }
          if (
            t &&
            ok &&
            a instanceof HTMLDetailsElement &&
            !a.open &&
            !o.qt.toLowerCase().includes(t)
          ) {
            a.open = true;
          }
        });
        g.classList.toggle("hide", !gv);
      });
      nores.classList.toggle("on", !n);
    };

    const onCat = (b: HTMLButtonElement) => () => {
      cat = b.dataset.c ?? "all";
      cats.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      run();
      loadGsap().then((loaded) => {
        if (!loaded) return;
        loaded.gsap.from(
          ".qgroup:not(.hide) .qa:not(.hide) summary",
          { x: 40, opacity: 0, duration: 0.6, ease: "expo.out", stagger: 0.04 },
        );
      });
    };
    const catFns = cats.map((c) => {
      const fn = onCat(c);
      c.addEventListener("click", fn);
      return { c, fn };
    });
    input.addEventListener("input", run);

    let ctx: { revert: () => void } | undefined;
    let alive = true;
    loadGsap().then((loaded) => {
      if (!alive || !loaded) return;
      ctx = loaded.gsap.context(() => {
        loaded.gsap.from(".ih1 .ln > span", {
          yPercent: 110,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.09,
          delay: 0.1,
        });
        loaded.gsap.from("[data-hero]", {
          y: 28,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.08,
          delay: 0.35,
        });
        loaded.gsap.from(".qa", {
          x: 60,
          opacity: 0,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.04,
          delay: 0.4,
        });
      }, root);
    });

    return () => {
      alive = false;
      input.removeEventListener("input", run);
      catFns.forEach(({ c, fn }) => c.removeEventListener("click", fn));
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={scope} className="inner-fx">
      {children}
    </div>
  );
}
