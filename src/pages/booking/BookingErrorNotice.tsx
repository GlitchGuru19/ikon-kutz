import { CircleAlert } from "lucide-react";

interface BookingErrorNoticeProps {
  message: string;
}

/**
 * Purpose: Shows a friendly error after a booking attempt fails.
 * Why: Customers need to know why they cannot proceed with their current choices.
 * Inputs/Props: The customer-safe error message.
 * Output/Returns: The booking error alert.
 */
export function BookingErrorNotice({ message }: BookingErrorNoticeProps) {
  return (
    <div className="booking-error" role="alert">
      <CircleAlert size={18} strokeWidth={1.9} aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
