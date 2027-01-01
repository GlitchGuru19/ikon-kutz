import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, MouseEvent } from "react";

import { useAvailableSlots } from "@/hooks/useAvailableSlots";
import { useBookableDays } from "@/hooks/useBookableDays";
import { useCreateBooking } from "@/hooks/useCreateBooking";
import { useServices } from "@/hooks/useServices";
import { track } from "@/lib/analytics";
import { copyText } from "@/lib/confirmationTools";
import type { BookableDay } from "@/lib/bookings";

/**
 * Purpose: Owns the state and interactions for the customer booking flow.
 * Why: Keeps the page focused on layout while preserving the existing booking behaviour.
 * Inputs/Props: The optional service ID supplied through the booking URL.
 * Output/Returns: Booking data, loading state, navigation state and event handlers.
 */
export function useBookingFlow(serviceIdFromUrl: string) {
  const {
    services,
    loading: servicesLoading,
    error: servicesError,
  } = useServices();

  const {
    days,
    loading: daysLoading,
    error: daysError,
    refresh: refreshDays,
  } = useBookableDays();

  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [showValidation, setShowValidation] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const {
    slots,
    loading: slotsLoading,
    error: slotsError,
    refresh: refreshSlots,
  } = useAvailableSlots(selectedServiceId || null, selectedDate || null);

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

  // Anonymous funnel count: which stage customers reach.
  useEffect(() => {
    track("booking_step_reached", { step });
  }, [step]);

  /**
   * Purpose: Sends the customer to the right stage after a failed booking.
   * Why: Our database errors say exactly what went wrong, so we can fix the right choice
   * (e.g. "slot just taken" -> pick another time) instead of leaving them stuck.
   */
  useEffect(() => {
    if (!bookingError) return;

    track("booking_failed", { code: bookingError.code ?? "unknown" });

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

  const selectedService =
    services.find((service) => service.id === selectedServiceId) ?? null;
  const selectedDay: BookableDay | null =
    days.find((day) => day.date === selectedDate) ?? null;
  const hasOpenDays = days.some((day) => day.status === "open");
  const normalizedPhone = customerPhone.replace(/\D/g, "");
  const phoneToSend =
    (customerPhone.trim().startsWith("+") ? "+" : "") + normalizedPhone;
  const nameIsInvalid = showValidation && customerName.trim().length < 2;
  const phoneIsInvalid =
    showValidation &&
    (normalizedPhone.length < 9 || normalizedPhone.length > 15);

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
        track("booking_confirmed", { service: selectedService.name });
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
    if (ok) track("reference_copied", {});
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

  return {
    services,
    servicesLoading,
    servicesError,
    days,
    daysLoading,
    daysError,
    refreshDays,
    step,
    selectedDate,
    selectedServiceId,
    selectedTime,
    customerName,
    customerPhone,
    showValidation,
    copyState,
    slots,
    slotsLoading,
    slotsError,
    refreshSlots,
    submitting,
    bookingError,
    confirmation,
    selectedService,
    hasOpenDays,
    nameIsInvalid,
    phoneIsInvalid,
    canAdvance,
    handleDateSelection,
    handleServiceSelection,
    handleTimeSelection,
    handleNameChange,
    handlePhoneChange,
    handleContinue,
    handleBack,
    handleCopyReference,
    handleStartAgain,
  };
}
