/**
 * Purpose: Submits a booking to the database and tracks the result.
 * Why: Gives the booking page one place for "submitting", "error" and "confirmation".
 * Output: submit(), submitting, error, confirmation, reset().
 */

import { useCallback, useRef, useState } from "react";
import {
  BookingError,
  UNEXPECTED_ERROR_MESSAGE,
  createBooking,
} from "@/lib/bookings";
import type { BookingConfirmation, CreateBookingInput } from "@/lib/bookings";

export function useCreateBooking() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<BookingError | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  // A ref updates instantly, unlike state, so a fast double-tap cannot slip through.
  const inFlight = useRef(false);

  const submit = useCallback(
    async (input: CreateBookingInput): Promise<BookingConfirmation | null> => {
      // Ignore the click if a request is already running.
      if (inFlight.current) return null;

      inFlight.current = true;
      setSubmitting(true);
      setError(null);

      try {
        const result = await createBooking(input);
        setConfirmation(result);
        return result;
      } catch (err) {
        setError(
          err instanceof BookingError
            ? err
            : new BookingError("UNKNOWN", UNEXPECTED_ERROR_MESSAGE),
        );
        return null;
      } finally {
        inFlight.current = false;
        setSubmitting(false);
      }
    },
    [],
  );

  // Clears everything so the customer can start another booking.
  const reset = useCallback(() => {
    setError(null);
    setConfirmation(null);
  }, []);

  return { submit, submitting, error, confirmation, reset };
}