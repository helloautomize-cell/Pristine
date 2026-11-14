"use client";

import Link from "next/link";
import Script from "next/script";
import { useActionState, useEffect, useRef } from "react";
import { bookAppointment } from "@/app/contact/actions";
import {
  CONSENT_TEXT,
  GUARDIAN_CONSENT_TEXT,
  TIME_SLOTS,
  UNSURE,
  type BookingValues,
} from "@/lib/booking";
import { Icon } from "@/components/icons/Icon";
import { analytics } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-config";
import { waLink } from "@/lib/whatsapp";

const ORDER: [keyof BookingValues, string][] = [
  ["name", "bf-name"],
  ["phone", "bf-phone"],
  ["age", "bf-age"],
  ["ageUnit", "bf-ageUnit"],
  ["concern", "bf-concern"],
  ["date", "bf-date"],
  ["time", "bf-time"],
  ["city", "bf-city"],
  ["guardianName", "bf-guardianName"],
  ["guardianConsent", "bf-guardianConsent"],
  ["consent", "bf-consent"],
];

const LABELS: Record<string, string> = {
  name: "Full name",
  phone: "Mobile",
  age: "Age",
  ageUnit: "Age unit",
  concern: "Concern",
  date: "Preferred date",
  time: "Preferred time",
  city: "City",
  guardianName: "Guardian name",
  guardianConsent: "Guardian consent",
  consent: "Consent",
};

/**
 * Booking form bound to a Server Action via useActionState, so it validates
 * and submits even with JavaScript disabled. The honeypot and the `ft`
 * timestamp (stamped on mount) protect against bots; Turnstile mounts only
 * when a site key is configured.
 */
