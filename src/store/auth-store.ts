/**
 * Authentication Store (Zustand)
 * Global state management for user authentication, including user info, token, and login status.
 * Persists auth state to localStorage for maintaining sessions across page reloads.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  hasHydrated: boolean;
  setAuth: (payload: { user: User; token: string }) => void;
  clearAuth: () => void;
  setHydrated: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      hasHydrated: false,
      setAuth: ({ user, token }) => set({ user, token }),
      clearAuth: () => set({ user: null, token: null }),
      setHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "ikonkutz-auth",
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
