import type { MouseEventHandler } from "react";

import { formatBookingDate } from "@/data/demoData";
import type { AvailableSlot } from "@/lib/bookings";
import type { Service } from "@/lib/services";
import { ScissorsLoader } from "@/ui/ScissorsLoader";

import { addMinutes } from "./utils";

interface TimeStepProps {
  slots: AvailableSlot[];
  slotsLoading: boolean;
  slotsError: string | null;
  selectedDate: string;
  selectedTime: string;
  selectedService: Service | null;
  onTimeSelection: MouseEventHandler<HTMLButtonElement>;
  onRefresh: () => void;
}

/**
 * Purpose: Renders the appointment-time selection stage of booking.
 * Why: Customers see the real availability for their selected service and date.
 * Inputs/Props: Available slots, current choices, loading state and time handlers.
 * Output/Returns: The time step interface.
 */
export function TimeStep({
  slots,
  slotsLoading,
  slotsError,
  selectedDate,
  selectedTime,
  selectedService,
  onTimeSelection,
  onRefresh,
}: TimeStepProps) {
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
            onClick={onRefresh}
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
                  onClick={onTimeSelection}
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
}
