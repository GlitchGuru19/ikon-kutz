/**
 * Purpose: Read and change the barber's working days, hours and days off.
 * Why: The booking functions read these tables, so changes here instantly change
 * which days and times customers can book. Only admins can write (enforced by the database).
 */

import { supabase } from "@/lib/supabase";

export interface WeeklyHour {
  weekday: number; // 1 = Monday ... 7 = Sunday
  is_open: boolean;
  open_time: string; // "HH:MM"
  close_time: string; // "HH:MM"
}

export interface DayOff {
  exception_date: string; // "YYYY-MM-DD"
  is_closed: boolean;
  open_time: string | null;
  close_time: string | null;
  note: string | null;
}

/** Postgres returns times as "HH:MM:SS"; the page works with "HH:MM". */
const trimTime = (value: string): string => value.slice(0, 5);

export async function getWeeklyHours(): Promise<WeeklyHour[]> {
  const { data, error } = await supabase
    .from("weekly_hours")
    .select("weekday, is_open, open_time, close_time")
    .order("weekday");
  if (error) throw new Error("Could not load working hours.");

  return (data ?? []).map((row) => ({
    weekday: row.weekday as number,
    is_open: row.is_open as boolean,
    open_time: trimTime(row.open_time as string),
    close_time: trimTime(row.close_time as string),
  }));
}

export async function saveWeeklyHours(rows: WeeklyHour[]): Promise<void> {
  for (const row of rows) {
    if (row.close_time <= row.open_time) {
      throw new Error("Closing time must be after opening time.");
    }
  }

  const results = await Promise.all(
    rows.map((row) =>
      supabase
        .from("weekly_hours")
        .update({ is_open: row.is_open, open_time: row.open_time, close_time: row.close_time })
        .eq("weekday", row.weekday),
    ),
  );

  if (results.some((result) => result.error)) {
    throw new Error("Could not save working hours.");
  }
}

export async function getDaysOff(): Promise<DayOff[]> {
  const { data, error } = await supabase
    .from("schedule_exceptions")
    .select("exception_date, is_closed, open_time, close_time, note")
    .order("exception_date");
  if (error) throw new Error("Could not load days off.");

  return (data ?? []).map((row) => ({
    exception_date: row.exception_date as string,
    is_closed: row.is_closed as boolean,
    open_time: row.open_time ? trimTime(row.open_time as string) : null,
    close_time: row.close_time ? trimTime(row.close_time as string) : null,
    note: (row.note as string | null) ?? null,
  }));
}

/** Adds (or replaces) a special date: closed all day, or open on different hours. */
export async function saveDayOff(day: DayOff): Promise<void> {
  if (!day.is_closed && (!day.open_time || !day.close_time || day.close_time <= day.open_time)) {
    throw new Error("Closing time must be after opening time.");
  }

  const { error } = await supabase.from("schedule_exceptions").upsert({
    exception_date: day.exception_date,
    is_closed: day.is_closed,
    open_time: day.is_closed ? null : day.open_time,
    close_time: day.is_closed ? null : day.close_time,
    note: day.note,
  });
  if (error) throw new Error("Could not save that date.");
}

export async function removeDayOff(date: string): Promise<void> {
  const { error } = await supabase.from("schedule_exceptions").delete().eq("exception_date", date);
  if (error) throw new Error("Could not remove that date.");
}

export interface BookingRules {
  slot_interval_minutes: number; // gap between start times shown to customers
  booking_window_days: number; // how many days ahead customers can book (today counts)
  min_notice_minutes: number; // how soon before a slot booking stops
}

export async function getBookingRules(): Promise<BookingRules> {
  const { data, error } = await supabase
    .from("business_settings")
    .select("slot_interval_minutes, booking_window_days, min_notice_minutes")
    .eq("id", true)
    .single();
  if (error || !data) throw new Error("Could not load booking rules.");
  return {
    slot_interval_minutes: data.slot_interval_minutes as number,
    booking_window_days: data.booking_window_days as number,
    min_notice_minutes: data.min_notice_minutes as number,
  };
}

export async function saveBookingRules(rules: BookingRules): Promise<void> {
  const { error } = await supabase
    .from("business_settings")
    .update(rules)
    .eq("id", true)
    .select("id")
    .single();
  if (error) throw new Error("Could not save booking rules.");
}
