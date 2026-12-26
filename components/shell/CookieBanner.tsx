"use client";

import { useState } from "react";
import { setConsent, useConsent, openSettings } from "@/lib/consent";

export function CookieBanner() {
  const { consent, view } = useConsent();
  const [analyticsOn, setAnalyticsOn] = useState(consent?.analytics ?? false);

  if (view === "hidden") return null;

  return (
    <div className="cookie" role="region" aria-label="Cookie consent">
      <p className="cookie-h">Cookies</p>
      <p>
        We use essential cookies to keep this site working. With your permission we
        also use analytics cookies to see how the site is used. If you decline, Google Analytics still receives anonymous, cookie-free signals that a page was visited, with no ID linked to you. You can
        change this later from Cookie settings in the footer.
      </p>
      {view === "settings" && (
        <div className="cookie-opts">
          <div className="cookie-opt">
            <span>Essential</span>
            <span className="cookie-always">Always on</span>
          </div>
          <label className="cookie-opt">
            <span>Analytics</span>
            <input
              type="checkbox"
              role="switch"
              checked={analyticsOn}
              onChange={(e) => setAnalyticsOn(e.target.checked)}
            />
          </label>
        </div>
      )}
      <div className="cookie-row">
        <button type="button" className="cbtn cbtn-plum" onClick={() => setConsent(true)}>
          Accept
        </button>
        <button type="button" className="cbtn cbtn-ghost" onClick={() => setConsent(false)}>
          Decline
        </button>
        {view === "banner" ? (
          <button type="button" className="cbtn cbtn-text" onClick={openSettings}>
            Settings
          </button>
        ) : (
          <button
            type="button"
            className="cbtn cbtn-text"
            onClick={() => setConsent(analyticsOn)}
          >
            Save preferences
          </button>
        )}
      </div>
    </div>
  );
}
