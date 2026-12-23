/** Confirmed, non-editable brand details plus the shape of the admin-managed profile. */
export const BARBER_IDENTITY = {
  name: "IkonKutz",
  location: "Riverside, Kitwe",
  /** Fallback WhatsApp number, used until one is saved in admin profile settings. */
  defaultWhatsApp: "+260962715728",
} as const;

/** Values remain empty until the barber enters verified details in profile settings. */
export interface BarberProfile {
  years_experience: number | null;
  rating: number | null;
  cuts_completed: number | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  whatsapp_phone: string | null;
  opening_hours_text: string | null;
}

export const EMPTY_BARBER_PROFILE: BarberProfile = {
  years_experience: null,
  rating: null,
  cuts_completed: null,
  instagram_url: null,
  tiktok_url: null,
  whatsapp_phone: null,
  opening_hours_text: null,
};

export function getWhatsAppUrl(phone: string | null): string | null {
  const digits = phone?.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}