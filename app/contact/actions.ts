"use server";

import { redirect } from "next/navigation";
import {
  openWeekdays,
  readValues,
  validateBooking,
  type BookingState,
} from "@/lib/booking";
import { isValidConcern } from "@/lib/booking-server";
import { siteConfig } from "@/lib/site-config";
import { bookingWhatsappUrl } from "@/lib/whatsapp";

const MIN_FILL_MS = 3_000;
const OPEN_DAYS = openWeekdays(siteConfig.hours.days);

/**
 * No-JavaScript path for the booking form: validates with the same shared
 * rules as the browser, then sends the visitor to WhatsApp with the same
 * prefilled message. The website does not store or email the request.
 */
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

  const { errors, valid } = validateBooking(values, {
    isConcernValid: isValidConcern,
    openDays: OPEN_DAYS,
    doctorName: siteConfig.doctor.name,
  });
  if (!valid) {
    return { status: "error", errors, values };
  }

  redirect(bookingWhatsappUrl(values, valid));
}
