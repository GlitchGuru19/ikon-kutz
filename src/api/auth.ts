/**
 * Authentication API
 * Handles user authentication endpoints including login, registration, and user profile retrieval.
 * Communicates with the backend auth service.
 */

import { api } from "@/lib/api";
import type { ApiEnvelope, AuthPayload, User } from "@/types";

interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput extends LoginInput {
  name: string;
}

export async function registerUser(input: RegisterInput) {
  const response = await api.post<ApiEnvelope<AuthPayload>>("/auth/register", input);
  return response.data;
}

export async function loginUser(input: LoginInput) {
  const response = await api.post<ApiEnvelope<AuthPayload>>("/auth/login", input);
  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get<ApiEnvelope<User>>("/auth/me");
  return response.data;
}

export async function logoutUser() {
  const response = await api.post<ApiEnvelope<{ message: string }>>("/auth/logout");
  return response.data;
}
