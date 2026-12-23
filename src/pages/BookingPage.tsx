/**
 * Purpose: Runs the complete five-stage customer booking experience against real Supabase data.
 * Why: Customers see the days the barber is free first, then pick a service and a real
 * available time, and only see a confirmation after the database has saved the booking.
 * Inputs/Props: Reads an optional serviceId query parameter and the customer's selections.
 * Output/Returns: Date -> Service -> Time -> Your details -> Confirmation.
 */

import { useEffect, useState } from "react";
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
  CalendarPlus,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Copy,
  MessageCircle,
  Scissors,
} from "lucide-react";

import { Link, useSearchParams } from "react-router-dom";

import { formatBookingDate, formatKwacha } from "@/data/demoData";

import { useAvailableSlots } from "@/hooks/useAvailableSlots";
import { useBookableDays } from "@/hooks/useBookableDays";
import { useCreateBooking } from "@/hooks/useCreateBooking";
import { useServices } from "@/hooks/useServices";
import { ScissorsLoader } from "@/ui/ScissorsLoader";
import { useBarberProfile } from "@/shared/BarberProfileProvider";

import { BARBER_IDENTITY } from "@/config/barber";
import {
  buildWhatsAppBookingLink,
  copyText,
  downloadIcs,
} from "@/lib/confirmationTools";

import type { BookableDay } from "@/lib/bookings";
import type { Service } from "@/lib/services";
import { usePageMeta } from "@/lib/usePageMeta";

/**
 * Purpose: Names each stage in the booking progress indicator.
 * Why: Visible stage labels help customers understand their progress.
 */
const BOOKING_STEPS = [
  "Date",
  "Service",
  "Time",
  "Your details",
  "Done",
] as const;

/**
 * Purpose: Builds the short labels shown on one date button.
 * Why: Dates now come from the database as "YYYY-MM-DD"; the buttons need a weekday, day number and month.
 * Inputs/Props: A "YYYY-MM-DD" date string.
 * Output/Returns: Weekday, day number, month and a full label for screen readers.
 */
function getDateLabels(isoDate: string) {
  // Noon avoids daylight-saving and timezone edge cases when parsing a bare date.
  const date = new Date(`${isoDate}T12:00:00`);

  return {
    weekday: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
    dayNumber: String(date.getDate()),
    month: new Intl.DateTimeFormat("en", { month: "short" }).format(date),
    full: formatBookingDate(isoDate),
  };
}

/**
 * Purpose: Adds minutes to an "HH:MM" time.
 * Why: Lets the summary show when an appointment would finish.
 * Inputs/Props: A start time such as "09:30" and a duration in minutes.
 * Output/Returns: The end time, such as "10:30".
 */
