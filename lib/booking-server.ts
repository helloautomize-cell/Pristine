import { getTreatments } from "@/lib/content";
import {
  TIME_SLOTS,
  UNSURE,
  addDays,
  istToday,
  normaliseMobile,
  type BookingErrors,
  type BookingValues,
} from "@/lib/booking";

/** Server-side booking validation. Pulls in content, so server only. */

export type { BookingValues, BookingErrors };

/** Concern select: the unsure option first, then the 17 treatments by group. */
export function concernGroups(): { group: string; items: string[] }[] {
  const order = ["skin-care", "injectables", "laser", "hair-restoration"];
  const names = new Map<string, { name: string; items: string[] }>();
  for (const t of getTreatments()) {
    const g = names.get(t.data.group) ?? { name: t.data.groupName, items: [] };
    g.name = t.data.groupName;
    g.items.push(t.data.name);
    names.set(t.data.group, g);
  }
  return order
    .filter((k) => names.has(k))
    .map((k) => ({ group: names.get(k)!.name, items: names.get(k)!.items }));
}

export function isValidConcern(value: string): boolean {
  if (value === UNSURE) return true;
  return getTreatments().some((t) => t.data.name === value);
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
  timeLabel: string;
}

/**
 * Validates the form values. Returns the echoed values and a map of errors;
 * `valid` holds the normalised fields when `errors` is empty.
 */
export function validateBooking(values: BookingValues): {
  errors: BookingErrors;
  valid: BookingValid | null;
} {
  const errors: BookingErrors = {};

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

  if (!isValidConcern(values.concern)) {
    errors.concern = "Please choose what you would like help with.";
  }

  if (values.date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
      errors.date = "Please choose a valid date.";
    } else {
      const today = istToday();
      if (values.date < today || values.date > addDays(today, 60)) {
        errors.date = "Please choose a date within the next 60 days.";
      }
    }
  }

  const slot = TIME_SLOTS.find((s) => s.value === values.time);
  if (values.time && !slot) {
    errors.time = "Please choose a time.";
  }
  const timeLabel = slot ? `${slot.label} (${slot.hint})` : "";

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
      ? { mobile, age: ageNum, ageUnit, ageYears, minor, timeLabel }
      : null;

  return { errors, valid };
}
