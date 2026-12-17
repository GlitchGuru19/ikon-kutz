/**
 * Validation Schemas
 * Zod schemas for validating form inputs across the application.
 * Schemas include: login, register, booking, service, and slot creation/editing.
 */

import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = loginSchema.extend({
  name: z.string().min(2, "Name must be at least 2 characters"),
});

export const bookingSchema = z.object({
  serviceId: z.coerce.number().min(1, "Select a service"),
  date: z.string().min(1, "Choose a date"),
  time: z.string().min(1, "Choose a time"),
});

export const serviceSchema = z.object({
  name: z.string().min(2, "Service name is too short"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  durationMinutes: z.coerce.number().int().positive("Duration must be greater than 0"),
  description: z.string().optional(),
});

export const slotSchema = z.object({
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  isLocked: z.boolean().default(false),
});
