import { supabase } from "@/lib/supabase";
import type { BarberProfile } from "@/config/barber";

export async function getBarberProfile(): Promise<BarberProfile> {
  const { data, error } = await supabase
    .from("barber_profile")
    .select("years_experience, rating, cuts_completed, instagram_url, tiktok_url, whatsapp_phone, opening_hours_text")
    .eq("id", true)
    .single();

  if (error) throw new Error(`Could not load barber profile: ${error.message}`);
  return data as BarberProfile;
}

export async function saveBarberProfile(profile: BarberProfile): Promise<void> {
  const { error } = await supabase
    .from("barber_profile")
    .update(profile)
    .eq("id", true);

  if (error) throw new Error(`Could not save barber profile: ${error.message}`);
}