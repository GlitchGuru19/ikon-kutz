/**
 * Purpose: Runs the complete five-stage customer booking experience using local demo state.
 * Why: The barber needs to review the look and usability of the entire booking journey before any backend is reconnected.
 * Inputs/Props: A serviceId query parameter may preselect a service when a customer comes from the service menu.
 * Output/Returns: A service, date, time, customer-details, and demo-confirmation flow with no network requests.
 */

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent, MouseEvent, ReactElement } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, Scissors } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BARBER_SERVICES,
  BOOKING_TIME_SLOTS,
  formatBookingDate,
  formatKwacha,
  getDemoBookedTimes,
  getNextSevenDates,
} from "@/data/demoData";
import type { BarberService, BookingDateOption } from "@/data/demoData";

/**
 * Purpose: Names each stage in the booking progress indicator.
 * Why: Visible stage labels help first-time customers understand how much information remains.
 * Inputs/Props: No runtime input.
 * Output/Returns: Five labels matching the service, date, time, details, and confirmation stages.
 */
const BOOKING_STEPS = ["Service", "Date", "Time", "Your details", "Done"] as const;

/**
 * Purpose: Displays the booking form and manages the local selection state for all five steps.
 * Why: Keeping the flow in one route preserves the customer's choices while the interface changes between steps.
 * Inputs/Props: Reads an optional `serviceId` from the URL; all other values are selected or typed by the customer.
 * Output/Returns: A responsive booking workspace and a final demo confirmation screen.
 */
