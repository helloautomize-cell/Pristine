"use client";

import Link from "next/link";
import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { bookAppointment } from "@/app/contact/actions";
import {
  CONSENT_TEXT,
  GUARDIAN_CONSENT_TEXT,
  TIME_SLOTS,
  UNSURE,
  openWeekdays,
  readValues,
  validateBooking,
  type BookingErrors,
} from "@/lib/booking";
import { Icon } from "@/components/icons/Icon";
import { analytics } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-config";
import { bookingWhatsappUrl, waLink } from "@/lib/whatsapp";

const ORDER: [string, string][] = [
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

const OPEN_DAYS = openWeekdays(siteConfig.hours.days);

type UiState =
  | { status: "idle" }
  | { status: "error"; errors: BookingErrors }
  | { status: "sent"; url: string };

/**
 * Booking form. With JavaScript it validates in the browser and opens
 * WhatsApp with the request written out, ready to send. Without JavaScript
 * it posts to the Server Action, which applies the same validation and
 * redirects to the same wa.me link. The honeypot and the `ft` timestamp
 * (stamped on mount) protect against bots.
 */
export function BookingForm({
  concerns,
}: {
  concerns: { group: string; items: string[] }[];
}) {
  const [state, formAction, pending] = useActionState(bookAppointment, {
    status: "idle",
  });
  const [ui, setUi] = useState<UiState>({ status: "idle" });
  const sumRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<HTMLElement>(null);
  const ftRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  const isConcernValid = useMemo(() => {
    const names = new Set([UNSURE, ...concerns.flatMap((g) => g.items)]);
    return (v: string) => names.has(v);
  }, [concerns]);

  const values = state.status === "idle" ? null : state.values;
  const errors: BookingErrors =
    ui.status === "error"
      ? ui.errors
      : state.status === "error"
        ? state.errors
        : {};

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
    if (ui.status === "sent") {
      sentRef.current?.focus();
    } else if (ui.status === "error" || state.status !== "idle") {
      sumRef.current?.focus();
    }
  }, [ui, state]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const honeypot = fd.get("website");
    if (typeof honeypot === "string" && honeypot.trim() !== "") return;
    const v = readValues(fd);
    const { errors: errs, valid } = validateBooking(v, {
      isConcernValid,
      openDays: OPEN_DAYS,
      doctorName: siteConfig.doctor.name,
    });
    if (!valid) {
      setUi({ status: "error", errors: errs });
      return;
    }
    const url = bookingWhatsappUrl(v, valid);
    setUi({ status: "sent", url });
    analytics.bookingWhatsappClick();
    analytics.generateLead("booking_whatsapp");
    if (window.matchMedia("(pointer: coarse)").matches) {
      window.location.href = url;
      return;
    }
    const w = window.open(url, "_blank");
    if (w === null) {
      window.location.href = url;
    } else {
      w.opener = null;
    }
  }

  return (
    <form
      className="form"
      id="bookForm"
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
    >
      <h2>
        Request a <span className="serif">consultation</span>
      </h2>
      <p>
        We will call or WhatsApp you during clinic hours to confirm a time.
      </p>

      {(ui.status === "error" || state.status !== "idle") && (
        <div
          className={`f-sum${state.status === "failed" ? " f-fail" : ""}`}
          role="alert"
          tabIndex={-1}
          ref={sumRef}
        >
          {ui.status === "error" || state.status === "error" ? (
            <>
              <b>Please fix the following:</b>
              <ul>
                {Object.entries(errors).map(([k, msg]) => (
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

      {ui.status === "sent" ? (
        <div className="f-sent" role="status" aria-live="polite">
          <b tabIndex={-1} ref={sentRef}>
            Your message is ready in WhatsApp
          </b>
          <span>
            Press Send in WhatsApp to request your appointment.{" "}
            {siteConfig.doctor.name}&rsquo;s team will confirm your time by
            WhatsApp or phone.
          </span>
          <span className="callrow">
            <a
              className="btn btn-lav"
              href={ui.url}
              target="_blank"
              rel="noopener"
              onClick={analytics.bookingWhatsappClick}
            >
              Open WhatsApp again
              <span className="ar">
                <Icon name="wa" size={18} />
              </span>
            </a>
            <button
              type="button"
              className="btn btn-line"
              onClick={() => setUi({ status: "idle" })}
            >
              Edit details
            </button>
          </span>
          <a
            className="telalt"
            href={`tel:${siteConfig.phone.e164}`}
            onClick={analytics.callClick}
          >
            No WhatsApp? Call {siteConfig.phone.display}
          </a>
        </div>
      ) : (
        <button className="btn btn-lav" type="submit" disabled={pending}>
          Send on WhatsApp
          <span className="ar">
            <Icon name="wa" size={18} />
          </span>
        </button>
      )}
      <p className="small">
        WhatsApp opens with your details written for you. Press Send in
        WhatsApp to finish.
      </p>
      <p className="small">
        Please do not include detailed medical information here. Dr. Divya
        will ask about your health at the consultation.
      </p>
      <p className="small">
        Prefer to talk? Call {siteConfig.phone.display} between 11 am and 2 pm
        or 4 pm and 8 pm, Monday to Saturday.
      </p>
    </form>
  );
}
