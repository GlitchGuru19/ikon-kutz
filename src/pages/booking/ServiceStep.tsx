import type { MouseEventHandler } from "react";

import { formatKwacha } from "@/data/demoData";
import type { Service } from "@/lib/services";
import { Check } from "lucide-react";

interface ServiceStepProps {
  services: Service[];
  selectedServiceId: string;
  onServiceSelection: MouseEventHandler<HTMLButtonElement>;
}

/**
 * Purpose: Renders the service-selection stage of booking.
 * Why: Customers choose the cut or grooming service they would like.
 * Inputs/Props: Active services, the selected service and its selection handler.
 * Output/Returns: The service step interface.
 */
export function ServiceStep({
  services,
  selectedServiceId,
  onServiceSelection,
}: ServiceStepProps) {
  return (
    <div className="booking-step-content">
      <div className="booking-step-heading">
        <span className="section-kicker">STEP 2</span>
        <h2>Choose your service</h2>
        <p>Pick the cut or grooming service you would like.</p>
      </div>

      <div className="service-choice-list">
        {services.map((service) => {
          const isSelected = selectedServiceId === service.id;

          return (
            <button
              className={`service-choice${isSelected ? " is-selected" : ""}`}
              key={service.id}
              type="button"
              value={service.id}
              onClick={onServiceSelection}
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
}
