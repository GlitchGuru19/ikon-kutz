/**
 * Purpose: Small helpers for the booking confirmation screen.
 * Why: After booking, the customer should be able to message the barber on WhatsApp,
 * copy their reference and add the appointment to their phone's calendar in a tap.
 * Everything here works in plain browser code (no libraries), including in the
 * WhatsApp and TikTok in-app browsers.
 */

import type { BookingConfirmation } from "@/lib/bookings";

/** Zambia (Africa/Lusaka) is UTC+2 all year with no daylight saving. */
const LUSAKA_UTC_OFFSET_HOURS = 2;

/**
 * Purpose: Builds a pre-filled WhatsApp message for the barber.
 * Inputs: The saved booking, the customer's name and the barber's WhatsApp number.
 * Output: A wa.me link, or null if no WhatsApp number is available.
 */
export function buildWhatsAppBookingLink(
  phone: string | null,
  booking: BookingConfirmation,
  customerName: string,
): string | null {
  const digits = phone?.replace(/\D/g, "");
  if (!digits) return null;

  const message = [
    `Hi IkonKutz, I just booked an appointment.`,
    ``,
    `Reference: ${booking.reference}`,
    `Service: ${booking.serviceName}`,
    `Date: ${booking.date}`,
    `Time: ${booking.time} to ${booking.endTime}`,
    `Name: ${customerName}`,
  ].join("\n");

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Purpose: Copies text to the clipboard with a fallback.
 * Why: In-app browsers often block navigator.clipboard, so we fall back to
 * the older selection-based method.
 * Output: true if the text was copied, false if the person must copy it by hand.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the fallback below.
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/** Formats a date and time (Lusaka local) as an iCalendar UTC timestamp. */
function toIcsUtc(date: string, time: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const utc = new Date(
    Date.UTC(year, month - 1, day, hours - LUSAKA_UTC_OFFSET_HOURS, minutes),
  );
  return utc.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** Escapes characters that have special meaning in .ics text fields. */
function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,");
}

/**
 * Purpose: Builds the text of a calendar (.ics) file for the booking.
 * Why: Lets the customer add the appointment to Google or Apple Calendar.
 */
export function buildIcs(
  booking: BookingConfirmation,
  location: string,
): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IkonKutz//Booking//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${booking.reference}@ikonkutz`,
    `DTSTAMP:${toIcsUtc(booking.date, booking.time)}`,
    `DTSTART:${toIcsUtc(booking.date, booking.time)}`,
    `DTEND:${toIcsUtc(booking.date, booking.endTime)}`,
    `SUMMARY:${escapeIcs(`${booking.serviceName} at IkonKutz`)}`,
    `LOCATION:${escapeIcs(location)}`,
    `DESCRIPTION:${escapeIcs(`Booking reference ${booking.reference}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

/**
 * Purpose: Downloads the .ics file in the browser.
 * Note: Some in-app browsers cannot download files; the page tells the customer
 * to use WhatsApp or a screenshot instead if nothing happens.
 */
export function downloadIcs(booking: BookingConfirmation, location: string): void {
  const blob = new Blob([buildIcs(booking, location)], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ikonkutz-${booking.reference}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
