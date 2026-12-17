/**
 * Appointments API
 * Handles appointment lifecycle API calls: creating, retrieving, updating, canceling, and deleting appointments.
 * Used for managing user bookings and admin appointment oversight.
 */

import { api } from "@/lib/api";
import type { ApiEnvelope, Appointment, AppointmentStatus } from "@/types";

export interface AppointmentInput {
  serviceId: number;
  date: string;
  time: string;
}

export interface UpdateAppointmentInput extends AppointmentInput {
  status: AppointmentStatus;
}

export async function getMyAppointments() {
  const response = await api.get<ApiEnvelope<Appointment[]>>("/appointments/me");
  return response.data;
}

export async function getAllAppointments() {
  const response = await api.get<ApiEnvelope<Appointment[]>>("/appointments");
  return response.data;
}

export async function createAppointment(input: AppointmentInput) {
  const response = await api.post<ApiEnvelope<Appointment>>("/appointments", input);
  return response.data;
}

export async function updateAppointment(id: number, input: UpdateAppointmentInput) {
  const response = await api.put<ApiEnvelope<Appointment>>(`/appointments/${id}`, input);
  return response.data;
}

export async function cancelAppointment(id: number) {
  const response = await api.patch<ApiEnvelope<Appointment>>(`/appointments/${id}/cancel`);
  return response.data;
}

export async function deleteAppointment(id: number) {
  const response = await api.delete<ApiEnvelope<null>>(`/appointments/${id}`);
  return response.data;
}
