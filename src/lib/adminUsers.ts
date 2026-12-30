/**
 * Purpose: Talks to the "admin-users" server function that adds and removes barber logins.
 * Why: Creating a login needs a secret key, so it runs on Supabase's server, not in the browser.
 * The function itself checks that the caller is the super admin.
 */

import { supabase } from "@/lib/supabase";

export type AdminUser = {
  id: string;
  email: string;
  role: "admin" | "superadmin";
  lastSignIn: string | null;
  mustChange: boolean;
};

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("admin-users", { body });
  if (error) {
    // The function sends a plain message in its error body; show that instead of a technical one.
    let message = "Something went wrong. Please try again.";
    try {
      const parsed = await (error as { context?: Response }).context?.json();
      if (parsed?.error) message = parsed.error;
    } catch {
      /* keep the generic message */
    }
    throw new Error(message);
  }
  return data as T;
}

export async function listAdmins(): Promise<AdminUser[]> {
  return (await call<{ admins: AdminUser[] }>({ action: "list" })).admins;
}
export const createAdmin = (email: string, password: string) => call({ action: "create", email, password });
export const resetAdminPassword = (id: string, password: string) => call({ action: "reset", id, password });
export const removeAdmin = (id: string) => call({ action: "remove", id });

/** Makes an easy-to-read temporary password (no look-alike characters). */
export function makeTemporaryPassword(): string {
  const letters = "abcdefghjkmnpqrstuvwxyz";
  const bytes = crypto.getRandomValues(new Uint32Array(10));
  const word = Array.from(bytes.slice(0, 6), (n) => letters[n % letters.length]).join("");
  const digits = Array.from(bytes.slice(6), (n) => String(n % 10)).join("");
  return `${word}-${digits}`;
}
