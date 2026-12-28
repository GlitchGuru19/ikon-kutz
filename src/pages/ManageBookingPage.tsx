/**
 * Purpose: Lets a customer cancel their booking with the reference and phone number.
 * Why: Cuts down calls to the barber and frees the slot for someone else. No account needed.
 */

import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, CircleAlert } from "lucide-react";

import { track } from "@/lib/analytics";
import { BookingError, UNEXPECTED_ERROR_MESSAGE, cancelBooking } from "@/lib/bookings";
import type { CancelledBooking } from "@/lib/bookings";
import { formatBookingDate } from "@/data/demoData";
import { usePageMeta } from "@/lib/usePageMeta";

export function ManageBookingPage() {
  usePageMeta(
    "Cancel a booking | IkonKutz",
    "Cancel your IkonKutz appointment with your booking reference and phone number.",
  );

  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<CancelledBooking | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError("");
    try {
      setDone(await cancelBooking(reference, phone));
      track("booking_cancelled", {});
    } catch (err) {
      setError(err instanceof BookingError ? err.message : UNEXPECTED_ERROR_MESSAGE);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-main legal-page">
      <div className="container legal-container">
        <span className="section-kicker">YOUR BOOKING</span>
        <h1>Cancel a booking</h1>

        {done ? (
          <div className="booking-confirmation" aria-live="polite">
            <div className="confirmation-icon"><CheckCircle2 size={34} strokeWidth={1.7} /></div>
            <h2>Booking cancelled</h2>
            <p className="confirmation-intro">
              {done.serviceName} on {formatBookingDate(done.date)} at {done.time} ({done.reference}) has been
              cancelled and the time is free again.
            </p>
            <Link className="button button-primary" to="/book">Book another time</Link>
          </div>
        ) : (
          <>
            <p className="admin-muted">
              Enter the reference from your confirmation and the phone number you booked with. You can cancel
              online up to 2 hours before your appointment.
            </p>

            <form className="booking-fields" onSubmit={handleSubmit} noValidate>
              {error ? (
                <div className="booking-error" role="alert">
                  <CircleAlert size={18} strokeWidth={1.9} aria-hidden="true" />
                  <p>{error}</p>
                </div>
              ) : null}

              <label className="booking-field" htmlFor="manage-reference">
                <span>Booking reference</span>
                <input id="manage-reference" placeholder="IK-ABC123" autoCapitalize="characters"
                  value={reference} onChange={(e) => setReference(e.target.value)} required />
              </label>

              <label className="booking-field" htmlFor="manage-phone">
                <span>Phone number</span>
                <input id="manage-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="e.g. 097 000 0000"
                  value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </label>

              <button className="button button-primary" type="submit" disabled={busy || !reference.trim() || !phone.trim()}>
                {busy ? "Cancelling..." : "Cancel my booking"}
              </button>
            </form>

            <p className="admin-muted">To change the time instead, cancel here and book a new time.</p>
          </>
        )}
      </div>
    </main>
  );
}
