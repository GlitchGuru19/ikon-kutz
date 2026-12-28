/**
 * Purpose: The rules for sales, expenses, profit and monthly members, as plain functions.
 * Why: Keeping the maths in one place (no database, no screens) means it can be tested on
 * its own, and the Money, Members and Bookings screens always agree with each other.
 * All dates are "YYYY-MM-DD" keys in the barber's timezone (Africa/Lusaka).
 */

export const TIME_ZONE = "Africa/Lusaka";

export type PayMethod = "cash" | "mobile_money" | "card" | "other";

export const METHOD_LABEL: Record<PayMethod, string> = {
  cash: "Cash",
  mobile_money: "Mobile money",
  card: "Card",
  other: "Other",
};

export const EXPENSE_CATEGORIES = ["products", "supplies", "transport", "equipment", "other"] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const CATEGORY_LABEL: Record<ExpenseCategory, string> = {
  products: "Products",
  supplies: "Supplies",
  transport: "Transport",
  equipment: "Equipment",
  other: "Other",
};

/** Days before the due date when a member counts as "due soon" (and may renew). */
export const RENEW_WINDOW_DAYS = 7;

// ---------- dates ----------

/** "YYYY-MM-DD" for a moment, in Lusaka. */
export function dateKey(when: Date | string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(
    typeof when === "string" ? new Date(when) : when,
  );
}

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function daysBetween(fromKey: string, toKey: string): number {
  const a = Date.parse(`${fromKey}T00:00:00Z`);
  const b = Date.parse(`${toKey}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

/** Monday of the week containing the date. */
export function weekStart(key: string): string {
  const day = new Date(`${key}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return addDays(key, -((day + 6) % 7));
}

export function previousMonthPrefix(key: string): string {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 2, 1));
  return d.toISOString().slice(0, 7);
}

