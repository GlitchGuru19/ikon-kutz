import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarPlus,
  CheckCircle2,
  Copy,
} from "lucide-react";

import { formatBookingDate, formatKwacha } from "@/data/demoData";
import { BARBER_IDENTITY } from "@/config/barber";
import { downloadIcs } from "@/lib/confirmationTools";
import type { BookingConfirmation as BookingConfirmationData } from "@/lib/bookings";
import { track } from "@/lib/analytics";

interface BookingConfirmationProps {
  confirmation: BookingConfirmationData;
  customerName: string;
  customerPhone: string;
  copyState: "idle" | "copied" | "failed";
  onCopyReference: () => Promise<void>;
  onStartAgain: () => void;
}

/**
 * Purpose: Renders the real confirmation.
 * Why: Everything shown here comes back from the database, so the customer sees
 * exactly what was saved. This is only rendered after a successful booking.
 * Inputs/Props: The saved booking, customer details and confirmation actions.
 * Output/Returns: The booking confirmation interface.
 */
export function BookingConfirmation({
  confirmation,
  customerName,
  customerPhone,
  copyState,
  onCopyReference,
  onStartAgain,
}: BookingConfirmationProps) {
  return (
    <div className="booking-confirmation" aria-live="polite">
      <div className="confirmation-icon">
        <CheckCircle2 size={34} strokeWidth={1.7} />
      </div>

      <span className="section-kicker">BOOKING CONFIRMED</span>

      <h2>You're booked in.</h2>

      <p className="confirmation-intro">
        Your appointment has been reserved. Keep your reference number.
      </p>

      <div className="booking-reference">
        <span>REFERENCE</span>
        <strong>{confirmation.reference}</strong>
        <small>Take a screenshot or copy this number.</small>
      </div>

      <dl className="confirmation-details">
        <div>
          <dt>Service</dt>
          <dd>{confirmation.serviceName}</dd>
        </div>

        <div>
          <dt>Date</dt>
          <dd>{formatBookingDate(confirmation.date)}</dd>
        </div>

        <div>
          <dt>Time</dt>
          <dd>
            {confirmation.time} to {confirmation.endTime}
          </dd>
        </div>

        <div>
          <dt>Name</dt>
          <dd>{customerName.trim()}</dd>
        </div>

        <div>
          <dt>Phone</dt>
          <dd>{customerPhone.trim()}</dd>
        </div>

        <div>
          <dt>Price</dt>
          <dd>{formatKwacha(confirmation.price)}</dd>
        </div>
      </dl>

      <div className="confirmation-actions">
        <div className="confirmation-actions-row">
          <button
            className="button button-outline"
            type="button"
            onClick={onCopyReference}
          >
            <Copy size={16} strokeWidth={1.9} />
            {copyState === "copied" ? "Copied" : "Copy reference"}
          </button>

          <button
            className="button button-outline"
            type="button"
            onClick={() => {
              track("calendar_added", {});
              downloadIcs(confirmation, BARBER_IDENTITY.location);
            }}
          >
            <CalendarPlus size={16} strokeWidth={1.9} />
            Add to calendar
          </button>
        </div>

        {copyState === "failed" ? (
          <p className="confirmation-note" role="status">
            Your browser blocked copying. Please take a screenshot of the
            reference instead.
          </p>
        ) : null}
      </div>

      <p className="confirmation-note">
        Need to cancel? <Link to="/manage">Cancel with your reference</Link>.
      </p>

      <button
        className="button button-primary confirmation-reset-button"
        type="button"
        onClick={onStartAgain}
      >
        Start another booking
        <ArrowRight size={17} strokeWidth={1.9} />
      </button>
    </div>
  );
}
