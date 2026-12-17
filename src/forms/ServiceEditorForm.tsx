/**
 * ServiceEditorForm
 * Form for creating and editing barber services (admin only).
 * Allows entering service name, description, and price with validation.
 */

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { serviceSchema } from "@/forms/schemas";
import type { z } from "zod";
import type { Service } from "@/types";

type ServiceValues = z.infer<typeof serviceSchema>;

interface ServiceEditorFormProps {
  service?: Service | null;
  onSubmit: (values: ServiceValues) => Promise<void>;
  isSubmitting: boolean;
}

export function ServiceEditorForm({
  service,
  onSubmit,
  isSubmitting,
}: ServiceEditorFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ServiceValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: "",
      price: 0,
      durationMinutes: 50,
      description: "",
    },
  });

  useEffect(() => {
    reset({
      name: service?.name ?? "",
      price: service?.price ?? 0,
      durationMinutes: service?.durationMinutes ?? 50,
      description: service?.description ?? "",
    });
  }, [service, reset]);

  return (
    <form className="card stacked-form" onSubmit={handleSubmit(onSubmit)}>
      <h3>{service ? "Edit service" : "Create service"}</h3>

      <label className="field">
        <span>Name</span>
        <input {...register("name")} placeholder="Haircut" />
        {errors.name ? <small>{errors.name.message}</small> : null}
      </label>

      <div className="field-grid">
        <label className="field">
          <span>Price</span>
          <input type="number" step="0.01" {...register("price")} />
          {errors.price ? <small>{errors.price.message}</small> : null}
        </label>

        <label className="field">
          <span>Duration (minutes)</span>
          <input type="number" {...register("durationMinutes")} />
          {errors.durationMinutes ? <small>{errors.durationMinutes.message}</small> : null}
        </label>
      </div>

      <label className="field">
        <span>Description</span>
        <textarea rows={4} {...register("description")} placeholder="Describe the service" />
        {errors.description ? <small>{errors.description.message}</small> : null}
      </label>

      <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : service ? "Update service" : "Create service"}
      </button>
    </form>
  );
}
