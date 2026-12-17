/**
 * Purpose: Defines the local sample content used by the customer-facing booking website.
 * Why: The first iteration is a visual prototype, so the interface needs predictable data without calling a backend.
 * Inputs/Props: No runtime inputs; the exported values are edited directly when the barber's real details are confirmed.
 * Output/Returns: Sample barber details, services, social URLs, date options, time slots, and fake booked-time data.
 */

/**
 * Purpose: Describes one service that a customer can select before booking.
 * Why: A shared type keeps the service menu and booking summary consistent.
 * Inputs/Props: The service identifier, name, duration, Kwacha price, and short description.
 * Output/Returns: A TypeScript shape for one service object.
 */
export interface BarberService {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  description: string;
}

/**
 * Purpose: Describes one calendar day in the seven-day booking window.
 * Why: The date picker needs both a machine-readable date and short labels for small phone screens.
 * Inputs/Props: An ISO-style local date, readable day and month labels, and the day's offset from today.
 * Output/Returns: A TypeScript shape used by the booking date selector.
 */
export interface BookingDateOption {
  isoDate: string;
  dayLabel: string;
  dateNumber: string;
  monthLabel: string;
  fullLabel: string;
  dayOffset: number;
}

/**
 * Purpose: Holds the sample business details shown in the landing page and footer.
 * Why: One object makes it easy to replace the illustrative values with verified barber details later.
 * Inputs/Props: No runtime input; update these values when the barber confirms their profile.
 * Output/Returns: A constant object containing visible barber profile placeholders.
 */
export const BARBER_PROFILE = {
  name: "IkonKutz",
  rating: "4.9 / 5",
  ratingNote: "sample rating",
  location: "Location to be confirmed",
  hours: "08:00–17:30 · sample hours",
  experience: "5+",
  cutsCompleted: "2,000+",
} as const;

/**
 * Purpose: Stores the sample service menu displayed on the website.
 * Why: The UI can be completed and tested before the barber's final menu is connected to a database.
 * Inputs/Props: No runtime input; replace each example price and description with the barber's confirmed offer.
 * Output/Returns: An array of selectable service objects. These values are illustrative, not real business prices.
 */
export const BARBER_SERVICES: BarberService[] = [
  {
    id: "classic-haircut",
    name: "Classic Haircut",
    durationMinutes: 45,
    price: 120,
    description: "A clean, well-shaped cut finished to suit your style.",
  },
  {
    id: "skin-fade",
    name: "Skin Fade",
    durationMinutes: 60,
    price: 150,
    description: "A precise fade with a sharp, balanced finish.",
  },
  {
    id: "beard-trim",
    name: "Beard Trim",
    durationMinutes: 30,
    price: 80,
    description: "A tidy shape-up and a clean outline.",
  },
  {
    id: "haircut-and-beard",
    name: "Haircut & Beard",
    durationMinutes: 60,
    price: 200,
    description: "A fresh haircut paired with a detailed beard tidy.",
  },
];

/**
 * Purpose: Stores the barber's external contact links while the real profiles are still unknown.
 * Why: The footer can show the expected contact methods without inventing phone numbers or social handles.
 * Inputs/Props: No runtime input; add a real WhatsApp URL and Instagram profile URL before launch.
 * Output/Returns: An object whose empty strings tell the footer to show non-clickable setup placeholders.
 */
export const BARBER_SOCIAL_LINKS = {
  whatsapp: "",
  instagram: "",
} as const;

/**
 * Purpose: Stores example booked times for each day in the seven-day date picker.
 * Why: The UI needs visible disabled slots so the booked state can be designed and tested without a server.
 * Inputs/Props: Each key is a day offset from today; each value is an array of times marked as already booked.
 * Output/Returns: Local-only sample availability. A real availability endpoint or database query replaces this later.
 */
const DEMO_BOOKED_TIMES_BY_DAY: Record<number, string[]> = {
  0: ["09:30", "11:45", "14:00"],
  1: ["08:45", "13:15", "16:15"],
  2: ["10:15", "14:45"],
  3: ["09:30", "12:30", "15:30"],
  4: ["08:00", "11:00", "17:00"],
  5: ["10:15", "13:15", "16:15"],
  6: ["08:45", "11:45", "14:45"],
};

