/** Booking form contract shared by the Server Action and the form component.
 *  This module is dependency-free so the client bundle can import it. */

export const CONSENT_TEXT =
  "I agree that Pristine Poliklinic may use these details to contact me about my appointment, as described in the Privacy Policy.";
export const GUARDIAN_CONSENT_TEXT =
  "I am the parent or guardian and I consent to this booking request.";
export const UNSURE = "Not sure, I would like advice";

export const TIME_SLOTS = [
  { value: "morning", label: "Morning", hint: "11 am to 1 pm" },
  { value: "afternoon", label: "Afternoon", hint: "1 pm to 3 pm" },
  { value: "late", label: "Late afternoon", hint: "3 pm to 5 pm" },
] as const;

export type BookingState =
  | { status: "idle" }
  | { status: "error"; errors: BookingErrors; values: BookingValues }
  | { status: "failed"; values: BookingValues };

export type BookingErrors = Partial<Record<string, string>>;

/** Values echoed back into the form after a failed or invalid submission. */
export interface BookingValues {
  name: string;
  phone: string;
  age: string;
  ageUnit: string;
  concern: string;
  date: string;
  time: string;
  city: string;
  under18: boolean;
  guardianName: string;
  guardianConsent: boolean;
  consent: boolean;
}

/**
 * Normalises an Indian mobile number to `+91` plus 10 digits starting 6 to 9.
 * Accepts spaces and punctuation, a `+91` or `0` prefix. Returns null when the
 * number cannot be a valid mobile.
 */
export function normaliseMobile(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("91") && d.length === 12) d = d.slice(2);
  else if (d.startsWith("0")) d = d.replace(/^0+/, "");
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null;
}

/** Today's date in Asia/Kolkata as YYYY-MM-DD. */
export function istToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function istNow(): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
