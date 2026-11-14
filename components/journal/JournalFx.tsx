"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Journal category chips: plain progressive enhancement. All posts render
 * server-side; clicking a chip toggles .hide on non-matching cards and updates
 * aria-pressed. Everything stays visible without JS.
 */
export function JournalFx({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const btns = [
      ...root.querySelectorAll<HTMLButtonElement>(".filters button"),
    ];
    const cards = [...root.querySelectorAll<HTMLElement>(".jgrid .post")];
    const onClick = (e: Event) => {
      const b = e.currentTarget as HTMLButtonElement;
      const f = b.dataset.f ?? "all";
      btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      cards.forEach((c) =>
        c.classList.toggle("hide", f !== "all" && c.dataset.g !== f),
      );
    };
    btns.forEach((b) => b.addEventListener("click", onClick));
    return () => btns.forEach((b) => b.removeEventListener("click", onClick));
  }, []);

  return <div ref={scope} className="journal-fx">{children}</div>;
}
