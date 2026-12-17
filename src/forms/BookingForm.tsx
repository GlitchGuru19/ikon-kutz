/**
 * BookingForm
 * Form for confirming appointment details before creating a booking.
 * Allows users to review and finalize their selected service and time slot choice.
 */

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { bookingSchema } from "@/forms/schemas";
import type { z } from "zod";
import type { Service, Slot } from "@/types";

type BookingValues = z.infer<typeof bookingSchema>;

interface BookingFormProps {
  services: Service[];
  selectedServiceId?: number;
  selectedSlot?: Slot | null;
  onSubmit: (values: BookingValues) => Promise<void>;
  isSubmitting: boolean;
}

export function BookingForm({
  services,
  selectedServiceId,
  selectedSlot,
  onSubmit,
  isSubmitting,
}: BookingFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      serviceId: selectedServiceId ?? 0,
      date: selectedSlot?.date ?? "",
      time: selectedSlot?.time ?? "",
    },
  });

  useEffect(() => {
    if (selectedServiceId) {
      setValue("serviceId", selectedServiceId);
    }
  }, [selectedServiceId, setValue]);

  useEffect(() => {
    if (selectedSlot) {
      setValue("date", selectedSlot.date);
      setValue("time", selectedSlot.time);
    }
  }, [selectedSlot, setValue]);

  return (
    <form className="form-card" onSubmit={handleSubmit(onSubmit)}>
      <div className="section-header left">
        <span className="eyebrow">Book now</span>
        <h2>Confirm your booking</h2>
        <p>Select a service, choose an open slot, and submit your appointment.</p>
      </div>

      <label className="field">
        <span>Service</span>
        <select {...register("serviceId")}>
          <option value="">Select a service</option>
          {services.map((service) => (
            <option key={service.ID} value={service.ID}>
              {service.name} — {service.durationMinutes} min
            </option>
          ))}
        </select>
        {errors.serviceId ? <small>{errors.serviceId.message}</small> : null}
      </label>

      <div className="field-grid">
        <label className="field">
          <span>Date</span>
          <input type="date" {...register("date")} />
          {errors.date ? <small>{errors.date.message}</small> : null}
        </label>

        <label className="field">
          <span>Time</span>
          <input type="time" {...register("time")} />
          {errors.time ? <small>{errors.time.message}</small> : null}
        </label>
      </div>

      <button className="btn btn-primary btn-block" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Booking..." : "Create appointment"}
      </button>
    </form>
  );
}
