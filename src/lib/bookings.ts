import { supabase } from "./supabase";

/**
 * Purpose: One appointment start time for a chosen service and date.
 * Why: The booking page shows free times as normal buttons and taken times as disabled ones.
 */
export interface AvailableSlot {
  /** Start time in 24-hour "HH:MM" format, e.g. "09:30". */
  time: string;
  /** False when another booking already blocks this time. */
  isAvailable: boolean;
}

/**
 * Purpose: The details the database needs to create one booking.
 * Why: Only identifiers and customer details are sent. Price, duration and end time
 * are calculated by the database, so the browser can never set them.
 */
export interface CreateBookingInput {
  serviceId: string;
  /** Local calendar date, "YYYY-MM-DD". */
  date: string;
  /** Start time, "HH:MM". */
  time: string;
  customerName: string;
  customerPhone: string;
}

/**
 * Purpose: The confirmation details returned after a successful booking.
 * Why: The confirmation screen must show what the DATABASE saved.
 */
export interface BookingConfirmation {
  reference: string;
  serviceName: string;
  price: number;
  durationMinutes: number;
  date: string;
  time: string;
  endTime: string;
  status: string;
}

/**
 * Purpose: Shape of one row returned by the get_available_slots database function.
 */
interface AvailableSlotRow {
  slot_time: string;
  is_available: boolean;
}

/**
 * Purpose: Shape of the JSON returned by the create_booking database function.
 */
interface CreateBookingRow {
  reference: string;
  service_name: string;
  price: number;
  duration_minutes: number;
  date: string;
  time: string;
  end_time: string;
  status: string;
}

/** Shown when something unexpected happens on the server. */
export const UNEXPECTED_ERROR_MESSAGE =
  "Something went wrong on our side. Please try again in a moment.";

/** Shown when the phone has no connection or Supabase cannot be reached. */
export const NETWORK_ERROR_MESSAGE =
  "We couldn't reach the booking system. Please check your connection and try again.";

/**
 * Purpose: An error whose message is always safe to show to a customer.
 * Why: The code lets the page react differently, e.g. refresh times when a slot was just taken.
 */
export class BookingError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "BookingError";
    this.code = code;
  }
}

/**
 * Purpose: Converts a raw Supabase error into a customer-safe BookingError.
 * Why: Our own database errors (IK001-IK008) already contain friendly text.
 * Anything else is logged for us and replaced with a generic message.
 */
function toBookingError(error: { code?: string; message: string }): BookingError {
  const code = error.code ?? "";

  // Our own validation errors from create_booking, e.g. IK007 "slot just taken".
  if (/^IK\d{3}$/.test(code)) {
    return new BookingError(code, error.message);
  }

  // No SQL code usually means the request never reached the database.
  if (code === "") {
    console.error("Booking network error:", error);
    return new BookingError("NETWORK", NETWORK_ERROR_MESSAGE);
  }

  console.error("Unexpected booking error:", error);
  return new BookingError(code, UNEXPECTED_ERROR_MESSAGE);
}

/**
 * Purpose: Fetch every start time for one service on one date, free or taken.
 * Inputs: The service ID and a "YYYY-MM-DD" date.
 * Output: Slots in time order. An empty array means the barber is closed or the date is not bookable.
 */
export async function getAvailableSlots(
  serviceId: string,
  date: string,
): Promise<AvailableSlot[]> {
  const { data, error } = await supabase.rpc("get_available_slots", {
    p_service_id: serviceId,
    p_date: date,
  });

  if (error) {
    throw toBookingError(error);
  }

  const rows = (data ?? []) as AvailableSlotRow[];

  return rows.map((row) => ({
    time: row.slot_time,
    isAvailable: row.is_available,
  }));
}

/**
 * Purpose: Ask the database to create a booking.
 * Why: The database validates everything and is the only thing that can say "booked".
 * Output: The saved booking's confirmation details, or a BookingError.
 */
export async function createBooking(
  input: CreateBookingInput,
): Promise<BookingConfirmation> {
  const { data, error } = await supabase.rpc("create_booking", {
    p_service_id: input.serviceId,
    p_date: input.date,
    p_time: input.time,
    p_customer_name: input.customerName,
    p_customer_phone: input.customerPhone,
  });

  if (error) {
    throw toBookingError(error);
  }

  const row = data as CreateBookingRow | null;

  // Defensive check: never show a confirmation unless the database returned a reference.
  if (!row || !row.reference) {
    throw new BookingError("UNKNOWN", UNEXPECTED_ERROR_MESSAGE);
  }

  return {
    reference: row.reference,
    serviceName: row.service_name,
    price: Number(row.price),
    durationMinutes: row.duration_minutes,
    date: row.date,
    time: row.time,
    endTime: row.end_time,
    status: row.status,
  };
}

/**
 * Purpose: Whether a day can be booked.
 * "open" = free times exist, "full" = barber works but nothing is left, "closed" = day off.
 */
export type DayStatus = "open" | "full" | "closed";

export interface BookableDay {
  /** Local calendar date, "YYYY-MM-DD". */
  date: string;
  status: DayStatus;
}

interface BookableDayRow {
  day_date: string;
  day_status: DayStatus;
}

/**
 * Purpose: Fetch the status of every day in the booking window.
 * Why: Powers the dates-first screen so customers can see which days he is free.
 */
export async function getBookableDays(): Promise<BookableDay[]> {
  const { data, error } = await supabase.rpc("get_bookable_days");

  if (error) {
    throw toBookingError(error);
  }

  const rows = (data ?? []) as BookableDayRow[];

  return rows.map((row) => ({ date: row.day_date, status: row.day_status }));
}
/**
 * Purpose: What the customer sees after cancelling their own booking.
 */
export interface CancelledBooking {
  reference: string;
  serviceName: string;
  date: string;
  time: string;
}

interface CancelledBookingRow {
  reference: string;
  service_name: string;
  date: string;
  time: string;
}

/**
 * Purpose: Lets a customer cancel with their reference and phone number (no login).
 * Why: Saves the barber phone calls. The database checks both values and refuses
 * cancellations within 2 hours of the appointment.
 */
export async function cancelBooking(reference: string, phone: string): Promise<CancelledBooking> {
  const { data, error } = await supabase.rpc("cancel_booking", {
    p_reference: reference,
    p_phone: phone,
  });

  if (error) throw toBookingError(error);

  const row = data as CancelledBookingRow | null;
  if (!row || !row.reference) throw new BookingError("UNKNOWN", UNEXPECTED_ERROR_MESSAGE);

  return { reference: row.reference, serviceName: row.service_name, date: row.date, time: row.time };
}

/**
 * Purpose: Lets the signed-in barber add a walk-in or phone booking.
 * Why: Keeps the time blocked so online customers cannot book over it.
 * Only admins can call this successfully (checked inside the database).
 */
export async function adminCreateBooking(input: CreateBookingInput): Promise<BookingConfirmation> {
  const { data, error } = await supabase.rpc("admin_create_booking", {
    p_service_id: input.serviceId,
    p_date: input.date,
    p_time: input.time,
    p_customer_name: input.customerName,
    p_customer_phone: input.customerPhone,
  });

  if (error) throw toBookingError(error);

  const row = data as { reference: string; service_name: string; date: string; time: string } | null;
  if (!row || !row.reference) throw new BookingError("UNKNOWN", UNEXPECTED_ERROR_MESSAGE);

  return {
    reference: row.reference,
    serviceName: row.service_name,
    price: 0,
    durationMinutes: 0,
    date: row.date,
    time: row.time,
    endTime: "",
    status: "confirmed",
  };
}
