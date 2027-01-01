import { formatBookingDate } from "@/data/demoData";

/**
 * Purpose: Builds the short labels shown on one date button.
 * Why: Dates now come from the database as "YYYY-MM-DD"; the buttons need a weekday, day number and month.
 * Inputs/Props: A "YYYY-MM-DD" date string.
 * Output/Returns: Weekday, day number, month and a full label for screen readers.
 */
export function getDateLabels(isoDate: string) {
  // Noon avoids daylight-saving and timezone edge cases when parsing a bare date.
  const date = new Date(`${isoDate}T12:00:00`);

  return {
    weekday: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
    dayNumber: String(date.getDate()),
    month: new Intl.DateTimeFormat("en", { month: "short" }).format(date),
    full: formatBookingDate(isoDate),
  };
}

/**
 * Purpose: Adds minutes to an "HH:MM" time.
 * Why: Lets the summary show when an appointment would finish.
 * Inputs/Props: A start time such as "09:30" and a duration in minutes.
 * Output/Returns: The end time, such as "10:30".
 */
export function addMinutes(time: string, minutes: number): string {
  const [hours, mins] = time.split(":").map(Number);
  const total = hours * 60 + mins + minutes;

  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