export function BookingPage() {
  const [searchParams] = useSearchParams();
  const serviceIdFromUrl = searchParams.get("serviceId") ?? "";

  // Creates the next-seven-days options once for this page visit; the selected date can then stay stable across re-renders.
  const dateOptions = useMemo(() => getNextSevenDates(), []);

  // Starts at the service step even when a menu link preselects a service, so the customer can check or change that choice.
  const [selectedServiceId, setSelectedServiceId] = useState(() => {
    return BARBER_SERVICES.some((service) => service.id === serviceIdFromUrl) ? serviceIdFromUrl : "";
  });
  // Stores which of the five booking stages is currently visible; advancing changes the displayed form content.
  const [step, setStep] = useState(1);
  // Chooses today by default so a customer can move straight to the time options without an unnecessary extra tap.
  const [selectedDate, setSelectedDate] = useState(dateOptions[0]?.isoDate ?? "");
  // Remembers the selected time; changing the date clears it because availability differs from one day to another.
  const [selectedTime, setSelectedTime] = useState("");
  // Keeps the customer's name in local memory until the demo confirmation is shown.
  const [customerName, setCustomerName] = useState("");
  // Keeps the customer's phone number in local memory; no API or message is sent in this UI-only iteration.
  const [customerPhone, setCustomerPhone] = useState("");
  // Shows field-level validation only after the customer tries to confirm, avoiding errors before they have typed.
  const [showValidation, setShowValidation] = useState(false);

  // Re-syncs a newly supplied serviceId query parameter, for example when the customer selects another menu item.
  useEffect(() => {
    const serviceExists = BARBER_SERVICES.some((service) => service.id === serviceIdFromUrl);
    if (serviceExists) {
      setSelectedServiceId(serviceIdFromUrl);
    }
  }, [serviceIdFromUrl]);

  // Updates the browser tab title to make the booking route easy to recognize when the customer switches apps.
  useEffect(() => {
    document.title = "Book an appointment | IkonKutz";
  }, []);

  // Looks up the selected service once; the same object supplies the price, duration, and confirmation details.
  const selectedService = BARBER_SERVICES.find((service) => service.id === selectedServiceId) ?? null;
  // Matches the selected date to its offset so the correct sample booked times appear for that day.
  const selectedDateOption = dateOptions.find((date) => date.isoDate === selectedDate) ?? dateOptions[0];
  // Stores booked values in a Set so each time-slot button can check its state without filtering the whole array.
  const bookedTimes = useMemo(
    () => new Set(getDemoBookedTimes(selectedDateOption?.dayOffset ?? 0)),
    [selectedDateOption?.dayOffset],
  );

  // Normalizes phone input only for validation; the displayed field keeps exactly what the customer typed.
  const normalizedPhone = customerPhone.replace(/\D/g, "");
  // Derives the name error from the input and the attempted-submit flag so it disappears as soon as the value is valid.
  const nameIsInvalid = showValidation && customerName.trim().length < 2;
  // Accepts ordinary local or international phone formats after spaces, plus signs, and brackets are removed.
  const phoneIsInvalid = showValidation && (normalizedPhone.length < 9 || normalizedPhone.length > 15);
  // Disables Continue until the current selection step is complete, preventing a tap that would otherwise appear to do nothing.
  const canAdvance = step === 1 ? Boolean(selectedService) : step === 2 ? Boolean(selectedDate) : step === 3 ? Boolean(selectedTime) : true;

  /**
   * Purpose: Handles a customer choosing one service from the service stage.
   * Why: The booking summary and confirmation need the exact service identifier, duration, and price.
   * Inputs/Props: A React click event from a service choice button; the button value contains the service ID.
   * Output/Returns: No value; stores the selected service ID.
   */
  function handleServiceSelection(event: MouseEvent<HTMLButtonElement>): void {
    setSelectedServiceId(event.currentTarget.value);
  }

  /**
   * Purpose: Handles a customer choosing one date from the next-seven-days strip.
   * Why: A time selected for the previous day must not silently carry over to a different date.
   * Inputs/Props: A React click event from a date choice button; the button value contains the YYYY-MM-DD date.
   * Output/Returns: No value; stores the new date and clears the previously selected time.
   */
  function handleDateSelection(event: MouseEvent<HTMLButtonElement>): void {
    setSelectedDate(event.currentTarget.value);
    setSelectedTime("");
  }

  /**
   * Purpose: Handles a customer choosing an available time slot.
   * Why: The selected time is part of the booking summary and must be explicit before details are submitted.
   * Inputs/Props: A React click event from a time button; the button value contains the selected time string.
   * Output/Returns: No value; stores the selected time.
   */
  function handleTimeSelection(event: MouseEvent<HTMLButtonElement>): void {
    setSelectedTime(event.currentTarget.value);
  }

  /**
   * Purpose: Stores changes made in the customer's name field.
   * Why: The form needs the name to show who the demo appointment is intended for.
   * Inputs/Props: A change event from the name input.
   * Output/Returns: No value; updates customerName with the field's current text.
   */
  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    setCustomerName(event.currentTarget.value);
  }

  /**
   * Purpose: Stores changes made in the customer's phone field.
   * Why: The barber would use this number to identify or contact the customer once a real booking backend is connected.
   * Inputs/Props: A change event from the telephone input.
   * Output/Returns: No value; updates customerPhone with the field's current text.
   */
  function handlePhoneChange(event: ChangeEvent<HTMLInputElement>): void {
    setCustomerPhone(event.currentTarget.value);
  }

  /**
   * Purpose: Advances the booking flow or turns the final details form into a demo confirmation.
   * Why: One primary form action gives the customer a consistent way to move forward through the five stages.
   * Inputs/Props: A form-submit event from the current booking stage.
   * Output/Returns: No value; validates required choices, updates the current stage, or displays confirmation.
   */
  function handleContinue(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    // Blocks progress until a service is selected; the hint beside the menu explains what the customer needs to do.
    if (step === 1 && !selectedService) return;
    // Blocks progress if the date is unavailable for any reason, although today is preselected by default.
    if (step === 2 && !selectedDate) return;
    // Requires an available time before the customer can enter their contact details.
    if (step === 3 && !selectedTime) return;

    if (step === 4) {
      setShowValidation(true);
      // Leaves the customer on this form when either required field is invalid so they can correct it immediately.
      if (!selectedService || !selectedDate || !selectedTime || customerName.trim().length < 2) return;
      if (normalizedPhone.length < 9 || normalizedPhone.length > 15) return;

      // This advances only the local interface; it does not reserve a slot or contact the barber.
      setStep(5);
      return;
    }

    // Advances one stage at a time and never moves beyond the fourth input stage.
    setStep((currentStep) => Math.min(currentStep + 1, 4));
  }

  /**
   * Purpose: Returns the customer to the previous booking stage.
   * Why: Customers should be able to correct a service, date, or time without losing the rest of their selections.
   * Inputs/Props: No arguments.
   * Output/Returns: No value; decreases the current stage when the customer is past the first step.
   */
  function handleBack(): void {
    setShowValidation(false);
    setStep((currentStep) => Math.max(currentStep - 1, 1));
  }

  /**
   * Purpose: Resets the local booking flow after the customer reaches the demo confirmation screen.
   * Why: A customer can try another sample booking without refreshing the browser.
   * Inputs/Props: No arguments.
   * Output/Returns: No value; clears all selected values and returns the customer to the first step.
   */
  function handleStartAgain(): void {
    setSelectedServiceId("");
    setSelectedDate(dateOptions[0]?.isoDate ?? "");
    setSelectedTime("");
    setCustomerName("");
    setCustomerPhone("");
    setShowValidation(false);
    setStep(1);
  }

  /**
   * Purpose: Produces the visible content for the current service, date, time, or detail step.
   * Why: Keeping the stage-specific controls together makes each screen simple while the shared state stays in BookingPage.
   * Inputs/Props: Reads the current step and the customer's current selections from component state.
   * Output/Returns: The form content for stages one through four.
   */
  function renderStepContent(): ReactElement {
    switch (step) {
      case 1:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 1</span>
              <h2>Choose your service</h2>
              <p>Pick the cut or grooming service you would like.</p>
            </div>
            <div className="service-choice-list">
              {/* Maps every sample service into a selectable row; choosing a row updates the selected-service state. */}
              {BARBER_SERVICES.map((service: BarberService) => {
                const isSelected = selectedServiceId === service.id;
                return (
                  <button
                    className={`service-choice${isSelected ? " is-selected" : ""}`}
                    key={service.id}
                    type="button"
                    value={service.id}
                    onClick={handleServiceSelection}
                    aria-pressed={isSelected}
                  >
                    <span className="service-choice-indicator" aria-hidden="true">
                      {/* The check mark is only rendered for the service currently stored in selectedServiceId. */}
                      {isSelected ? <Check size={16} strokeWidth={2.2} /> : null}
                    </span>
                    <span className="service-choice-copy">
                      <strong>{service.name}</strong>
                      <small>{service.durationMinutes} minutes · {service.description}</small>
                    </span>
                    <strong className="service-choice-price">{formatKwacha(service.price)}</strong>
                  </button>
                );
              })}
            </div>
            <p className="booking-helper-text">Select one service to continue. Menu names and prices are sample demo values.</p>
          </div>
        );

      case 2:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 2</span>
              <h2>Choose a date</h2>
              <p>Choose a day in the next seven days.</p>
            </div>
            <div className="date-choice-grid" role="group" aria-label="Available booking dates">
              {/* Maps the next seven calendar days into buttons; tapping a day clears the old time selection. */}
              {dateOptions.map((date: BookingDateOption) => {
                const isSelected = selectedDate === date.isoDate;
                return (
                  <button
                    className={`date-choice${isSelected ? " is-selected" : ""}`}
                    key={date.isoDate}
                    type="button"
                    value={date.isoDate}
                    onClick={handleDateSelection}
                    aria-pressed={isSelected}
                    aria-label={date.fullLabel}
                  >
                    <span>{date.dayLabel}</span>
                    <strong>{date.dateNumber}</strong>
                    <small>{date.monthLabel}</small>
                  </button>
                );
              })}
            </div>
            <p className="booking-helper-text">Selected date: {selectedDateOption?.fullLabel ?? "Choose a date"}.</p>
          </div>
        );

      case 3:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 3</span>
              <h2>Pick a time</h2>
              <p>Booked times stay visible so you can see the day's availability.</p>
            </div>
            <div className="time-slot-grid" role="group" aria-label="Appointment times">
              {/* Maps every time in the daily schedule; booked choices remain visible but disabled, while open times can be selected. */}
              {BOOKING_TIME_SLOTS.map((time) => {
                const isBooked = bookedTimes.has(time);
                const isSelected = selectedTime === time;
                return (
                  <button
                    className={`time-slot${isBooked ? " is-booked" : ""}${isSelected ? " is-selected" : ""}`}
                    key={time}
                    type="button"
                    value={time}
                    onClick={handleTimeSelection}
                    disabled={isBooked}
                    aria-pressed={isSelected}
                    aria-label={isBooked ? `${time}, booked` : `${time}, available`}
                  >
                    <span className="time-slot-time">{time}</span>
                    {/* The label tells the customer why the slot is disabled or confirms which open slot they picked. */}
                    <small>{isBooked ? "Booked" : isSelected ? "Selected" : "Available"}</small>
                  </button>
                );
              })}
            </div>
            <p className="booking-helper-text">{selectedTime ? `Selected time: ${selectedTime}.` : "Choose an available time to continue."}</p>
            <div className="slot-legend" aria-label="Time slot legend">
              <span><i className="legend-dot available-dot" /> Available</span>
              <span><i className="legend-dot selected-dot" /> Selected</span>
              <span><i className="legend-dot booked-dot" /> Booked</span>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 4</span>
              <h2>Your details</h2>
              <p>Share your name and phone number so the barber knows who the booking is for.</p>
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
                  onChange={handleNameChange}
                  aria-invalid={nameIsInvalid}
                  aria-describedby={nameIsInvalid ? "customer-name-error" : undefined}
                />
                {/* This message appears only after the customer attempts to confirm with a name shorter than two characters. */}
                {nameIsInvalid ? <small className="field-error" id="customer-name-error">Enter your name so the barber can identify your booking.</small> : null}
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
                  onChange={handlePhoneChange}
                  aria-invalid={phoneIsInvalid}
                  aria-describedby={phoneIsInvalid ? "customer-phone-error" : "customer-phone-help"}
                />
                {/* The helper stays visible during normal entry; an error replaces it when the number has too few or too many digits. */}
                {phoneIsInvalid ? (
                  <small className="field-error" id="customer-phone-error">Enter a valid phone number with 9 to 15 digits.</small>
                ) : (
                  <small className="field-help" id="customer-phone-help">Include your area code if it is an international number.</small>
                )}
              </label>
            </div>
          </div>
        );

      default:
        return <div className="booking-step-content" />;
    }
  }

  /**
   * Purpose: Renders the final review screen after the details pass local validation.
   * Why: The customer needs a clear end state and an honest explanation that this prototype did not create a real appointment.
   * Inputs/Props: Reads the chosen service, date, time, and customer details from local state.
   * Output/Returns: A confirmation panel containing the booking details and demo-only notice.
   */
  function renderConfirmation(): ReactElement {
    return (
      <div className="booking-confirmation" aria-live="polite">
        <div className="confirmation-icon"><CheckCircle2 size={34} strokeWidth={1.7} /></div>
        <span className="section-kicker">DEMO CONFIRMATION</span>
        <h2>Your booking details are ready.</h2>
        <p className="confirmation-intro">This is how a completed booking will look. No real appointment has been reserved.</p>

        <dl className="confirmation-details">
          <div><dt>Service</dt><dd>{selectedService?.name ?? "Not selected"}</dd></div>
          <div><dt>Date</dt><dd>{selectedDate ? formatBookingDate(selectedDate) : "Not selected"}</dd></div>
          <div><dt>Time</dt><dd>{selectedTime || "Not selected"}</dd></div>
          <div><dt>Name</dt><dd>{customerName.trim()}</dd></div>
          <div><dt>Phone</dt><dd>{customerPhone.trim()}</dd></div>
          <div><dt>Price</dt><dd>{selectedService ? formatKwacha(selectedService.price) : "—"}</dd></div>
        </dl>

        <div className="demo-confirmation-note">
          <strong>UI demo only</strong>
          <p>Your information has not been sent to the barber, no message has been sent, and this time has not been reserved.</p>
        </div>

        <button className="button button-primary confirmation-reset-button" type="button" onClick={handleStartAgain}>
          Start another booking <ArrowRight size={17} strokeWidth={1.9} />
        </button>
      </div>
    );
  }

  return (
    <main className="page-main booking-page">
      <div className="container booking-container">
        <div className="booking-page-heading">
          <span className="section-kicker">BOOK WITH IKONKUTZ</span>
          <h1>Make time for a fresh cut.</h1>
          <p>A few details, one simple booking flow.</p>
        </div>

        <div className="booking-progress" aria-label={`Step ${step} of 5: ${BOOKING_STEPS[step - 1]}`}>
          <div className="booking-progress-track"><span style={{ width: `${(step / BOOKING_STEPS.length) * 100}%` }} /></div>
          <div className="booking-progress-labels">
            {/* Maps all five stage names into the progress row; completed stages receive a check mark for quick orientation. */}
            {BOOKING_STEPS.map((label, index) => {
              const stageNumber = index + 1;
              const isComplete = stageNumber < step;
              const isCurrent = stageNumber === step;
              return (
                <div className={`progress-label${isCurrent ? " is-current" : ""}${isComplete ? " is-complete" : ""}`} key={label}>
                  {/* Finished stages use a check; the current and upcoming stages keep their step number. */}
                  <span>{isComplete ? <Check size={12} strokeWidth={2.5} /> : stageNumber}</span>
                  <small>{label}</small>
                </div>
              );
            })}
          </div>
        </div>

        <div className="booking-workspace">
          <div className="booking-form-panel">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                className="booking-step-transition"
                key={step}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Confirmation replaces the input form only after the fourth step has passed local validation. */}
                {step === 5 ? renderConfirmation() : (
                  <form className="booking-form" onSubmit={handleContinue} noValidate>
                    {renderStepContent()}
                    <div className="booking-form-actions">
                      {/* Back is available after the service stage so customers can correct an earlier choice. */}
                      {step > 1 ? (
                        <button className="button button-text" type="button" onClick={handleBack}>
                          <ArrowLeft size={17} strokeWidth={1.9} /> Back
                        </button>
                      ) : <span />}
                      {/* The button advances the current stage; on the details stage it performs validation and shows the demo confirmation. */}
                      <button className="button button-primary" type="submit" disabled={!canAdvance}>
                        {step === 4 ? "Confirm demo booking" : "Continue"}
                        <ArrowRight size={17} strokeWidth={1.9} />
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* The summary remains visible on wide screens and stacks below the form on mobile. */}
          {step !== 5 ? (
            <aside className="booking-summary" aria-label="Your booking summary">
              <span className="section-kicker">YOUR BOOKING</span>
              <h2>Looking good.</h2>
              <div className="summary-line">
                <span><Scissors size={16} strokeWidth={1.8} /> Service</span>
                <strong>{selectedService?.name ?? "Choose a service"}</strong>
              </div>
              <div className="summary-line">
                <span><Clock3 size={16} strokeWidth={1.8} /> Duration</span>
                <strong>{selectedService ? `${selectedService.durationMinutes} min` : "—"}</strong>
              </div>
              <div className="summary-line">
                <span>Date</span>
                <strong>{selectedDate ? formatBookingDate(selectedDate) : "Choose a date"}</strong>
              </div>
              <div className="summary-line">
                <span>Time</span>
                <strong>{selectedTime || "Choose a time"}</strong>
              </div>
              <div className="summary-total">
                <span>Estimated total</span>
                <strong>{selectedService ? formatKwacha(selectedService.price) : "—"}</strong>
              </div>
              <p className="summary-demo-note">Sample data only. Your choices are not sent or saved.</p>
              <Link className="summary-help-link" to="/services">Need to check the menu?</Link>
            </aside>
          ) : null}
        </div>
      </div>
    </main>
  );
}