/**
 * Purpose: Converts a local Date object into the YYYY-MM-DD format used by the booking flow.
 * Why: Building the key from local date parts avoids a timezone conversion that could move a date to the previous day.
 * Inputs/Props: One JavaScript Date object.
 * Output/Returns: A local calendar date string in YYYY-MM-DD format.
 */
export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Purpose: Builds the seven selectable dates beginning with today.
 * Why: Customers should be able to book soon without scrolling through a distant calendar.
 * Inputs/Props: An optional starting Date; tests can pass a fixed date and the live app defaults to today.
 * Output/Returns: Seven date options with short phone-friendly labels and full accessible labels.
 */
export function getNextSevenDates(startingDate: Date = new Date()): BookingDateOption[] {
  // Noon avoids daylight-saving edge cases that can occur when dates are advanced around midnight.
  const firstDate = new Date(startingDate);
  firstDate.setHours(12, 0, 0, 0);

  // Maps seven calendar offsets into selectable date objects; each button can then show a compact weekday and number.
  return Array.from({ length: 7 }, (_, dayOffset) => {
    const date = new Date(firstDate);
    date.setDate(firstDate.getDate() + dayOffset);

    const weekday = new Intl.DateTimeFormat("en", { weekday: "short" }).format(date);
    const month = new Intl.DateTimeFormat("en", { month: "short" }).format(date);
    const fullLabel = new Intl.DateTimeFormat("en", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);

    return {
      isoDate: toLocalDateKey(date),
      dayLabel: weekday,
      dateNumber: String(date.getDate()),
      monthLabel: month,
      fullLabel,
      dayOffset,
    };
  });
}

/**
 * Purpose: Creates every visible appointment time in the requested daily window.
 * Why: The customer must see a consistent 45-minute schedule and the explicit 17:30 closing-time option.
 * Inputs/Props: No runtime input; the opening and closing times are part of this demo's booking rules.
 * Output/Returns: An array from 08:00 to 17:00 in 45-minute increments, followed by the final 17:30 closing-time slot.
 */
export function buildTimeSlots(): string[] {
  const times: string[] = [];

  // 08:00 plus 45-minute increments lands on 17:00; 17:30 is added explicitly because it is the requested end time but not on that cadence.
  for (let totalMinutes = 8 * 60; totalMinutes <= 17 * 60; totalMinutes += 45) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    times.push(`${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`);
  }

  // Keeps the requested 17:30 endpoint visible without pretending the final half-hour is another 45-minute interval.
  times.push("17:30");

  return times;
}

/**
 * Purpose: Provides the complete list of selectable appointment times for one day.
 * Why: Both the homepage demo and booking flow should use the same time grid rules.
 * Inputs/Props: No runtime input.
 * Output/Returns: The shared array of time labels from 08:00 through 17:30.
 */
export const BOOKING_TIME_SLOTS = buildTimeSlots();

/**
 * Purpose: Looks up the fake booked times for a selected day in the next-seven-days window.
 * Why: The booking interface needs stable examples of unavailable slots while the backend is disconnected.
 * Inputs/Props: The selected date's offset from today, where zero means today.
 * Output/Returns: An array of booked time strings; an empty array is returned for an unknown day offset.
 */
export function getDemoBookedTimes(dayOffset: number): string[] {
  return DEMO_BOOKED_TIMES_BY_DAY[dayOffset] ?? [];
}

/**
 * Purpose: Formats a YYYY-MM-DD key as a readable customer-facing date.
 * Why: The booking summary and confirmation should use a date format people can understand at a glance.
 * Inputs/Props: A local calendar date string in YYYY-MM-DD format.
 * Output/Returns: A date such as "Thursday, 17 December 2026".
 */
export function formatBookingDate(dateKey: string): string {
  // Noon is used so parsing the date string does not shift the displayed day in timezones west of UTC.
  const date = new Date(`${dateKey}T12:00:00`);

  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * Purpose: Formats a numeric service price as a simple Kwacha amount.
 * Why: The menu uses the short K prefix requested for this prototype rather than a currency symbol that may vary by browser locale.
 * Inputs/Props: The sample price as a number.
 * Output/Returns: A readable price such as "K120".
 */
export function formatKwacha(price: number): string {
  return `K${new Intl.NumberFormat("en-ZM", { maximumFractionDigits: 0 }).format(price)}`;
}
