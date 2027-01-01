import { Link } from "react-router-dom";
import { Clock3, Scissors } from "lucide-react";

import { formatBookingDate, formatKwacha } from "@/data/demoData";
import type { Service } from "@/lib/services";

import { addMinutes } from "./utils";

interface BookingSummaryProps {
  selectedDate: string;
  selectedService: Service | null;
  selectedTime: string;
}

/**
 * Purpose: Summarizes the choices made so far.
 * Why: Customers can review the booking details and estimated cost alongside the flow.
 * Inputs/Props: The currently selected date, service and time.
 * Output/Returns: The booking summary sidebar.
 */
export function BookingSummary({
  selectedDate,
  selectedService,
  selectedTime,
}: BookingSummaryProps) {
  return (
    <aside
      className="booking-summary"
      aria-label="Your booking summary"
    >
      <span className="section-kicker">YOUR BOOKING</span>

      <h2>Looking good.</h2>

      <div className="summary-line">
        <span>Date</span>

        <strong>
          {selectedDate
            ? formatBookingDate(selectedDate)
            : "Choose a date"}
        </strong>
      </div>

      <div className="summary-line">
        <span>
          <Scissors size={16} strokeWidth={1.8} />
          Service
        </span>

        <strong>{selectedService?.name ?? "Choose a service"}</strong>
      </div>

      <div className="summary-line">
        <span>
          <Clock3 size={16} strokeWidth={1.8} />
          Duration
        </span>

        <strong>
          {selectedService
            ? `${selectedService.duration_minutes} min`
            : "—"}
        </strong>
      </div>

      <div className="summary-line">
        <span>Time</span>

        <strong>
          {selectedTime && selectedService
            ? `${selectedTime} to ${addMinutes(selectedTime, selectedService.duration_minutes)}`
            : "Choose a time"}
        </strong>
      </div>

      <div className="summary-total">
        <span>Estimated total</span>

        <strong>
          {selectedService ? formatKwacha(selectedService.price) : "—"}
        </strong>
      </div>

      <p className="summary-demo-note">
        Your time is only reserved once you confirm your booking.
      </p>

      <Link className="summary-help-link" to="/services">
        Need to check the menu?
      </Link>
    </aside>
  );
}
