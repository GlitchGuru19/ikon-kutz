/**
 * Time Slots API
 * Handles time slot management API calls: create, retrieve, update, delete, lock, and unlock slots.
 * Powers the availability management for the booking system.
 */

import { api } from "@/lib/api";
import type { ApiEnvelope, Slot } from "@/types";

export interface SlotInput {
  date: string;
  time: string;
  isLocked?: boolean;
}

export interface SlotFilters {
  date?: string;
  booked?: boolean;
  locked?: boolean;
}

export async function getSlots(filters?: SlotFilters) {
  const params = new URLSearchParams();

  if (filters?.date) params.set("date", filters.date);
  if (typeof filters?.booked === "boolean") params.set("booked", String(filters.booked));
  if (typeof filters?.locked === "boolean") params.set("locked", String(filters.locked));

  const query = params.toString();
  const response = await api.get<ApiEnvelope<Slot[]>>(`/slots${query ? `?${query}` : ""}`);
  return response.data;
}

export async function createSlot(input: SlotInput) {
  const response = await api.post<ApiEnvelope<Slot>>("/slots", input);
  return response.data;
}

export async function updateSlot(id: number, input: SlotInput) {
  const response = await api.put<ApiEnvelope<Slot>>(`/slots/${id}`, input);
  return response.data;
}

export async function deleteSlot(id: number) {
  const response = await api.delete<ApiEnvelope<null>>(`/slots/${id}`);
  return response.data;
}

export async function lockSlot(id: number) {
  const response = await api.patch<ApiEnvelope<Slot>>(`/slots/${id}/lock`);
  return response.data;
}

export async function unlockSlot(id: number) {
  const response = await api.patch<ApiEnvelope<Slot>>(`/slots/${id}/unlock`);
  return response.data;
}