function addMinutes(time: string, minutes: number): string {
  const [hours, mins] = time.split(":").map(Number);
  const total = hours * 60 + mins + minutes;

  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * Purpose: Displays and manages the five-stage customer booking experience.
 * Why: A single route preserves customer selections as the booking interface changes.
 * Inputs/Props: Reads an optional serviceId from the URL.
 * Output/Returns: A responsive booking interface that creates a real booking.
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

  // Loads which of the next days are open, full or closed (decided by the database).
  const {
    days,
    loading: daysLoading,
    error: daysError,
    refresh: refreshDays,
  } = useBookableDays();

  // Tracks which booking stage is currently displayed.
  const [step, setStep] = useState(1);

  // Stores the selected date ("YYYY-MM-DD"); empty until the customer chooses one.
  const [selectedDate, setSelectedDate] = useState("");

  // Stores the selected service UUID.
  const [selectedServiceId, setSelectedServiceId] = useState("");

  // Stores the selected appointment time ("HH:MM").
  const [selectedTime, setSelectedTime] = useState("");

  // Stores the customer's name and phone number.
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  // Controls when validation messages become visible.
  const [showValidation, setShowValidation] = useState(false);

  // Confirmation helpers: copy feedback and the barber's WhatsApp number.
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const { profile } = useBarberProfile();

  // Real availability for the chosen service and date.
  const {
    slots,
    loading: slotsLoading,
    error: slotsError,
    refresh: refreshSlots,
  } = useAvailableSlots(selectedServiceId || null, selectedDate || null);

  // Creating the booking: blocks duplicate submits and holds the database result.
  const {
    submit,
    submitting,
    error: bookingError,
    confirmation,
    reset: resetBooking,
  } = useCreateBooking();

  /**
   * Purpose: Applies a service ID supplied through the URL.
   * Why: Customers selecting a service from the menu should see that service preselected.
   */
  useEffect(() => {
    // Wait until Supabase has finished retrieving the available services.
    if (servicesLoading) return;

    const serviceExists = services.some(
      (service) => service.id === serviceIdFromUrl,
    );

    if (serviceExists) {
      setSelectedServiceId(serviceIdFromUrl);
    }
  }, [serviceIdFromUrl, services, servicesLoading]);

  // Updates the browser tab title and description.
  usePageMeta(
    "Book an appointment | IkonKutz",
    "Pick a day, choose your service and book your haircut with IkonKutz in Riverside, Kitwe.",
  );

  /**
   * Purpose: Drops a chosen time that is no longer available.
   * Why: If someone else takes the slot while this customer is browsing, they must not continue with it.
   */
  useEffect(() => {
    if (!selectedTime || slotsLoading || slotsError) return;

    const stillFree = slots.some(
      (slot) => slot.time === selectedTime && slot.isAvailable,
    );

    if (!stillFree) {
      setSelectedTime("");
    }
  }, [slots, slotsLoading, slotsError, selectedTime]);

  /**
   * Purpose: Sends the customer to the right stage after a failed booking.
   * Why: Our database errors say exactly what went wrong, so we can fix the right choice
   * (e.g. "slot just taken" -> pick another time) instead of leaving them stuck.
   */
  useEffect(() => {
    if (!bookingError) return;

    switch (bookingError.code) {
      // Slot taken, outside hours, or not a valid time -> choose another time.
      case "IK005":
      case "IK006":
      case "IK007":
        setSelectedTime("");
        refreshSlots();
        setStep(3);
        break;

      // Service no longer available -> choose a service again.
      case "IK002":
        setSelectedServiceId("");
        setSelectedTime("");
        setStep(2);
        break;

      // Date not bookable any more (or time already passed) -> choose a date again.
      case "IK003":
      case "IK004":
        setSelectedDate("");
        setSelectedTime("");
        refreshDays();
        setStep(1);
        break;

      // Anything else (bad details, too many bookings, network): stay on the details stage.
      default:
        break;
    }
    // Only react when a NEW error arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingError]);

  // Retrieves the complete selected service record from Supabase data.
  const selectedService =
    services.find((service) => service.id === selectedServiceId) ?? null;

  // Finds the selected day so we can confirm it is genuinely open.
  const selectedDay: BookableDay | null =
    days.find((day) => day.date === selectedDate) ?? null;

  // True when at least one upcoming day can be booked.
  const hasOpenDays = days.some((day) => day.status === "open");

  // Removes non-digit characters for phone-number validation.
  const normalizedPhone = customerPhone.replace(/\D/g, "");

  // Keeps a leading + (international numbers) and drops spaces, dots and brackets before sending.
  const phoneToSend =
    (customerPhone.trim().startsWith("+") ? "+" : "") + normalizedPhone;

  // Validates the customer's name after they attempt to confirm.
  const nameIsInvalid = showValidation && customerName.trim().length < 2;

  // Validates the customer's phone number.
  const phoneIsInvalid =
    showValidation &&
    (normalizedPhone.length < 9 || normalizedPhone.length > 15);

  // Determines whether the customer can move forward from the current stage.
  const canAdvance =
    step === 1
      ? selectedDay?.status === "open"
      : step === 2
        ? Boolean(selectedService)
        : step === 3
          ? Boolean(selectedTime)
          : !submitting;

  /**
   * Purpose: Handles a customer selecting a date.
   * Why: A previously selected time must not carry over to another date.
   */
  function handleDateSelection(event: MouseEvent<HTMLButtonElement>): void {
    resetBooking();
    setSelectedDate(event.currentTarget.value);
    setSelectedTime("");
  }

  /**
   * Purpose: Handles a customer selecting a service.
   * Why: Available times depend on the service length, so the time is cleared.
   */
  function handleServiceSelection(event: MouseEvent<HTMLButtonElement>): void {
    resetBooking();
    setSelectedServiceId(event.currentTarget.value);
    setSelectedTime("");
  }

  /**
   * Purpose: Handles a customer selecting an available appointment time.
   */
  function handleTimeSelection(event: MouseEvent<HTMLButtonElement>): void {
    resetBooking();
    setSelectedTime(event.currentTarget.value);
  }

  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    setCustomerName(event.currentTarget.value);
  }

  function handlePhoneChange(event: ChangeEvent<HTMLInputElement>): void {
    setCustomerPhone(event.currentTarget.value);
  }

  /**
   * Purpose: Advances the booking flow, or creates the real booking on the last input stage.
   * Why: Each stage must be completed first, and the confirmation may only appear once
   * the database has confirmed the booking.
   */
  async function handleContinue(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    // Ignore Enter-key or double-tap while a booking request is running.
    if (submitting) return;

    if (step === 1 && selectedDay?.status !== "open") return;
    if (step === 2 && !selectedService) return;
    if (step === 3 && !selectedTime) return;

    if (step === 4) {
      setShowValidation(true);

      if (
        !selectedService ||
        !selectedDate ||
        !selectedTime ||
        customerName.trim().length < 2
      ) {
        return;
      }

      if (normalizedPhone.length < 9 || normalizedPhone.length > 15) {
        return;
      }

      // Ask the database to create the booking. Price, duration and end time
      // are calculated there, never in the browser.
      const result = await submit({
        serviceId: selectedService.id,
        date: selectedDate,
        time: selectedTime,
        customerName: customerName.trim(),
        customerPhone: phoneToSend,
      });

      // Only a saved booking reaches the confirmation screen.
      // On failure the effect above moves the customer to the right stage.
      if (result) {
        setStep(5);
      }

      return;
    }

    // Advances one stage without exceeding the fourth input stage.
    setStep((currentStep) => Math.min(currentStep + 1, 4));
  }

  /**
   * Purpose: Returns the customer to the previous booking stage.
   */
  function handleBack(): void {
    if (submitting) return;

    resetBooking();
    setShowValidation(false);
    setStep((currentStep) => Math.max(currentStep - 1, 1));
  }

  /**
   * Purpose: Copies the booking reference.
   * Why: Customers want to paste it into WhatsApp or save it. If the in-app
   * browser blocks copying, we say so and ask them to take a screenshot.
   */
  async function handleCopyReference(): Promise<void> {
    if (!confirmation) return;

    const ok = await copyText(confirmation.reference);
    setCopyState(ok ? "copied" : "failed");
    window.setTimeout(() => setCopyState("idle"), 2500);
  }

  /**
   * Purpose: Resets the booking flow after confirmation.
   * Why: Customers can make another booking without refreshing; dates are reloaded
   * so the day they just booked shows its up-to-date status.
   */
  function handleStartAgain(): void {
    resetBooking();
    refreshDays();
    setSelectedServiceId("");
    setSelectedDate("");
    setSelectedTime("");
    setCustomerName("");
    setCustomerPhone("");
    setShowValidation(false);
    setCopyState("idle");
    setStep(1);
  }

  // Friendly error box shown above the current stage when a booking attempt fails.
  const errorNotice = bookingError ? (
    <div className="booking-error" role="alert">
      <CircleAlert size={18} strokeWidth={1.9} aria-hidden="true" />
      <p>{bookingError.message}</p>
    </div>
  ) : null;

  /**
   * Purpose: Renders the content belonging to the current booking stage.
   */
  function renderStepContent(): ReactElement {
    switch (step) {
      case 1:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 1</span>
              <h2>Choose a date</h2>
              <p>
                Pick a day when the barber is free. Days that are closed
                or fully booked are greyed out.
              </p>
            </div>

            {daysLoading ? (
              <ScissorsLoader label="Loading dates..." />
            ) : daysError ? (
              <>
                <p className="booking-helper-text">{daysError}</p>
                <button
                  className="button button-text"
                  type="button"
                  onClick={refreshDays}
                >
                  Try again
                </button>
              </>
            ) : !hasOpenDays ? (
              <p className="booking-helper-text">
                There are no open days right now. Please check back soon.
              </p>
            ) : (
              <>
                <div
                  className="date-choice-grid"
                  role="group"
                  aria-label="Booking dates"
                >
                  {days.map((day) => {
                    const labels = getDateLabels(day.date);
                    const isOpen = day.status === "open";
                    const isSelected = selectedDate === day.date;

                    return (
                      <button
                        className={`date-choice${isSelected ? " is-selected" : ""}${isOpen ? "" : " is-unavailable"}`}
                        key={day.date}
                        type="button"
                        value={day.date}
                        onClick={handleDateSelection}
                        disabled={!isOpen}
                        aria-pressed={isSelected}
                        aria-label={`${labels.full}, ${
                          isOpen
                            ? "available"
                            : day.status === "full"
                              ? "fully booked"
                              : "closed"
                        }`}
                      >
                        <span>{labels.weekday}</span>
                        <strong>{labels.dayNumber}</strong>
                        <small>
                          {isOpen
                            ? labels.month
                            : day.status === "full"
                              ? "Full"
                              : "Closed"}
                        </small>
                      </button>
                    );
                  })}
                </div>

                <p className="booking-helper-text">
                  {selectedDate
                    ? `Selected date: ${formatBookingDate(selectedDate)}.`
                    : "Choose a day to continue."}
                </p>

                <div className="slot-legend" aria-label="Date legend">
                  <span>
                    <i className="legend-dot available-dot" />
                    Open
                  </span>

                  <span>
                    <i className="legend-dot selected-dot" />
                    Selected
                  </span>

                  <span>
                    <i className="legend-dot booked-dot" />
                    Closed or full
                  </span>
                </div>
              </>
            )}
          </div>
        );

      case 2:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 2</span>
              <h2>Choose your service</h2>
              <p>Pick the cut or grooming service you would like.</p>
            </div>

            <div className="service-choice-list">
              {services.map((service: Service) => {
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
                    <span
                      className="service-choice-indicator"
                      aria-hidden="true"
                    >
                      {isSelected ? <Check size={16} strokeWidth={2.2} /> : null}
                    </span>

                    <span className="service-choice-copy">
                      <strong>{service.name}</strong>
                      <small>
                        {service.duration_minutes} minutes
                        {service.description ? ` · ${service.description}` : ""}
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

      case 3:
        return (
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">STEP 3</span>
              <h2>Pick a time</h2>
              <p>
                Times for {selectedDate ? formatBookingDate(selectedDate) : "your day"}.
                Booked times stay visible so you can see the day's
                availability.
              </p>
            </div>

            {slotsLoading ? (
              <ScissorsLoader label="Loading times..." />
            ) : slotsError ? (
              <>
                <p className="booking-helper-text">{slotsError}</p>
                <button
                  className="button button-text"
                  type="button"
                  onClick={refreshSlots}
                >
                  Try again
                </button>
              </>
            ) : slots.length === 0 ? (
              <p className="booking-helper-text">
                No times are available for this day. Please go back and
                choose another date.
              </p>
            ) : (
              <>
                <div
                  className="time-slot-grid"
                  role="group"
                  aria-label="Appointment times"
                >
                  {slots.map((slot) => {
                    const isBooked = !slot.isAvailable;
                    const isSelected = selectedTime === slot.time;

                    return (
                      <button
                        className={`time-slot${isBooked ? " is-booked" : ""}${isSelected ? " is-selected" : ""}`}
                        key={slot.time}
                        type="button"
                        value={slot.time}
                        onClick={handleTimeSelection}
                        disabled={isBooked}
                        aria-pressed={isSelected}
                        aria-label={
                          isBooked
                            ? `${slot.time}, booked`
                            : `${slot.time}, available`
                        }
                      >
                        <span className="time-slot-time">{slot.time}</span>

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
                  {selectedTime && selectedService
                    ? `Selected time: ${selectedTime} to ${addMinutes(selectedTime, selectedService.duration_minutes)}.`
                    : "Choose an available time to continue."}
                </p>

                <div className="slot-legend" aria-label="Time slot legend">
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
              </>
            )}
          </div>
        );

      case 4:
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
                  onChange={handleNameChange}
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
                  onChange={handlePhoneChange}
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

      default:
        return <div className="booking-step-content" />;
    }
  }

  /**
   * Purpose: Renders the real confirmation.
   * Why: Everything shown here comes back from the database, so the customer sees
   * exactly what was saved. This is only rendered after a successful booking.
   */
  function renderConfirmation(): ReactElement | null {
    if (!confirmation) return null;

    // Uses the number saved in admin profile settings, else the built-in default.
    const whatsAppLink = buildWhatsAppBookingLink(
      profile.whatsapp_phone ?? BARBER_IDENTITY.defaultWhatsApp,
      confirmation,
      customerName.trim(),
    );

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
          {whatsAppLink ? (
            <a
              className="button button-primary"
              href={whatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={17} strokeWidth={1.9} />
              Message the barber on WhatsApp
            </a>
          ) : null}

          <div className="confirmation-actions-row">
            <button
              className="button button-outline"
              type="button"
              onClick={handleCopyReference}
            >
              <Copy size={16} strokeWidth={1.9} />
              {copyState === "copied" ? "Copied" : "Copy reference"}
            </button>

            <button
              className="button button-outline"
              type="button"
              onClick={() =>
                downloadIcs(confirmation, BARBER_IDENTITY.location)
              }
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
          <ScissorsLoader size="large" label="Loading available services..." />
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
            <span className="section-kicker">BOOK WITH IKONKUTZ</span>
            <h1>We couldn't load the services.</h1>
            <p>Please try again shortly.</p>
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
            <span className="section-kicker">BOOK WITH IKONKUTZ</span>
            <h1>No services available right now.</h1>
            <p>Please check back later.</p>
          </div>
        </div>
      </main>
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
                    {errorNotice}

                    {renderStepContent()}

                    <div className="booking-form-actions">
                      {step > 1 ? (
                        <button
                          className="button button-text"
                          type="button"
                          onClick={handleBack}
                          disabled={submitting}
                        >
                          <ArrowLeft size={17} strokeWidth={1.9} />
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
                          ? submitting
                            ? "Booking..."
                            : "Confirm booking"
                          : "Continue"}

                        {submitting ? (
                          <ScissorsLoader size="small" label="Booking" inline />
                        ) : (
                          <ArrowRight size={17} strokeWidth={1.9} />
                        )}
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
          ) : null}
        </div>
      </div>
    </main>
  );
}
