/**
 * SlotEditorForm
 * Form for creating and editing appointment time slots (admin only).
 * Allows setting date, time, and status of availability slots.
 */

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { slotSchema } from "@/forms/schemas";
import type { z } from "zod";
import type { Slot } from "@/types";

type SlotValues = z.infer<typeof slotSchema>;

interface SlotEditorFormProps {
  slot?: Slot | null;
  onSubmit: (values: SlotValues) => Promise<void>;
  isSubmitting: boolean;
}

export function SlotEditorForm({ slot, onSubmit, isSubmitting }: SlotEditorFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SlotValues>({
    resolver: zodResolver(slotSchema),
    defaultValues: {
      date: "",
      time: "",
      isLocked: false,
    },
  });

  useEffect(() => {
    reset({
      date: slot?.date ?? "",
      time: slot?.time ?? "",
      isLocked: slot?.isLocked ?? false,
    });
  }, [slot, reset]);

  return (
    <form className="card stacked-form" onSubmit={handleSubmit(onSubmit)}>
      <h3>{slot ? "Edit slot" : "Create slot"}</h3>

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

      <label className="check-field">
        <input type="checkbox" {...register("isLocked")} />
        <span>Start as locked</span>
      </label>

      <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : slot ? "Update slot" : "Create slot"}
      </button>
    </form>
  );
}
