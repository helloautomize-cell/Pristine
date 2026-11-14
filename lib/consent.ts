import { useSyncExternalStore } from "react";

/**
 * First-party cookie consent. Snapshot is a module-level object that is only
 * replaced (never mutated) so useSyncExternalStore sees a stable reference.
 */

export interface ConsentState {
  analytics: boolean;
}

export type ConsentView = "hidden" | "banner" | "settings";

export interface ConsentSnapshot {
  /** null until the visitor has made a choice */
  consent: ConsentState | null;
  view: ConsentView;
}

const COOKIE = "pp_consent";
const DAYS = 180;

let snap: ConsentSnapshot = { consent: null, view: "hidden" };
let booted = false;
const subs = new Set<() => void>();

const SERVER_SNAPSHOT: ConsentSnapshot = { consent: null, view: "hidden" };

function emit() {
  subs.forEach((fn) => fn());
}

function readCookie(): ConsentState | null {
  const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return null;
  try {
    const v = JSON.parse(decodeURIComponent(m[1]));
    return { analytics: v.a === 1 };
  } catch {
    return null;
  }
}

function boot() {
  if (booted || typeof document === "undefined") return;
  booted = true;
  const c = readCookie();
  snap = c ? { consent: c, view: "hidden" } : { consent: null, view: "banner" };
}

export function subscribeConsent(fn: () => void) {
  boot();
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}

export function getConsentSnapshot(): ConsentSnapshot {
  boot();
  return snap;
}

export function getConsentServerSnapshot(): ConsentSnapshot {
  return SERVER_SNAPSHOT;
}

export function useConsent() {
  return useSyncExternalStore(subscribeConsent, getConsentSnapshot, getConsentServerSnapshot);
}

export function setConsent(analytics: boolean) {
  const exp = new Date(Date.now() + DAYS * 864e5).toUTCString();
  document.cookie = `${COOKIE}=${encodeURIComponent(
    JSON.stringify({ a: analytics ? 1 : 0 }),
  )};expires=${exp};path=/;SameSite=Lax`;
  snap = { consent: { analytics }, view: "hidden" };
  emit();
}

export function openSettings() {
  snap = { ...snap, view: "settings" };
  emit();
}

/** Reopens the banner from the footer "Cookie settings" link. */
export function reopenConsent() {
  snap = { ...snap, view: "settings" };
  emit();
}

export function hasAnalytics(): boolean {
  return snap.consent?.analytics === true;
}
