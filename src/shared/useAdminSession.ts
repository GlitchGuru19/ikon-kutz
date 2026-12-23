/**
 * Purpose: Tells any component whether the current visitor is signed in as an admin.
 * Why: Lets the public site show an "Admin" link to the barber only. This is a
 * convenience; the database still enforces who can read or change data.
 */

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export function isAdminSession(session: Session | null): boolean {
  const role = session?.user.app_metadata?.role;
  return role === "admin" || role === "superadmin";
}

export function useAdminSession() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  return { session, isAdmin: isAdminSession(session) };
}
