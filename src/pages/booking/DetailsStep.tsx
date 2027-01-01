import type { ChangeEventHandler } from "react";

interface DetailsStepProps {
  customerName: string;
  customerPhone: string;
  nameIsInvalid: boolean;
  phoneIsInvalid: boolean;
  submitting: boolean;
  onNameChange: ChangeEventHandler<HTMLInputElement>;
  onPhoneChange: ChangeEventHandler<HTMLInputElement>;
}

/**
 * Purpose: Renders the customer-details stage of booking.
 * Why: The barber needs the customer's name and phone number for the reservation.
 * Inputs/Props: Customer details, validation state and input handlers.
 * Output/Returns: The details step interface.
 */
export function DetailsStep({
  customerName,
  customerPhone,
  nameIsInvalid,
  phoneIsInvalid,
  submitting,
  onNameChange,
  onPhoneChange,
}: DetailsStepProps) {
  return (
    <div className="booking-step-content">
      <div className="booking-step-heading">
        <span className="section-kicker">STEP 4</span>
        <h2>Your details</h2>
        <p>
          Share your name and phone number so the barber knows who
          the booking is for.
        </p>
      </div>

      <div className="booking-fields">
        <label className="booking-field" htmlFor="customer-name">
          <span>Your name</span>

          <input
            id="customer-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Enter your name"
            value={customerName}
            onChange={onNameChange}
            maxLength={80}
            disabled={submitting}
            aria-invalid={nameIsInvalid}
            aria-describedby={
              nameIsInvalid ? "customer-name-error" : undefined
            }
          />

          {nameIsInvalid ? (
            <small className="field-error" id="customer-name-error">
              Enter your name so the barber can identify your booking.
            </small>
          ) : null}
        </label>

        <label className="booking-field" htmlFor="customer-phone">
          <span>Phone number</span>

          <input
            id="customer-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="e.g. 097 000 0000"
            value={customerPhone}
            onChange={onPhoneChange}
            maxLength={24}
            disabled={submitting}
            aria-invalid={phoneIsInvalid}
            aria-describedby={
              phoneIsInvalid
                ? "customer-phone-error"
                : "customer-phone-help"
            }
          />

          {phoneIsInvalid ? (
            <small className="field-error" id="customer-phone-error">
              Enter a valid phone number with 9 to 15 digits.
            </small>
          ) : (
            <small className="field-help" id="customer-phone-help">
              Include your area code if it is an international number.
            </small>
          )}
        </label>
      </div>
    </div>
  );
}
