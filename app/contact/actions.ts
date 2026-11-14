"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";
import {
  readValues,
  validateBooking,
  type BookingValid,
  type BookingValues,
} from "@/lib/booking-server";
import {
  CONSENT_TEXT,
  GUARDIAN_CONSENT_TEXT,
  istNow,
  type BookingState,
} from "@/lib/booking";

const MIN_FILL_MS = 3_000;

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function emailHtml(
  v: BookingValues,
  b: BookingValid,
  mobile: string,
  consentAt: string,
): string {
  const wa = `https://wa.me/${mobile.slice(1)}`;
  const age = `${b.age} ${b.ageUnit}`;
  const row = (k: string, val: string) =>
    `<tr><td style="padding:8px 14px;border:1px solid #E3DBEF;color:#5B4A72;font-weight:600;white-space:nowrap">${k}</td>` +
    `<td style="padding:8px 14px;border:1px solid #E3DBEF">${val}</td></tr>`;
  const rows = [
    row("Name", esc(v.name)),
    row(
      "Mobile",
      `<a href="tel:${mobile}">${mobile}</a> · <a href="${wa}">WhatsApp</a>`,
    ),
    row("Age", `${esc(age)}${b.minor ? " (under 18)" : ""}`),
    row("Concern", esc(v.concern)),
    row("Preferred date", esc(v.date || "Flexible")),
    row("Preferred time", esc(b.timeLabel || "Flexible")),
    row("City", esc(v.city || "Not given")),
    ...(b.minor
      ? [
          row("Guardian", esc(v.guardianName)),
          row("Guardian consent", esc(GUARDIAN_CONSENT_TEXT)),
        ]
      : []),
    row("Source page", "/contact/"),
    row("Submitted (IST)", esc(consentAt)),
    row("Consent given", `${esc(CONSENT_TEXT)} at ${esc(consentAt)}`),
  ];
  return `<div style="font-family:Arial,sans-serif;font-size:15px;color:#221533;max-width:640px">
<h2 style="font-size:20px">Booking request: ${esc(v.name)}, ${esc(v.concern)}</h2>
<table style="border-collapse:collapse;width:100%">${rows.join("")}</table>
<p style="color:#5B4A72;font-size:13px;margin-top:18px">Sent from the booking form on pristinepoliklinic.com.</p>
</div>`;
}

async function verifyTurnstile(token: string): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) return true;
  if (!token) return false;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
      cache: "no-store",
    });
    const j = (await r.json()) as { success?: boolean };
    return j.success === true;
  } catch {
    return false;
  }
}

async function sendBookingEmail(
  v: BookingValues,
  b: BookingValid,
  mobile: string,
  consentAt: string,
): Promise<void> {
  if (process.env.BOOKING_TEST_FAIL === "1") {
    throw new Error("BOOKING_TEST_FAIL is set");
  }
  if (!env.RESEND_API_KEY || !env.BOOKING_TO_EMAIL) {
    // Delivery not configured yet: log the request server-side so the flow
    // can be tested end to end, and treat it as sent.
    console.info(
      `[booking] dry run (no RESEND_API_KEY or BOOKING_TO_EMAIL): ${v.name}, ${v.concern}, ${mobile}, ${consentAt}`,
    );
    return;
  }
  const from = env.BOOKING_FROM_EMAIL ?? "Pristine Poliklinic <onboarding@resend.dev>";
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [env.BOOKING_TO_EMAIL],
      subject: `Booking request: ${v.name}, ${v.concern}`,
      html: emailHtml(v, b, mobile, consentAt),
    }),
    cache: "no-store",
  });
  if (!r.ok) {
    throw new Error(`Resend failed: ${r.status} ${await r.text()}`);
  }
}

export async function bookAppointment(
  _prev: BookingState,
  fd: FormData,
): Promise<BookingState> {
  const values = readValues(fd);

  // Honeypot: bots fill the visually hidden "website" field.
  const honeypot = fd.get("website");
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return { status: "failed", values };
  }

  // Minimum fill time: the client stamps `ft` with Date.now() on load. When
  // the stamp is present it must be at least 3 seconds old and not from the
  // future. When absent (JavaScript off) the honeypot still applies.
  const ft = Number(fd.get("ft"));
  if (Number.isFinite(ft) && ft > 0) {
    const elapsed = Date.now() - ft;
    if (elapsed < MIN_FILL_MS || elapsed < -60_000) {
      return { status: "failed", values };
    }
  }

  const turnstileOk = await verifyTurnstile(
    typeof fd.get("cf-turnstile-response") === "string"
      ? (fd.get("cf-turnstile-response") as string)
      : "",
  );
  if (!turnstileOk) {
    return { status: "failed", values };
  }

  const { errors, valid } = validateBooking(values);
  if (!valid) {
    return { status: "error", errors, values };
  }

  const consentAt = istNow();
  try {
    await sendBookingEmail(values, valid, valid.mobile, consentAt);
  } catch (e) {
    console.error("[booking] email failed:", e);
    return { status: "failed", values };
  }

  const jar = await cookies();
  const firstName = values.name.split(/\s+/)[0] ?? "";
  if (firstName) {
    jar.set("ty_name", firstName, { maxAge: 600, httpOnly: true, sameSite: "lax", path: "/" });
  }
  jar.set("ty_time", new Date().toISOString(), {
    maxAge: 600,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  redirect("/thank-you/?type=appointment");
}
