import type { MouseEventHandler } from "react";

import { formatBookingDate } from "@/data/demoData";
import type { BookableDay } from "@/lib/bookings";
import { ScissorsLoader } from "@/ui/ScissorsLoader";

import { getDateLabels } from "./utils";

interface DateStepProps {
  days: BookableDay[];
  daysLoading: boolean;
  daysError: string | null;
  hasOpenDays: boolean;
  selectedDate: string;
  onDateSelection: MouseEventHandler<HTMLButtonElement>;
  onRefresh: () => void;
}

/**
 * Purpose: Renders the date-selection stage of booking.
 * Why: Customers choose from the dates the barber has made bookable.
 * Inputs/Props: Bookable days, the selected date, loading state and date handlers.
 * Output/Returns: The date step interface.
 */
export function DateStep({
  days,
  daysLoading,
  daysError,
  hasOpenDays,
  selectedDate,
  onDateSelection,
  onRefresh,
}: DateStepProps) {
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
            onClick={onRefresh}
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
                  onClick={onDateSelection}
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
}
