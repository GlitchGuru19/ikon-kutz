/**
 * Services API
 * Handles all service-related API calls: retrieving, creating, updating, and deleting barber services.
 * Primarily used by admin dashboard for service management.
 */

import { api } from "@/lib/api";
import type { ApiEnvelope, Service } from "@/types";

export interface ServiceInput {
  name: string;
  price: number;
  durationMinutes: number;
  description?: string;
}

export async function getServices() {
  const response = await api.get<ApiEnvelope<Service[]>>("/services");
  return response.data;
}

export async function createService(input: ServiceInput) {
  const response = await api.post<ApiEnvelope<Service>>("/services", input);
  return response.data;
}

export async function updateService(id: number, input: ServiceInput) {
  const response = await api.put<ApiEnvelope<Service>>(`/services/${id}`, input);
  return response.data;
}

export async function deleteService(id: number) {
  const response = await api.delete<ApiEnvelope<null>>(`/services/${id}`);
  return response.data;
}
