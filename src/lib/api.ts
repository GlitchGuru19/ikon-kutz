/**
 * API Client Configuration
 * Sets up and exports the Axios instance with base URL and authentication token handling.
 * Automatically includes auth token in request headers when available.
 */

import axios from "axios";
import { useAuthStore } from "@/store/auth-store";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://ikonkutz-api-icy-water-274.fly.dev";

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
