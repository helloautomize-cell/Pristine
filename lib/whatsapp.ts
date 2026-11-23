import { siteConfig } from "@/lib/site-config";
import {
  TIME_SLOTS,
  type BookingValid,
  type BookingValues,
} from "@/lib/booking";

export function waLink(pageTitle: string): string {
  const text = `Hello, I would like to book a consultation. (From: ${pageTitle})`;
  return `https://wa.me/${siteConfig.phone.whatsapp}?text=${encodeURIComponent(text)}`;
}

const MAX_FIELD = 200;
const MAX_MESSAGE = 1500;

/** Keeps one field on one line and strips WhatsApp formatting characters. */
function cleanText(s: string): string {
  return s
    .replace(/[\r\n]+/g, " ")
    .replace(/[*_~`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_FIELD);
}

function line(label: string, value: string): string {
  return `*${label}${label.endsWith("?") ? "" : ":"}* ${value}`;
}

function bookingDate(iso: string): string {
  if (!iso) return "Flexible";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * wa.me link whose `text` is the booking request written out for the patient:
 * one line per form field, in form order, the visible label in WhatsApp bold.
 * The consent boxes become the closing agreement line. Called by the client
 * submit handler and by the Server Action for the no-JavaScript path.
 */
export function bookingWhatsappUrl(
  v: BookingValues,
  b: BookingValid,
): string {
  const slot = TIME_SLOTS.find((s) => s.value === v.time);
  const lines = [
    `Hello ${siteConfig.doctor.name}, I would like to request an appointment.`,
    "",
    line("Full name", cleanText(v.name)),
    line("Mobile", b.mobile),
    line("Age", `${b.age} ${b.ageUnit}${b.minor ? " (under 18)" : ""}`),
    line("What would you like help with?", cleanText(v.concern)),
    line("Preferred date", bookingDate(v.date)),
    line("Preferred time", slot ? `${slot.label}, ${slot.hint}` : "Flexible"),
  ];
  if (v.city) lines.push(line("City", cleanText(v.city)));
  if (b.minor) {
    lines.push(
      line("Parent or guardian name", cleanText(v.guardianName)),
      line("Guardian consent", "Yes"),
    );
  }
  lines.push(
    "",
    "I agree to be contacted about this appointment.",
    `Sent from ${new URL(siteConfig.url).host}`,
  );
  const text = lines.join("\n").slice(0, MAX_MESSAGE);
  return `https://wa.me/${siteConfig.phone.whatsapp}?text=${encodeURIComponent(text)}`;
}
