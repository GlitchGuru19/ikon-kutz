
import { supabase } from "./supabase";

/**
 * Purpose: Describe the structure of a service record.
 * Why: Gives TypeScript a clear understanding of the data returned
 * by the Supabase services table.
 */
export interface Service {
  id: string;
  name: string;
  description: string | null;
  price: number;
  duration_minutes: number;
  is_active: boolean;
  created_at: string;
}

/**
 * Purpose: Retrieve all active services from Supabase.
 * Why: Customers should only see services currently offered by the barber.
 * Inputs: None.
 * Output: An array of active services.
 */
export async function getServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("name");

  // Stop execution and report the database error if retrieval fails.
  if (error) {
    throw new Error(`Failed to fetch services: ${error.message}`);
  }

  // Return the retrieved records, or an empty array if none exist.
  return data ?? [];
}
