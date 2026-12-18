/**
 * Purpose: Runs the complete five-stage customer booking experience using Supabase services and local booking state.
 * Why: Customers should select from the barber's current active services while retaining the existing booking interface.
 * Inputs/Props: Reads an optional serviceId query parameter and customer selections made throughout the booking flow.
 * Output/Returns: A service, date, time, customer-details, and demo-confirmation flow.
 */

import { useEffect, useMemo, useState } from "react";
import type {
  ChangeEvent,
  FormEvent,
  MouseEvent,
  ReactElement,
} from "react";

import { AnimatePresence, motion } from "motion/react";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Scissors,
} from "lucide-react";

import { Link, useSearchParams } from "react-router-dom";

import {
  BOOKING_TIME_SLOTS,
  formatBookingDate,
  formatKwacha,
  getDemoBookedTimes,
  getNextSevenDates,
} from "@/data/demoData";

import type { BookingDateOption } from "@/data/demoData";

import { useServices } from "@/hooks/useServices";
import type { Service } from "@/lib/services";

/**
 * Purpose: Names each stage in the booking progress indicator.
 * Why: Visible stage labels help customers understand their progress.
 * Inputs/Props: No runtime input.
 * Output/Returns: Five labels matching the booking stages.
 */
const BOOKING_STEPS = [
  "Service",
  "Date",
  "Time",
  "Your details",
  "Done",
] as const;

/**
 * Purpose: Displays and manages the five-stage customer booking experience.
 * Why: A single route preserves customer selections as the booking interface changes.
 * Inputs/Props: Reads an optional serviceId from the URL.
 * Output/Returns: A responsive booking interface with a demo confirmation screen.
 */
