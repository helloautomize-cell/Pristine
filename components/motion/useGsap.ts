"use client";

import { useEffect, useRef } from "react";
import { loadGsap, type Gsap, type ScrollTrigger } from "./gsap-client";

/**
 * Runs `fn` inside a gsap.context scoped to `scope` after hydration.
 * Reverts every animation and ScrollTrigger on unmount or route change.
 * Does nothing under prefers-reduced-motion.
 */
export function useGsap<T extends HTMLElement>(
  fn: (ctx: { gsap: Gsap; ScrollTrigger: ScrollTrigger; scope: T }) => void,
  deps: unknown[] = [],
) {
  const scope = useRef<T>(null);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let alive = true;
    loadGsap().then((loaded) => {
      if (!loaded || !alive || !scope.current) return;
      const { gsap, ScrollTrigger } = loaded;
      ctx = gsap.context(() => fn({ gsap, ScrollTrigger, scope: scope.current! }), scope);
    });
    return () => {
      alive = false;
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scope;
}
