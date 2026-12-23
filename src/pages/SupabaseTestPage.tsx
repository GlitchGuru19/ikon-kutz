/**
 * Purpose: TEMPORARY developer page for checking the Supabase booking functions.
 * Why: Shows the same dates-first flow and styling as /book on a single screen, with
 * a button that creates a real TEST booking so each database function can be verified.
 * Remove this page (and its route in router.tsx) before launch.
 */

import { useState } from "react";
import { Check, CircleAlert } from "lucide-react";

import { formatBookingDate, formatKwacha } from "@/data/demoData";
import { useAvailableSlots } from "@/hooks/useAvailableSlots";
import { useBookableDays } from "@/hooks/useBookableDays";
import { useCreateBooking } from "@/hooks/useCreateBooking";
import { useServices } from "@/hooks/useServices";

export default function SupabaseTestPage() {
  const { services, loading: servicesLoading, error: servicesError } = useServices();
  const { days, loading: daysLoading, error: daysError, refresh: refreshDays } =
    useBookableDays();

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const { slots, loading: slotsLoading, error: slotsError, refresh: refreshSlots } =
    useAvailableSlots(selectedServiceId || null, selectedDate || null);

  const { submit, submitting, error, confirmation, reset } = useCreateBooking();

  // Creates a real TEST booking using fixed fake customer details.
  async function handleCreateTestBooking() {
    if (!selectedServiceId || !selectedDate || !selectedTime) return;

    await submit({
      serviceId: selectedServiceId,
      date: selectedDate,
      time: selectedTime,
      customerName: "Test Customer",
      customerPhone: "0971234567",
    });

    // Reload everything so the new booking shows up in times and day status.
    setSelectedTime("");
    refreshSlots();
    refreshDays();
  }

  if (servicesLoading) return <p style={{ padding: 32 }}>Loading services...</p>;
  if (servicesError) return <p style={{ padding: 32 }}>Error: {servicesError}</p>;

  return (
    <main className="page-main booking-page">
      <div className="container booking-container">
        <div className="booking-page-heading">
          <span className="section-kicker">DEVELOPER TEST PAGE</span>
          <h1>Supabase booking test</h1>
          <p>Creates real TEST bookings for Test Customer (0971234567).</p>
        </div>

        <div className="booking-form-panel">
          {error ? (
            <div className="booking-error" role="alert">
              <CircleAlert size={18} strokeWidth={1.9} aria-hidden="true" />
              <p>
                {error.message} ({error.code})
              </p>
            </div>
          ) : null}

          {/* 1. Dates, from get_bookable_days */}
          <div className="booking-step-content">
            <div className="booking-step-heading">
              <span className="section-kicker">1 · get_bookable_days</span>
              <h2>Dates</h2>
            </div>

            {daysLoading ? <p className="booking-helper-text">Loading dates...</p> : null}
            {daysError ? <p className="booking-helper-text">{daysError}</p> : null}

            <div className="date-choice-grid">
              {days.map((day) => {
                const isOpen = day.status === "open";
                const isSelected = selectedDate === day.date;
                const date = new Date(`${day.date}T12:00:00`);

                return (
                  <button
                    key={day.date}
                    type="button"
                    className={`date-choice${isSelected ? " is-selected" : ""}${isOpen ? "" : " is-unavailable"}`}
                    disabled={!isOpen}
                    onClick={() => {
                      reset();
                      setSelectedDate(day.date);
                      setSelectedTime("");
                    }}
                  >
                    <span>{new Intl.DateTimeFormat("en", { weekday: "short" }).format(date)}</span>
                    <strong>{date.getDate()}</strong>
                    <small>
                      {isOpen
                        ? new Intl.DateTimeFormat("en", { month: "short" }).format(date)
                        : day.status === "full"
                          ? "Full"
                          : "Closed"}
                    </small>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Services */}
          <div className="booking-step-content" style={{ marginTop: 32 }}>
            <div className="booking-step-heading">
              <span className="section-kicker">2 · services</span>
              <h2>Service</h2>
            </div>

            <div className="service-choice-list">
              {services.map((service) => {
                const isSelected = selectedServiceId === service.id;

                return (
                  <button
                    key={service.id}
                    type="button"
                    className={`service-choice${isSelected ? " is-selected" : ""}`}
                    onClick={() => {
                      reset();
                      setSelectedServiceId(service.id);
                      setSelectedTime("");
                    }}
                  >
                    <span className="service-choice-indicator" aria-hidden="true">
                      {isSelected ? <Check size={16} strokeWidth={2.2} /> : null}
                    </span>
                    <span className="service-choice-copy">
                      <strong>{service.name}</strong>
                      <small>{service.duration_minutes} minutes</small>
                    </span>
                    <strong className="service-choice-price">
                      {formatKwacha(service.price)}
                    </strong>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Times, from get_available_slots */}
          <div className="booking-step-content" style={{ marginTop: 32 }}>
            <div className="booking-step-heading">
              <span className="section-kicker">3 · get_available_slots</span>
              <h2>Times</h2>
              <p>
                {selectedDate && selectedServiceId
                  ? formatBookingDate(selectedDate)
                  : "Choose a date and a service first."}
              </p>
            </div>

            {slotsLoading ? <p className="booking-helper-text">Loading times...</p> : null}
            {slotsError ? <p className="booking-helper-text">{slotsError}</p> : null}

            <div className="time-slot-grid">
              {slots.map((slot) => {
                const isBooked = !slot.isAvailable;
                const isSelected = selectedTime === slot.time;

                return (
                  <button
                    key={slot.time}
                    type="button"
                    className={`time-slot${isBooked ? " is-booked" : ""}${isSelected ? " is-selected" : ""}`}
                    disabled={isBooked}
                    onClick={() => {
                      reset();
                      setSelectedTime(slot.time);
                    }}
                  >
                    <span className="time-slot-time">{slot.time}</span>
                    <small>{isBooked ? "Booked" : isSelected ? "Selected" : "Available"}</small>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Create a real TEST booking */}
          <div className="booking-form-actions" style={{ marginTop: 32 }}>
            <span />
            <button
              className="button button-primary"
              type="button"
              disabled={!selectedTime || submitting}
              onClick={handleCreateTestBooking}
            >
              {submitting ? "Booking..." : "Create TEST booking"}
            </button>
          </div>

          {confirmation ? (
            <div className="booking-reference">
              <span>SAVED · REFERENCE</span>
              <strong>{confirmation.reference}</strong>
              <small>
                {confirmation.serviceName} · {confirmation.date} · {confirmation.time} to{" "}
                {confirmation.endTime} · {formatKwacha(confirmation.price)}
              </small>
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}