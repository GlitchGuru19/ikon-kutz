/**
 * TypeScript Type Definitions
 * Defines all shared types and interfaces used throughout the application.
 * Includes User, Appointment, Service, Slot, and API response types.
 */

export type UserRole = "customer" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthPayload {
  user: User;
  token: string;
}

export interface Service {
  ID: number;
  name: string;
  price: number;
  durationMinutes: number;
  description?: string;
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface Slot {
  ID: number;
  date: string;
  time: string;
  isBooked: boolean;
  isLocked: boolean;
  CreatedAt?: string;
  UpdatedAt?: string;
}

export type AppointmentStatus = "confirmed" | "cancelled";

export interface Appointment {
  ID: number;
  userId: number;
  customerName: string;
  serviceId: number;
  serviceName: string;
  slotId: number;
  date: string;
  time: string;
  price: number;
  status: AppointmentStatus;
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface ApiEnvelope<T> {
  message: string;
  data: T;
}

export interface ApiError {
  error?: string;
  message?: string;
}
