/**
 * Purpose: Talks to the database for sales, expenses, monthly plans and members.
 * Why: One place for every money query, with friendly error messages. Only signed-in
 * admins can use any of this; the database enforces it, not the screens.
 */

import { supabase } from "@/lib/supabase";
import { addDays, dateKey } from "@/lib/money";
import type { BookingLike, ExpenseCategory, MemberLike, PayMethod } from "@/lib/money";

export class MoneyError extends Error {}

/** Turns a database error into a sentence a barber can act on. */
function friendly(error: { code?: string; message?: string } | null, fallback: string): MoneyError {
  const code = error?.code ?? "";
  if (code.startsWith("IK") && error?.message) return new MoneyError(error.message);
  if (code === "23505") return new MoneyError("That is already recorded.");
  if (code === "42501") return new MoneyError("This account is not allowed to do that. Sign in as the barber.");
  if (code === "23514") return new MoneyError("One of the values is not allowed. Check the amount and try again.");
  return new MoneyError(fallback);
}

/** A moment in Lusaka for a chosen day: now if it is today, otherwise midday on that day. */
function soldAtFor(day: string): string {
  const today = dateKey(new Date());
  return day === today ? new Date().toISOString() : `${day}T12:00:00+02:00`;
}

// ---------- sales ----------

export interface Sale {
  id: string;
  sold_at: string;
  amount: number;
  method: PayMethod;
  kind: "service" | "membership" | "other";
  description: string | null;
  booking_id: string | null;
  member_id: string | null;
}

const SALE_COLUMNS = "id, sold_at, amount, method, kind, description, booking_id, member_id";

export async function listSales(fromKey: string): Promise<Sale[]> {
  const { data, error } = await supabase
    .from("sales")
    .select(SALE_COLUMNS)
    .gte("sold_at", `${fromKey}T00:00:00+02:00`)
    .order("sold_at", { ascending: false });
  if (error) throw friendly(error, "Could not load sales.");
  return (data ?? []).map((row) => ({ ...(row as Sale), amount: Number(row.amount) }));
}

export interface NewSale {
  amount: number;
  method: PayMethod;
  kind?: "service" | "other";
  description?: string;
  day?: string; // "YYYY-MM-DD", defaults to today
  bookingId?: string;
}

export async function addSale(input: NewSale): Promise<void> {
  const { error } = await supabase.from("sales").insert({
    amount: input.amount,
    method: input.method,
    kind: input.kind ?? "service",
    description: input.description?.trim() || null,
    sold_at: soldAtFor(input.day ?? dateKey(new Date())),
    booking_id: input.bookingId ?? null,
  });
  if (error) throw friendly(error, "Could not save the sale.");
}

export async function deleteSale(id: string): Promise<void> {
  const { error } = await supabase.from("sales").delete().eq("id", id);
  if (error) throw friendly(error, "Could not delete the sale.");
}

// ---------- expenses ----------

export interface Expense {
  id: string;
  spent_on: string;
  amount: number;
  category: ExpenseCategory;
  note: string | null;
}

export async function listExpenses(fromKey: string): Promise<Expense[]> {
  const { data, error } = await supabase
    .from("expenses")
    .select("id, spent_on, amount, category, note")
    .gte("spent_on", fromKey)
    .order("spent_on", { ascending: false });
  if (error) throw friendly(error, "Could not load expenses.");
  return (data ?? []).map((row) => ({ ...(row as Expense), amount: Number(row.amount) }));
}

export async function addExpense(input: { amount: number; category: ExpenseCategory; note?: string; day?: string }): Promise<void> {
  const { error } = await supabase.from("expenses").insert({
    amount: input.amount,
    category: input.category,
    note: input.note?.trim() || null,
    spent_on: input.day ?? dateKey(new Date()),
  });
  if (error) throw friendly(error, "Could not save the expense.");
}

export async function deleteExpense(id: string): Promise<void> {
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) throw friendly(error, "Could not delete the expense.");
}

// ---------- plans ----------

export interface Plan {
  id: string;
  name: string;
  cuts_per_month: number;
  price: number;
  is_active: boolean;
}

export async function listPlans(): Promise<Plan[]> {
  const { data, error } = await supabase
    .from("membership_plans")
    .select("id, name, cuts_per_month, price, is_active")
    .order("cuts_per_month");
  if (error) throw friendly(error, "Could not load plans.");
  return (data ?? []).map((row) => ({ ...(row as Plan), price: Number(row.price) }));
}

export async function savePlan(plan: Omit<Plan, "id"> & { id?: string }): Promise<void> {
  const row = { name: plan.name.trim(), cuts_per_month: plan.cuts_per_month, price: plan.price, is_active: plan.is_active };
  const { error } = plan.id
    ? await supabase.from("membership_plans").update(row).eq("id", plan.id)
    : await supabase.from("membership_plans").insert(row);
  if (error) throw friendly(error, "Could not save the plan.");
}

// ---------- members ----------

export interface Member extends MemberLike {
  plan_id: string | null;
  notes: string | null;
}

const MEMBER_COLUMNS = "id, name, phone, plan_id, cuts_per_month, monthly_price, period_start, paid_until, is_active, notes";

export async function listMembers(): Promise<Member[]> {
  const { data, error } = await supabase.from("members").select(MEMBER_COLUMNS).order("name");
  if (error) throw friendly(error, "Could not load members.");
  return (data ?? []).map((row) => ({ ...(row as Member), monthly_price: Number(row.monthly_price) }));
}

export interface MemberInput {
  id?: string;
  name: string;
  phone: string;
  plan_id: string | null;
  cuts_per_month: number;
  monthly_price: number;
  notes: string;
}

export async function saveMember(input: MemberInput): Promise<void> {
  const row = {
    name: input.name.trim(),
    phone: input.phone,
    plan_id: input.plan_id,
    cuts_per_month: input.cuts_per_month,
    monthly_price: input.monthly_price,
    notes: input.notes.trim() || null,
  };
  const { error } = input.id
    ? await supabase.from("members").update(row).eq("id", input.id)
    : await supabase.from("members").insert(row);
  if (error) throw friendly(error, "Could not save the member.");
}

export async function setMemberActive(id: string, active: boolean): Promise<void> {
  const { error } = await supabase.from("members").update({ is_active: active }).eq("id", id);
  if (error) throw friendly(error, "Could not update the member.");
}

/** Records a monthly payment: extends the plan and logs the sale in one step. */
export async function recordMemberPayment(input: {
  memberId: string;
  method: PayMethod;
  amount?: number;
  paidOn?: string;
}): Promise<{ paid_until: string; period_start: string; amount: number }> {
  const { data, error } = await supabase.rpc("record_member_payment", {
    p_member_id: input.memberId,
    p_method: input.method,
    p_amount: input.amount ?? null,
    p_paid_on: input.paidOn ?? null,
  });
  if (error) throw friendly(error, "Could not record the payment.");
  return data as { paid_until: string; period_start: string; amount: number };
}

/** Recent bookings, used to count how many cuts each member has used. */
export async function listBookingsForMembers(): Promise<(BookingLike & { id: string })[]> {
  const from = addDays(dateKey(new Date()), -75);
  const { data, error } = await supabase
    .from("bookings")
    .select("id, customer_phone, starts_at, status")
    .gte("starts_at", `${from}T00:00:00+02:00`);
  if (error) throw friendly(error, "Could not load bookings.");
  return (data ?? []) as (BookingLike & { id: string })[];
}
