"use client";

import dynamic from "next/dynamic";

// Consent chrome and the floating WhatsApp button are interaction-only UI.
// Keeping them out of the server render and the eager hydrate lets the page
// reach interactive first; both appear a tick after load, unchanged visually.
const CookieBanner = dynamic(
  () =>
    import("@/components/shell/CookieBanner").then((m) => m.CookieBanner),
);
const FloatingWhatsApp = dynamic(
  () =>
    import("@/components/shell/FloatingWhatsApp").then(
      (m) => m.FloatingWhatsApp,
    ),
);

export function DeferredChrome() {
  return (
    <>
      <CookieBanner />
      <FloatingWhatsApp />
    </>
  );
}
