import { Check } from "lucide-react";

export const BOOKING_STEPS = [
  "Date",
  "Service",
  "Time",
  "Your details",
  "Done",
] as const;

interface BookingProgressProps {
  step: number;
}

/**
 * Purpose: Displays the customer's position in the booking flow.
 * Why: Visible stage labels help customers understand their progress.
 * Inputs/Props: The current booking stage.
 * Output/Returns: The five-stage progress indicator.
 */
export function BookingProgress({ step }: BookingProgressProps) {
  return (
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
  );
}