export function formatKey(key: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${key}T12:00:00Z`),
  );
}

// ---------- money display ----------

export function kwacha(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const text = Number.isInteger(rounded)
    ? rounded.toLocaleString("en-ZM")
    : rounded.toLocaleString("en-ZM", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `K${text}`;
}

// ---------- phones ----------

/** The last 9 digits, so "+260 97 111 2222", "0971112222" and "260971112222" match each other. */
export function phoneKey(phone: string): string {
  return phone.replace(/\D/g, "").slice(-9);
}

/**
 * What to search for when someone types part of a phone number. Drops a leading 0 or 260 so that
 * "0971 11" finds a number stored as "+260971112222" (and the other way round).
 */
export function searchDigits(input: string): string {
  return input.replace(/\D/g, "").replace(/^(260|0)/, "");
}

/** Same cleaning the booking form uses: digits only, keeping a leading "+". */
export function cleanPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  return (input.trim().startsWith("+") ? "+" : "") + digits;
}

/** Digits for a wa.me link. Local numbers starting with 0 get Zambia's 260. */
export function whatsappDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return `260${digits.slice(1)}`;
  return digits;
}

// ---------- sales and expenses ----------

export interface SaleLike {
  sold_at: string;
  amount: number | string;
  kind: "service" | "membership" | "other";
}
export interface ExpenseLike {
  spent_on: string;
  amount: number | string;
}

export interface Totals {
  income: number;
  cuts: number; // service + other sales
  memberships: number;
  expenses: number;
  profit: number;
}

export type Period = "today" | "week" | "month" | "last_month";

export function inPeriod(key: string, period: Period, todayKey: string): boolean {
  switch (period) {
    case "today":
      return key === todayKey;
    case "week":
      return key >= weekStart(todayKey) && key <= todayKey;
    case "month":
      return key.startsWith(todayKey.slice(0, 7));
    case "last_month":
      return key.startsWith(previousMonthPrefix(todayKey));
  }
}

export function totalsFor(sales: SaleLike[], expenses: ExpenseLike[], period: Period, todayKey: string): Totals {
  let cuts = 0;
  let memberships = 0;
  for (const s of sales) {
    if (!inPeriod(dateKey(s.sold_at), period, todayKey)) continue;
    if (s.kind === "membership") memberships += Number(s.amount);
    else cuts += Number(s.amount);
  }
  let spent = 0;
  for (const e of expenses) {
    if (inPeriod(e.spent_on, period, todayKey)) spent += Number(e.amount);
  }
  const income = cuts + memberships;
  return { income, cuts, memberships, expenses: spent, profit: income - spent };
}

// ---------- members ----------

export interface MemberLike {
  id: string;
  name: string;
  phone: string;
  cuts_per_month: number;
  monthly_price: number | string;
  period_start: string | null;
  paid_until: string | null;
  is_active: boolean;
}

export interface BookingLike {
  id?: string;
  customer_phone: string;
  starts_at: string;
  status: string;
}

export type Standing = "unpaid" | "active" | "due_soon" | "overdue";

/** Bookings that use up a cut. Cancelled and no-show ones do not. */
const usesCut = (b: BookingLike) => b.status !== "cancelled" && b.status !== "no_show";

export function standingOf(m: MemberLike, todayKey: string): { standing: Standing; daysLeft: number | null } {
  if (!m.paid_until) return { standing: "unpaid", daysLeft: null };
  const daysLeft = daysBetween(todayKey, m.paid_until); // negative = days overdue
  if (daysLeft <= 0) return { standing: "overdue", daysLeft };
  if (daysLeft <= RENEW_WINDOW_DAYS) return { standing: "due_soon", daysLeft };
  return { standing: "active", daysLeft };
}

/** Bookings by this member that fall inside their current paid period, oldest first. */
export function periodBookings(m: MemberLike, bookings: BookingLike[]): BookingLike[] {
  if (!m.period_start || !m.paid_until) return [];
  const key = phoneKey(m.phone);
  return bookings
    .filter((b) => usesCut(b) && phoneKey(b.customer_phone) === key)
    .filter((b) => {
      const day = dateKey(b.starts_at);
      return day >= m.period_start! && day < m.paid_until!;
    })
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

export function cutsUsed(m: MemberLike, bookings: BookingLike[]): number {
  return periodBookings(m, bookings).length;
}

/** The active member who owns this phone number, if any. */
export function findMember<M extends MemberLike>(members: M[], phone: string): M | undefined {
  const key = phoneKey(phone);
  if (key.length < 9) return undefined;
  return members.find((m) => m.is_active && phoneKey(m.phone) === key);
}

export type Coverage =
  | { kind: "covered"; rank: number; allowance: number }
  | { kind: "no_cuts"; rank: number; allowance: number }
  | { kind: "unpaid" } // plan never paid, or expired before this booking's date
  | { kind: "not_started" }; // booking is before the current paid period begins

/** Is this particular booking one of the member's paid-for cuts? */
export function coverageFor(m: MemberLike, booking: BookingLike, bookings: BookingLike[]): Coverage {
  if (!m.period_start || !m.paid_until) return { kind: "unpaid" };
  const day = dateKey(booking.starts_at);
  if (day >= m.paid_until) return { kind: "unpaid" };
  if (day < m.period_start) return { kind: "not_started" };

  const list = periodBookings(m, bookings);
  const index = list.findIndex((b) => (booking.id ? b.id === booking.id : b.starts_at === booking.starts_at));
  const rank = index === -1 ? list.length + 1 : index + 1;
  return rank <= m.cuts_per_month
    ? { kind: "covered", rank, allowance: m.cuts_per_month }
    : { kind: "no_cuts", rank, allowance: m.cuts_per_month };
}

export function coverageLabel(c: Coverage): string {
  switch (c.kind) {
    case "covered":
      return `Member · cut ${c.rank} of ${c.allowance}`;
    case "no_cuts":
      return "Member · no cuts left";
    case "unpaid":
      return "Member · plan not paid";
    case "not_started":
      return "Member · plan not active yet";
  }
}

export function reminderMessage(m: MemberLike, todayKey: string): string {
  const { standing, daysLeft } = standingOf(m, todayKey);
  const plan = `${m.cuts_per_month} cut${m.cuts_per_month === 1 ? "" : "s"} a month (${kwacha(Number(m.monthly_price))})`;
  const first = m.name.trim().split(/\s+/)[0];
  if (standing === "unpaid") {
    return `Hi ${first}, this is IkonKutz. Your monthly plan, ${plan}, is waiting for its first payment. Please pay so we can start your cuts.`;
  }
  if (standing === "overdue") {
    const late = Math.abs(daysLeft ?? 0);
    const when = late === 0 ? "today" : `${late} day${late === 1 ? "" : "s"} ago`;
    return `Hi ${first}, this is IkonKutz. Your monthly plan, ${plan}, was due ${when} (${formatKey(m.paid_until!)}). Please pay to keep your cuts going.`;
  }
  return `Hi ${first}, this is IkonKutz. A reminder that your monthly plan, ${plan}, is due on ${formatKey(m.paid_until!)}. Thank you!`;
}

export function whatsappLink(phone: string, message: string): string {
  return `https://wa.me/${whatsappDigits(phone)}?text=${encodeURIComponent(message)}`;
}

export function standingLabel(standing: Standing, daysLeft: number | null): string {
  switch (standing) {
    case "unpaid":
      return "Not paid yet";
    case "overdue":
      return daysLeft === 0 ? "Due today" : `Overdue ${Math.abs(daysLeft ?? 0)} day${Math.abs(daysLeft ?? 0) === 1 ? "" : "s"}`;
    case "due_soon":
      return `Due in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`;
    case "active":
      return "Paid";
  }
}
