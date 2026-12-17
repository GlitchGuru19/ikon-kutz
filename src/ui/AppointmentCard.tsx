/**
 * AppointmentCard
 * Displays individual appointment details including service, date, time, and price.
 * Provides action buttons for canceling or deleting appointments based on user permissions.
 */

import { formatCurrency, formatPrettyDate } from "@/lib/utils";
import type { Appointment } from "@/types";

interface AppointmentCardProps {
  appointment: Appointment;
  onCancel?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export function AppointmentCard({
  appointment,
  onCancel,
  onDelete,
}: AppointmentCardProps) {
  return (
    <article className="card appointment-card">
      <div className="appointment-head">
        <div>
          <h3>{appointment.serviceName}</h3>
          <p>
            {formatPrettyDate(appointment.date)} at {appointment.time}
          </p>
        </div>
        <span className={`status ${appointment.status}`}>
          {appointment.status}
        </span>
      </div>

      <div className="appointment-body">
        <p>
          <strong>Customer:</strong> {appointment.customerName}
        </p>
        <p>
          <strong>Price:</strong> {formatCurrency(appointment.price)}
        </p>
      </div>

      {(onCancel || onDelete) && appointment.status !== "cancelled" ? (
        <div className="appointment-actions">
          {onCancel ? (
            <button className="btn btn-secondary" onClick={() => onCancel(appointment.ID)}>
              Cancel
            </button>
          ) : null}
          {onDelete ? (
            <button className="btn btn-danger" onClick={() => onDelete(appointment.ID)}>
              Delete
            </button>
          ) : null}
        </div>
      ) : onDelete ? (
        <div className="appointment-actions">
          <button className="btn btn-danger" onClick={() => onDelete(appointment.ID)}>
            Delete
          </button>
        </div>
      ) : null}
    </article>
  );
}
