/**
 * Purpose: Admin changes to the service menu.
 * Why: The barber adds services, edits prices and durations, and hides services he
 * no longer offers. Services are hidden, never deleted, so old bookings stay intact.
 */

import { supabase } from "@/lib/supabase";
import type { Service } from "@/lib/services";

export interface ServiceInput {
  name: string;
  description: string | null;
  price: number;
  duration_minutes: number;
  is_active: boolean;
}

function validate(input: ServiceInput): void {
  if (input.name.trim().length < 2) throw new Error("Please enter a service name.");
  if (!Number.isFinite(input.price) || input.price < 0) throw new Error("Please enter a valid price.");
  if (!Number.isInteger(input.duration_minutes) || input.duration_minutes < 5 || input.duration_minutes > 480) {
    throw new Error("Duration must be between 5 and 480 minutes.");
  }
}

/** All services including hidden ones (the database only returns hidden ones to admins). */
export async function getAllServices(): Promise<Service[]> {
  const { data, error } = await supabase.from("services").select("*").order("name");
  if (error) throw new Error("Could not load services.");
  return (data ?? []) as Service[];
}

export async function createService(input: ServiceInput): Promise<void> {
  validate(input);
  const { error } = await supabase.from("services").insert({ ...input, name: input.name.trim() });
  if (error) throw new Error("Could not add the service.");
}

export async function updateService(id: string, input: ServiceInput): Promise<void> {
  validate(input);
  const { error } = await supabase.from("services").update({ ...input, name: input.name.trim() }).eq("id", id);
  if (error) throw new Error("Could not save the service.");
}
