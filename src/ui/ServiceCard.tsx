/**
 * ServiceCard
 * Displays a single service with its name, description, and price in a card format.
 * Optionally includes a button to select the service for booking.
 */

import { formatCurrency } from "@/lib/utils";
import type { Service } from "@/types";

interface ServiceCardProps {
  service: Service;
  onChoose?: (service: Service) => void;
}

export function ServiceCard({ service, onChoose }: ServiceCardProps) {
  return (
    <article className="card service-card">
      <div className="service-top">
        <span className="tag">{service.durationMinutes} min</span>
        <strong>{formatCurrency(service.price)}</strong>
      </div>
      <h3>{service.name}</h3>
      <p>{service.description || "Clean service, professionally delivered."}</p>
      {onChoose ? (
        <button className="btn btn-primary" onClick={() => onChoose(service)}>
          Choose service
        </button>
      ) : null}
    </article>
  );
}