export function BookingPage() {
  const [searchParams] = useSearchParams();

  // Reads the service UUID supplied by the services menu.
  const serviceIdFromUrl = searchParams.get("serviceId") ?? "";

  // Loads the same active services used by the public services menu.
  const {
    services,
    loading: servicesLoading,
    error: servicesError,
  } = useServices();

  // Creates the next-seven-days options once per page visit.
  const dateOptions = useMemo(() => getNextSevenDates(), []);

  // Stores the selected service UUID.
  const [selectedServiceId, setSelectedServiceId] = useState("");

  // Tracks which booking stage is currently displayed.
  const [step, setStep] = useState(1);

  // Selects today by default.
  const [selectedDate, setSelectedDate] = useState(
    dateOptions[0]?.isoDate ?? "",
  );

  // Stores the selected appointment time.
  const [selectedTime, setSelectedTime] = useState("");

  // Stores the customer's name.
  const [customerName, setCustomerName] = useState("");

  // Stores the customer's phone number.
  const [customerPhone, setCustomerPhone] = useState("");

  // Controls when validation messages become visible.
  const [showValidation, setShowValidation] = useState(false);

  /**
   * Purpose: Applies a service ID supplied through the URL.
   * Why: Customers selecting a service from the menu should see that service preselected.
   * Inputs/Props: The current serviceId query parameter and loaded service records.
   * Output/Returns: Updates selectedServiceId when the supplied ID exists.
   */
  useEffect(() => {
    // Wait until Supabase has finished retrieving the available services.
    if (servicesLoading) return;

    // Only preselect an ID that belongs to an active service.
    const serviceExists = services.some(
      (service) => service.id === serviceIdFromUrl,
    );

    if (serviceExists) {
      setSelectedServiceId(serviceIdFromUrl);
    }
  }, [serviceIdFromUrl, services, servicesLoading]);

  // Updates the browser tab title.
  useEffect(() => {
    document.title = "Book an appointment | IkonKutz";
  }, []);

  // Retrieves the complete selected service record from Supabase data.
  const selectedService =
    services.find((service) => service.id === selectedServiceId) ?? null;

  // Finds the selected date and its corresponding sample availability offset.
  const selectedDateOption =
    dateOptions.find((date) => date.isoDate === selectedDate) ??
    dateOptions[0];

  // Stores booked times in a Set for efficient availability checks.
  const bookedTimes = useMemo(
    () =>
      new Set(
        getDemoBookedTimes(selectedDateOption?.dayOffset ?? 0),
      ),
    [selectedDateOption?.dayOffset],
  );

  // Removes non-digit characters for phone-number validation.
  const normalizedPhone = customerPhone.replace(/\D/g, "");

  // Validates the customer's name after they attempt to confirm.
  const nameIsInvalid =
    showValidation && customerName.trim().length < 2;

  // Validates the customer's phone number.
  const phoneIsInvalid =
    showValidation &&
    (normalizedPhone.length < 9 || normalizedPhone.length > 15);

  // Determines whether the customer can move forward from the current stage.
  const canAdvance =
    step === 1
      ? Boolean(selectedService)
      : step === 2
        ? Boolean(selectedDate)
        : step === 3
          ? Boolean(selectedTime)
          : true;

  /**
   * Purpose: Handles a customer selecting a service.
   * Why: The selected service supplies the price and duration throughout the booking flow.
   * Inputs/Props: A click event from a service-selection button.
   * Output/Returns: Updates the selected service UUID.
   */
  function handleServiceSelection(
    event: MouseEvent<HTMLButtonElement>,
  ): void {
    setSelectedServiceId(event.currentTarget.value);
  }

  /**
   * Purpose: Handles a customer selecting a booking date.
   * Why: A previously selected time must not carry over to another date.
   * Inputs/Props: A click event containing the selected date.
   * Output/Returns: Updates the date and clears the selected time.
   */
  function handleDateSelection(
    event: MouseEvent<HTMLButtonElement>,
  ): void {
    setSelectedDate(event.currentTarget.value);
    setSelectedTime("");
  }

  /**
   * Purpose: Handles a customer selecting an available appointment time.
   * Why: The chosen time is required for the booking summary.
   * Inputs/Props: A click event containing the selected time.
   * Output/Returns: Updates selectedTime.
   */
  function handleTimeSelection(
    event: MouseEvent<HTMLButtonElement>,
  ): void {
    setSelectedTime(event.currentTarget.value);
  }

  /**
   * Purpose: Stores changes to the customer's name.
   * Why: The booking needs to identify the customer.
   * Inputs/Props: A change event from the name input.
   * Output/Returns: Updates customerName.
   */
  function handleNameChange(
    event: ChangeEvent<HTMLInputElement>,
  ): void {
    setCustomerName(event.currentTarget.value);
  }

  /**
   * Purpose: Stores changes to the customer's phone number.
   * Why: The barber will need contact details when real bookings are implemented.
   * Inputs/Props: A change event from the telephone input.
   * Output/Returns: Updates customerPhone.
   */
  function handlePhoneChange(
    event: ChangeEvent<HTMLInputElement>,
  ): void {
    setCustomerPhone(event.currentTarget.value);
  }

  /**
   * Purpose: Advances the booking flow or displays the demo confirmation.
   * Why: Each stage must be completed before the customer can proceed.
   * Inputs/Props: A form-submit event.
   * Output/Returns: Updates the current booking stage.
   */
  function handleContinue(
    event: FormEvent<HTMLFormElement>,
  ): void {
    event.preventDefault();

    // Prevents proceeding without selecting a service.
    if (step === 1 && !selectedService) return;

    // Prevents proceeding without selecting a date.
    if (step === 2 && !selectedDate) return;

    // Prevents proceeding without selecting a time.
    if (step === 3 && !selectedTime) return;

    if (step === 4) {
      setShowValidation(true);

      // Checks that all required booking information is present.
      if (
        !selectedService ||
        !selectedDate ||
        !selectedTime ||
        customerName.trim().length < 2
      ) {
        return;
      }

      // Checks that the phone number has an acceptable number of digits.
      if (
        normalizedPhone.length < 9 ||
        normalizedPhone.length > 15
      ) {
        return;
      }

      // Shows the local demo confirmation.
      // No appointment is actually created or reserved.
      setStep(5);

      return;
    }

    // Advances one stage without exceeding the fourth input stage.
    setStep((currentStep) =>
      Math.min(currentStep + 1, 4),
    );
  }

  /**
   * Purpose: Returns the customer to the previous booking stage.
   * Why: Customers should be able to correct their earlier selections.
   * Inputs/Props: No arguments.
   * Output/Returns: Decreases the current stage.
   */
  function handleBack(): void {
    setShowValidation(false);

    setStep((currentStep) =>
      Math.max(currentStep - 1, 1),
    );
  }

  /**
   * Purpose: Resets the booking flow after confirmation.
   * Why: Customers can try another booking without refreshing the browser.
   * Inputs/Props: No arguments.
   * Output/Returns: Clears the selections and returns to stage one.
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
   * Purpose: Renders the content belonging to the current booking stage.
   * Why: Each stage has different controls but shares the same booking state.
   * Inputs/Props: Reads the current selections and stage.
   * Output/Returns: The content for stages one through four.
   */
  function renderStepContent(): ReactElement {
    switch (step) {
      case 1:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 1</span>
              <h2>Choose your service</h2>
              <p>
                Pick the cut or grooming service you would like.
              </p>
            </div>

            <div className="service-choice-list">
              {services.map((service: Service) => {
                const isSelected =
                  selectedServiceId === service.id;

                return (
                  <button
                    className={`service-choice${isSelected ? " is-selected" : ""}`}
                    key={service.id}
                    type="button"
                    value={service.id}
                    onClick={handleServiceSelection}
                    aria-pressed={isSelected}
                  >
                    <span
                      className="service-choice-indicator"
                      aria-hidden="true"
                    >
                      {isSelected ? (
                        <Check size={16} strokeWidth={2.2} />
                      ) : null}
                    </span>

                    <span className="service-choice-copy">
                      <strong>{service.name}</strong>
                      <small>
                        {service.duration_minutes} minutes
                        {" · "}
                        {service.description}
                      </small>
                    </span>

                    <strong className="service-choice-price">
                      {formatKwacha(service.price)}
                    </strong>
                  </button>
                );
              })}
            </div>

            <p className="booking-helper-text">
              Select one service to continue.
            </p>
          </div>
        );

      case 2:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 2</span>
              <h2>Choose a date</h2>
              <p>
                Choose a day in the next seven days.
              </p>
            </div>

            <div
              className="date-choice-grid"
              role="group"
              aria-label="Available booking dates"
            >
              {dateOptions.map((date: BookingDateOption) => {
                const isSelected =
                  selectedDate === date.isoDate;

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

            <p className="booking-helper-text">
              Selected date:{" "}
              {selectedDateOption?.fullLabel ?? "Choose a date"}.
            </p>
          </div>
        );

      case 3:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 3</span>
              <h2>Pick a time</h2>
              <p>
                Booked times stay visible so you can see the day's
                availability.
              </p>
            </div>

            <div
              className="time-slot-grid"
              role="group"
              aria-label="Appointment times"
            >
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
                    aria-label={
                      isBooked
                        ? `${time}, booked`
                        : `${time}, available`
                    }
                  >
                    <span className="time-slot-time">
                      {time}
                    </span>

                    <small>
                      {isBooked
                        ? "Booked"
                        : isSelected
                          ? "Selected"
                          : "Available"}
                    </small>
                  </button>
                );
              })}
            </div>

            <p className="booking-helper-text">
              {selectedTime
                ? `Selected time: ${selectedTime}.`
                : "Choose an available time to continue."}
            </p>

            <div
              className="slot-legend"
              aria-label="Time slot legend"
            >
              <span>
                <i className="legend-dot available-dot" />
                Available
              </span>

              <span>
                <i className="legend-dot selected-dot" />
                Selected
              </span>

              <span>
                <i className="legend-dot booked-dot" />
                Booked
              </span>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 4</span>
              <h2>Your details</h2>
              <p>
                Share your name and phone number so the barber
                knows who the booking is for.
              </p>
            </div>

            <div className="booking-fields">
              <label
                className="booking-field"
                htmlFor="customer-name"
              >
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
                  aria-describedby={
                    nameIsInvalid
                      ? "customer-name-error"
                      : undefined
                  }
                />

                {nameIsInvalid ? (
                  <small
                    className="field-error"
                    id="customer-name-error"
                  >
                    Enter your name so the barber can identify
                    your booking.
                  </small>
                ) : null}
              </label>

              <label
                className="booking-field"
                htmlFor="customer-phone"
              >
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
                  aria-describedby={
                    phoneIsInvalid
                      ? "customer-phone-error"
                      : "customer-phone-help"
                  }
                />

                {phoneIsInvalid ? (
                  <small
                    className="field-error"
                    id="customer-phone-error"
                  >
                    Enter a valid phone number with 9 to 15 digits.
                  </small>
                ) : (
                  <small
                    className="field-help"
                    id="customer-phone-help"
                  >
                    Include your area code if it is an international
                    number.
                  </small>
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
   * Purpose: Renders the final demo confirmation.
   * Why: Customers should review their selections and understand that no real booking was created.
   * Inputs/Props: Reads the selected service, date, time, and customer details.
   * Output/Returns: A confirmation panel.
   */
  function renderConfirmation(): ReactElement {
    return (
      <div className="booking-confirmation" aria-live="polite">
        <div className="confirmation-icon">
          <CheckCircle2 size={34} strokeWidth={1.7} />
        </div>

        <span className="section-kicker">
          DEMO CONFIRMATION
        </span>

        <h2>Your booking details are ready.</h2>

        <p className="confirmation-intro">
          This is how a completed booking will look. No real
          appointment has been reserved.
        </p>

        <dl className="confirmation-details">
          <div>
            <dt>Service</dt>
            <dd>{selectedService?.name ?? "Not selected"}</dd>
          </div>

          <div>
            <dt>Date</dt>
            <dd>
              {selectedDate
                ? formatBookingDate(selectedDate)
                : "Not selected"}
            </dd>
          </div>

          <div>
            <dt>Time</dt>
            <dd>{selectedTime || "Not selected"}</dd>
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
            <dd>
              {selectedService
                ? formatKwacha(selectedService.price)
                : "—"}
            </dd>
          </div>
        </dl>

        <div className="demo-confirmation-note">
          <strong>UI demo only</strong>

          <p>
            Your information has not been sent to the barber, no
            message has been sent, and this time has not been reserved.
          </p>
        </div>

        <button
          className="button button-primary confirmation-reset-button"
          type="button"
          onClick={handleStartAgain}
        >
          Start another booking
          <ArrowRight size={17} strokeWidth={1.9} />
        </button>
      </div>
    );
  }

  // Shows a loading state while the service list is being retrieved.
  if (servicesLoading) {
    return (
      <main className="page-main booking-page">
        <div className="container booking-container">
          <p className="booking-helper-text">
            Loading available services...
          </p>
        </div>
      </main>
    );
  }

  // Shows a clear error if Supabase cannot provide the service list.
  if (servicesError) {
    return (
      <main className="page-main booking-page">
        <div className="container booking-container">
          <div className="booking-step-heading">
            <span className="section-kicker">
              BOOK WITH IKONKUTZ
            </span>

            <h1>We couldn't load the services.</h1>

            <p>
              Please try again shortly.
            </p>
          </div>
        </div>
      </main>
    );
  }

  // Prevents customers from starting a booking when there are no active services.
  if (services.length === 0) {
    return (
      <main className="page-main booking-page">
        <div className="container booking-container">
          <div className="booking-step-heading">
            <span className="section-kicker">
              BOOK WITH IKONKUTZ
            </span>

            <h1>No services available right now.</h1>

            <p>
              Please check back later.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-main booking-page">
      <div className="container booking-container">
        <div className="booking-page-heading">
          <span className="section-kicker">
            BOOK WITH IKONKUTZ
          </span>

          <h1>Make time for a fresh cut.</h1>

          <p>
            A few details, one simple booking flow.
          </p>
        </div>

        <div
          className="booking-progress"
          aria-label={`Step ${step} of 5: ${BOOKING_STEPS[step - 1]}`}
        >
          <div className="booking-progress-track">
            <span
              style={{
                width: `${(step / BOOKING_STEPS.length) * 100}%`,
              }}
            />
          </div>

          <div className="booking-progress-labels">
            {BOOKING_STEPS.map((label, index) => {
              const stageNumber = index + 1;
              const isComplete = stageNumber < step;
              const isCurrent = stageNumber === step;

              return (
                <div
                  className={`progress-label${isCurrent ? " is-current" : ""}${isComplete ? " is-complete" : ""}`}
                  key={label}
                >
                  <span>
                    {isComplete ? (
                      <Check size={12} strokeWidth={2.5} />
                    ) : (
                      stageNumber
                    )}
                  </span>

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
                transition={{
                  duration: 0.22,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {step === 5 ? (
                  renderConfirmation()
                ) : (
                  <form
                    className="booking-form"
                    onSubmit={handleContinue}
                    noValidate
                  >
                    {renderStepContent()}

                    <div className="booking-form-actions">
                      {step > 1 ? (
                        <button
                          className="button button-text"
                          type="button"
                          onClick={handleBack}
                        >
                          <ArrowLeft
                            size={17}
                            strokeWidth={1.9}
                          />
                          Back
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        className="button button-primary"
                        type="submit"
                        disabled={!canAdvance}
                      >
                        {step === 4
                          ? "Confirm demo booking"
                          : "Continue"}

                        <ArrowRight
                          size={17}
                          strokeWidth={1.9}
                        />
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {step !== 5 ? (
            <aside
              className="booking-summary"
              aria-label="Your booking summary"
            >
              <span className="section-kicker">
                YOUR BOOKING
              </span>

              <h2>Looking good.</h2>

              <div className="summary-line">
                <span>
                  <Scissors size={16} strokeWidth={1.8} />
                  Service
                </span>

                <strong>
                  {selectedService?.name ?? "Choose a service"}
                </strong>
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
                <span>Date</span>

                <strong>
                  {selectedDate
                    ? formatBookingDate(selectedDate)
                    : "Choose a date"}
                </strong>
              </div>

              <div className="summary-line">
                <span>Time</span>

                <strong>
                  {selectedTime || "Choose a time"}
                </strong>
              </div>

              <div className="summary-total">
                <span>Estimated total</span>

                <strong>
                  {selectedService
                    ? formatKwacha(selectedService.price)
                    : "—"}
                </strong>
              </div>

              <p className="summary-demo-note">
                Sample availability only. Your choices are not saved.
              </p>

              <Link
                className="summary-help-link"
                to="/services"
              >
                Need to check the menu?
              </Link>
            </aside>
          ) : null}
        </div>
      </div>
    </main>
  );
}