export function BookingForm({
  concerns,
  turnstileSiteKey,
}: {
  concerns: { group: string; items: string[] }[];
  turnstileSiteKey?: string;
}) {
  const [state, formAction, pending] = useActionState(bookAppointment, {
    status: "idle",
  });
  const sumRef = useRef<HTMLDivElement>(null);
  const ftRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  const values = state.status === "idle" ? null : state.values;
  const errors = state.status === "error" ? state.errors : {};

  useEffect(() => {
    if (ftRef.current && !ftRef.current.value) {
      ftRef.current.value = String(Date.now());
    }
    const d = dateRef.current;
    if (d) {
      const fmt = (t: number) =>
        new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(t));
      const now = Date.now();
      d.min = fmt(now);
      d.max = fmt(now + 60 * 864e5);
    }
  }, []);

  useEffect(() => {
    if (state.status !== "idle") {
      sumRef.current?.focus();
    }
  }, [state]);

  return (
    <form className="form" id="bookForm" action={formAction} noValidate>
      <h2>
        Request a <span className="serif">consultation</span>
      </h2>
      <p>
        We will call or WhatsApp you during clinic hours to confirm a time.
      </p>

      {state.status !== "idle" && (
        <div
          className={`f-sum${state.status === "failed" ? " f-fail" : ""}`}
          role="alert"
          tabIndex={-1}
          ref={sumRef}
        >
          {state.status === "error" ? (
            <>
              <b>Please fix the following:</b>
              <ul>
                {Object.entries(state.errors).map(([k, msg]) => (
                  <li key={k}>
                    <a href={`#${ORDER.find(([f]) => f === k)?.[1] ?? "bf-name"}`}>
                      {LABELS[k] ?? k}: {msg}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <b>We could not send your request just now.</b>
              <span>
                Please call or WhatsApp the clinic and we will book you in.
              </span>
              <span className="callrow">
                <a
                  className="btn btn-light"
                  href={`tel:${siteConfig.phone.e164}`}
                  onClick={analytics.callClick}
                >
                  <Icon name="ph" size={18} /> Call {siteConfig.phone.display}
                </a>
                <a
                  className="btn btn-light"
                  href={waLink("Booking request")}
                  target="_blank"
                  rel="noopener"
                  onClick={analytics.whatsappClick}
                >
                  <Icon name="wa" size={18} /> WhatsApp
                </a>
              </span>
            </>
          )}
        </div>
      )}

      <div className="two">
        <div className="field">
          <label htmlFor="bf-name">Full name</label>
          <input
            id="bf-name"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            placeholder="Full name"
            defaultValue={values?.name}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "bf-name-err" : undefined}
          />
          {errors.name && (
            <span className="f-err" id="bf-name-err">
              {errors.name}
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor="bf-phone">Mobile</label>
          <input
            id="bf-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="10-digit mobile"
            defaultValue={values?.phone}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "bf-phone-err" : undefined}
          />
          {errors.phone && (
            <span className="f-err" id="bf-phone-err">
              {errors.phone}
            </span>
          )}
        </div>
      </div>

      <div className="two">
        <div className="field">
          <label htmlFor="bf-age">Age</label>
          <input
            id="bf-age"
            name="age"
            type="number"
            inputMode="numeric"
            min={0}
            required
            placeholder="Age"
            defaultValue={values?.age}
            aria-invalid={!!errors.age}
            aria-describedby={errors.age ? "bf-age-err" : undefined}
          />
          {errors.age && (
            <span className="f-err" id="bf-age-err">
              {errors.age}
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor="bf-ageUnit">Age in</label>
          <select
            id="bf-ageUnit"
            name="ageUnit"
            key={values?.ageUnit ?? "years"}
            defaultValue={values?.ageUnit ?? "years"}
          >
            <option value="years">Years</option>
            <option value="months">Months</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="bf-concern">What would you like help with?</label>
        <select
          id="bf-concern"
          name="concern"
          required
          key={values?.concern ?? ""}
          defaultValue={values?.concern ?? ""}
          aria-invalid={!!errors.concern}
          aria-describedby={errors.concern ? "bf-concern-err" : undefined}
        >
          <option value="" disabled>
            Choose one
          </option>
          <option value={UNSURE}>{UNSURE}</option>
          {concerns.map((g) => (
            <optgroup key={g.group} label={g.group}>
              {g.items.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {errors.concern && (
          <span className="f-err" id="bf-concern-err">
            {errors.concern}
          </span>
        )}
      </div>

      <div className="two">
        <div className="field">
          <label htmlFor="bf-date">Preferred date (optional)</label>
          <input
            id="bf-date"
            name="date"
            type="date"
            ref={dateRef}
            defaultValue={values?.date}
            aria-invalid={!!errors.date}
            aria-describedby={errors.date ? "bf-date-err" : undefined}
          />
          {errors.date && (
            <span className="f-err" id="bf-date-err">
              {errors.date}
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor="bf-city">City (optional)</label>
          <input
            id="bf-city"
            name="city"
            autoComplete="address-level2"
            maxLength={60}
            placeholder="For example, Jaipur"
            defaultValue={values?.city}
            aria-invalid={!!errors.city}
            aria-describedby={errors.city ? "bf-city-err" : undefined}
          />
          {errors.city && (
            <span className="f-err" id="bf-city-err">
              {errors.city}
            </span>
          )}
        </div>
      </div>

      <fieldset className="field" style={{ border: 0, padding: 0 }}>
        <legend>Preferred time (optional)</legend>
        <div className="days" id="bf-time">
          {TIME_SLOTS.map((s) => (
            <label key={s.value}>
              <input
                type="radio"
                name="time"
                value={s.value}
                defaultChecked={values?.time === s.value}
              />
              <span>
                {s.label}, {s.hint}
              </span>
            </label>
          ))}
        </div>
        {errors.time && <span className="f-err">{errors.time}</span>}
      </fieldset>

      <label className="consent" htmlFor="bf-under18">
        <input
          type="checkbox"
          id="bf-under18"
          name="under18"
          defaultChecked={values?.under18}
        />
        <span>The patient is under 18.</span>
      </label>

      <fieldset className="guard">
        <legend>If the patient is under 18</legend>
        <div className="field" style={{ marginBottom: 14 }}>
          <label htmlFor="bf-guardianName">Parent or guardian name</label>
          <input
            id="bf-guardianName"
            name="guardianName"
            autoComplete="off"
            placeholder="Parent or guardian full name"
            defaultValue={values?.guardianName}
            aria-invalid={!!errors.guardianName}
            aria-describedby={
              errors.guardianName ? "bf-guardianName-err" : undefined
            }
          />
          {errors.guardianName && (
            <span className="f-err" id="bf-guardianName-err">
              {errors.guardianName}
            </span>
          )}
        </div>
        <label className="consent" htmlFor="bf-guardianConsent">
          <input
            type="checkbox"
            id="bf-guardianConsent"
            name="guardianConsent"
            defaultChecked={values?.guardianConsent}
            aria-invalid={!!errors.guardianConsent}
          />
          <span>{GUARDIAN_CONSENT_TEXT}</span>
        </label>
        {errors.guardianConsent && (
          <span className="f-err">{errors.guardianConsent}</span>
        )}
      </fieldset>

      <label className="consent" htmlFor="bf-consent">
        <input
          type="checkbox"
          id="bf-consent"
          name="consent"
          required
          defaultChecked={values?.consent}
          aria-invalid={!!errors.consent}
        />
        <span>
          {CONSENT_TEXT.replace("the Privacy Policy", "")}
          <Link href="/privacy-policy/">the Privacy Policy</Link>.
        </span>
      </label>
      {errors.consent && <span className="f-err">{errors.consent}</span>}

      {/* Honeypot: invisible to people, bots fill it. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="bf-website">Website</label>
        <input
          id="bf-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <input type="hidden" name="ft" ref={ftRef} defaultValue="" />

      {turnstileSiteKey ? (
        <>
          <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js"
            strategy="afterInteractive"
          />
          <div className="tsl">
            <div className="cf-turnstile" data-sitekey={turnstileSiteKey} />
          </div>
        </>
      ) : null}

      <button className="btn btn-lav" type="submit" disabled={pending}>
        {pending ? "Sending" : "Request booking"}
        <span className="ar">
          <Icon name="ar" size={18} />
        </span>
      </button>
      <p className="small">
        Please do not include detailed medical information here. Dr. Divya
        will ask about your health at the consultation.
      </p>
      <p className="small">
        Prefer to talk? Call {siteConfig.phone.display} between 11 am and 5 pm.
      </p>
    </form>
  );
}
