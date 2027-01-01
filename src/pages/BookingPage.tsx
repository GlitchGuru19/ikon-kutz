/**
 * Purpose: Runs the complete five-stage customer booking experience against real Supabase data.
 * Why: Customers see the days the barber is free first, then pick a service and a real
 * available time, and only see a confirmation after the database has saved the booking.
 * Inputs/Props: Reads an optional serviceId query parameter and the customer's selections.
 * Output/Returns: Date -> Service -> Time -> Your details -> Confirmation.
 */

import { AnimatePresence, m } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { ScissorsLoader } from "@/ui/ScissorsLoader";
import { usePageMeta } from "@/lib/usePageMeta";

import { BookingConfirmation } from "./booking/BookingConfirmation";
import { BookingErrorNotice } from "./booking/BookingErrorNotice";
import { BookingProgress } from "./booking/BookingProgress";
import { BookingSummary } from "./booking/BookingSummary";
import { DateStep } from "./booking/DateStep";
import { DetailsStep } from "./booking/DetailsStep";
import { ServiceStep } from "./booking/ServiceStep";
import { TimeStep } from "./booking/TimeStep";
import { useBookingFlow } from "./booking/useBookingFlow";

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
  const flow = useBookingFlow(serviceIdFromUrl);

  // Updates the browser tab title and description.
  usePageMeta(
    "Book an appointment | IkonKutz",
    "Pick a day, choose your service and book your haircut with IkonKutz in Riverside, Kitwe.",
  );

  // Shows a loading state while the service list is being retrieved.
  if (flow.servicesLoading) {
    return (
      <main className="page-main booking-page">
        <div className="container booking-container">
          <ScissorsLoader size="large" label="Loading available services..." />
        </div>
      </main>
    );
  }

  // Shows a clear error if Supabase cannot provide the service list.
  if (flow.servicesError) {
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
  if (flow.services.length === 0) {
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

        <BookingProgress step={flow.step} />

        <div className="booking-workspace">
          <div className="booking-form-panel">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                className="booking-step-transition"
                key={flow.step}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{
                  duration: 0.22,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {flow.step === 5 ? (
                  flow.confirmation ? (
                    <BookingConfirmation
                      confirmation={flow.confirmation}
                      customerName={flow.customerName}
                      customerPhone={flow.customerPhone}
                      copyState={flow.copyState}
                      onCopyReference={flow.handleCopyReference}
                      onStartAgain={flow.handleStartAgain}
                    />
                  ) : (
                    null
                  )
                ) : (
                  <form
                    className="booking-form"
                    onSubmit={flow.handleContinue}
                    noValidate
                  >
                    {flow.bookingError ? (
                      <BookingErrorNotice message={flow.bookingError.message} />
                    ) : null}

                    {flow.step === 1 ? (
                      <DateStep
                        days={flow.days}
                        daysLoading={flow.daysLoading}
                        daysError={flow.daysError}
                        hasOpenDays={flow.hasOpenDays}
                        selectedDate={flow.selectedDate}
                        onDateSelection={flow.handleDateSelection}
                        onRefresh={flow.refreshDays}
                      />
                    ) : flow.step === 2 ? (
                      <ServiceStep
                        services={flow.services}
                        selectedServiceId={flow.selectedServiceId}
                        onServiceSelection={flow.handleServiceSelection}
                      />
                    ) : flow.step === 3 ? (
                      <TimeStep
                        slots={flow.slots}
                        slotsLoading={flow.slotsLoading}
                        slotsError={flow.slotsError}
                        selectedDate={flow.selectedDate}
                        selectedTime={flow.selectedTime}
                        selectedService={flow.selectedService}
                        onTimeSelection={flow.handleTimeSelection}
                        onRefresh={flow.refreshSlots}
                      />
                    ) : (
                      <DetailsStep
                        customerName={flow.customerName}
                        customerPhone={flow.customerPhone}
                        nameIsInvalid={flow.nameIsInvalid}
                        phoneIsInvalid={flow.phoneIsInvalid}
                        submitting={flow.submitting}
                        onNameChange={flow.handleNameChange}
                        onPhoneChange={flow.handlePhoneChange}
                      />
                    )}

                    <div className="booking-form-actions">
                      {flow.step > 1 ? (
                        <button
                          className="button button-text"
                          type="button"
                          onClick={flow.handleBack}
                          disabled={flow.submitting}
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
                        disabled={!flow.canAdvance}
                      >
                        {flow.step === 4
                          ? flow.submitting
                            ? "Booking..."
                            : "Confirm booking"
                          : "Continue"}

                        {flow.submitting ? (
                          <ScissorsLoader size="small" label="Booking" inline />
                        ) : (
                          <ArrowRight size={17} strokeWidth={1.9} />
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </m.div>
            </AnimatePresence>
          </div>

          {flow.step !== 5 ? (
            <BookingSummary
              selectedDate={flow.selectedDate}
              selectedService={flow.selectedService}
              selectedTime={flow.selectedTime}
            />
          ) : null}
        </div>
      </div>
    </main>
  );
}
