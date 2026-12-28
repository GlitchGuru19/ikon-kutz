/**
 * Purpose: Builds a customer list from bookings (no extra data needed).
 * Why: The barber wants to know who his regulars are, who has not been in for a while, and
 * who keeps missing appointments. Customers are matched by phone number, so
 * "0971112222" and "+260 97 111 2222" are the same person.
 */

import { dateKey, daysBetween, formatKey, phoneKey, whatsappLink } from "@/lib/money";

export interface BookingRow {
  customer_name: string;
  customer_phone: string;
  starts_at: string;
  status: string;
}

export interface Customer {
  key: string;
  name: string; // from their most recent booking
  phone: string;
  visits: number; // completed
  upcoming: number; // confirmed or pending, from today on
  noShows: number;
  lastVisit: string | null; // "YYYY-MM-DD"
  daysSince: number | null;
  lastActivity: string; // latest booking time, used for sorting
}

export type Segment = "all" | "regulars" | "lapsed";

/** Days without a visit before someone counts as "not seen for a while". */
export const LAPSED_DAYS = 30;
/** Completed visits before someone counts as a regular. */
export const REGULAR_VISITS = 3;

export function buildCustomers(bookings: BookingRow[], todayKey: string): Customer[] {
  const byPhone = new Map<string, BookingRow[]>();
  for (const booking of bookings) {
    const key = phoneKey(booking.customer_phone);
    if (!key) continue;
    byPhone.set(key, [...(byPhone.get(key) ?? []), booking]);
  }

  const customers: Customer[] = [];
  for (const [key, list] of byPhone) {
    const sorted = [...list].sort((a, b) => b.starts_at.localeCompare(a.starts_at)); // newest first
    const visits = sorted.filter((b) => b.status === "completed");
    const lastVisit = visits.length ? dateKey(visits[0].starts_at) : null;
    const live = sorted.filter((b) => b.status === "confirmed" || b.status === "pending");
    customers.push({
      key,
      name: sorted[0].customer_name,
      phone: sorted[0].customer_phone,
      visits: visits.length,
      upcoming: live.filter((b) => dateKey(b.starts_at) >= todayKey).length,
      noShows: sorted.filter((b) => b.status === "no_show").length,
      lastVisit,
      daysSince: lastVisit ? daysBetween(lastVisit, todayKey) : null,
      lastActivity: sorted[0].starts_at,
    });
  }
  return customers.sort((a, b) => b.lastActivity.localeCompare(a.lastActivity));
}

export function inSegment(customer: Customer, segment: Segment): boolean {
  if (segment === "regulars") return customer.visits >= REGULAR_VISITS;
  if (segment === "lapsed") {
    return customer.daysSince !== null && customer.daysSince >= LAPSED_DAYS && customer.upcoming === 0;
  }
  return true;
}

export function winBackMessage(customer: Customer, bookUrl: string): string {
  const first = customer.name.trim().split(/\s+/)[0];
  return `Hi ${first}, it's IkonKutz. It's been a while since your last cut. Ready for a fresh one? Book here: ${bookUrl}`;
}

export function winBackLink(customer: Customer, bookUrl: string): string {
  return whatsappLink(customer.phone, winBackMessage(customer, bookUrl));
}

export function lastVisitLabel(customer: Customer): string {
  if (!customer.lastVisit || customer.daysSince === null) return "No completed visits yet";
  const ago = customer.daysSince === 0 ? "today" : customer.daysSince === 1 ? "yesterday" : `${customer.daysSince} days ago`;
  return `Last visit ${formatKey(customer.lastVisit)} (${ago})`;
}
