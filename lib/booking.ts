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

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
}

function flag(fd: FormData, key: string): boolean {
  const v = fd.get(key);
  return v === "on" || v === "true" || v === "1";
}

export function readValues(fd: FormData): BookingValues {
  return {
    name: str(fd, "name"),
    phone: str(fd, "phone"),
    age: str(fd, "age"),
    ageUnit: str(fd, "ageUnit") === "months" ? "months" : "years",
    concern: str(fd, "concern"),
    date: str(fd, "date"),
    time: str(fd, "time"),
    city: str(fd, "city"),
    under18: flag(fd, "under18"),
    guardianName: str(fd, "guardianName"),
    guardianConsent: flag(fd, "guardianConsent"),
    consent: flag(fd, "consent"),
  };
}

export interface BookingValid {
  mobile: string;
  age: number;
  ageUnit: "years" | "months";
  ageYears: number;
  minor: boolean;
}

export interface BookingRules {
  /** Returns true when the concern is one of the select's real options.
   *  Default: any non-empty value. */
  isConcernValid?: (value: string) => boolean;
  /** Weekdays (0 = Sunday) the clinic consults; omit when always open. */
  openDays?: ReadonlySet<number>;
  /** Doctor's name as the site writes it, used in the closed-day message. */
  doctorName?: string;
}

const DAY_CODES: Record<string, number> = {
  su: 0,
  sun: 0,
  sunday: 0,
  mo: 1,
  mon: 1,
  monday: 1,
  tu: 2,
  tue: 2,
  tues: 2,
  tuesday: 2,
  we: 3,
  wed: 3,
  wednesday: 3,
  th: 4,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fr: 5,
  fri: 5,
  friday: 5,
  sa: 6,
  sat: 6,
  saturday: 6,
};

/**
 * Parses an hours spec such as "Mo-Su", "Mo-Fr" or "Mo,We,Fr" into the set of
 * weekday numbers (0 = Sunday) the clinic is open. Wraps ranges like "Sa-Mo".
 */
export function openWeekdays(spec: string): Set<number> {
  const days = new Set<number>();
  for (const part of spec.split(/[,;\s]+/).filter(Boolean)) {
    const [a, b] = part.split("-");
    const start = DAY_CODES[a.toLowerCase()];
    if (start === undefined) continue;
    const end = b === undefined || b === "" ? start : DAY_CODES[b.toLowerCase()];
    if (end === undefined) continue;
    for (let d = start; ; d = (d + 1) % 7) {
      days.add(d);
      if (d === end) break;
    }
  }
  return days;
}

/**
 * Validates the form values. Shared by the browser submit handler and the
 * Server Action so both enforce identical rules and messages. `valid` holds
 * the normalised fields when `errors` is empty.
 */
export function validateBooking(
  values: BookingValues,
  rules: BookingRules = {},
): {
  errors: BookingErrors;
  valid: BookingValid | null;
} {
  const errors: BookingErrors = {};
  const concernOk = rules.isConcernValid ?? ((v: string) => v !== "");

  if (values.name.length < 2 || values.name.length > 80) {
    errors.name = "Please enter your full name.";
  }

  const mobile = normaliseMobile(values.phone);
  if (!mobile) {
    errors.phone = "Please enter a valid 10-digit mobile number.";
  }

  const ageNum = Number(values.age);
  const ageUnit: "years" | "months" =
    values.ageUnit === "months" ? "months" : "years";
  if (values.age === "" || !Number.isFinite(ageNum) || ageNum < 0) {
    errors.age = "Please enter the age.";
  } else if (ageUnit === "years" && ageNum > 120) {
    errors.age = "Please check the age.";
  } else if (ageUnit === "months" && ageNum > 1440) {
    errors.age = "Please check the age.";
  }
  const ageYears = ageUnit === "months" ? ageNum / 12 : ageNum;
  const minor = values.under18 || ageYears < 18;

  if (!concernOk(values.concern)) {
    errors.concern = "Please choose what you would like help with.";
  }

  if (values.date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
      errors.date = "Please choose a valid date.";
    } else {
      const today = istToday();
      if (values.date < today || values.date > addDays(today, 60)) {
        errors.date = "Please choose a date within the next 60 days.";
      } else if (rules.openDays) {
        const d = new Date(`${values.date}T00:00:00Z`);
        if (!rules.openDays.has(d.getUTCDay())) {
          const day = d.toLocaleDateString("en-GB", {
            weekday: "long",
            timeZone: "UTC",
          });
          errors.date = `${rules.doctorName ?? "The doctor"} does not consult on ${day}s. Please choose another day.`;
        }
      }
    }
  }

  const slot = TIME_SLOTS.find((s) => s.value === values.time);
  if (values.time && !slot) {
    errors.time = "Please choose a time.";
  }

  if (values.city.length > 60) {
    errors.city = "Please shorten the city.";
  }

  if (minor) {
    if (values.guardianName.length < 2) {
      errors.guardianName =
        "Please add the parent or guardian's name for a patient under 18.";
    }
    if (!values.guardianConsent) {
      errors.guardianConsent =
        "The parent or guardian must consent to the booking request.";
    }
  }

  if (!values.consent) {
    errors.consent = "Please tick the consent box so we can contact you.";
  }

  const valid =
    Object.keys(errors).length === 0 && mobile
      ? { mobile, age: ageNum, ageUnit, ageYears, minor }
      : null;

  return { errors, valid };
}
