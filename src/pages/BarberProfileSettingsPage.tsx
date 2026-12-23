/**
 * Purpose: Admin form for the public barber profile (contact links, hours text, optional stats).
 * Why: Optional details appear on the public site only after the barber enters them.
 * Sign-in and the admin check are handled by the shared AdminGate.
 */

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { saveBarberProfile } from "@/lib/barberProfile";
import { useBarberProfile } from "@/shared/BarberProfileProvider";
import { AdminGate } from "@/shared/AdminGate";
import type { BarberProfile } from "@/config/barber";

function optionalText(value: string): string | null {
  return value.trim() || null;
}

function optionalNumber(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

type TextField = "instagram_url" | "tiktok_url" | "whatsapp_phone" | "opening_hours_text";
type NumberField = "years_experience" | "rating" | "cuts_completed";

function ProfileForm() {
  const { profile, loading, refresh } = useBarberProfile();
  const [form, setForm] = useState<BarberProfile>(profile);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading) setForm(profile);
  }, [loading, profile]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      await saveBarberProfile(form);
      await refresh();
      setStatus("Profile settings saved.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  }

  const text = (field: TextField, value: string) =>
    setForm((current) => ({ ...current, [field]: optionalText(value) }));
  const num = (field: NumberField, value: string) =>
    setForm((current) => ({ ...current, [field]: optionalNumber(value) }));

  return (
    <section>
      <h1>Barber profile</h1>
      <p className="admin-muted">
        Optional details appear on the public site only after you enter them. Leave a field blank to hide it.
      </p>

      <form className="booking-fields gallery-form" onSubmit={handleSave}>
        <label className="booking-field">
          <span>Years of experience</span>
          <input type="number" min="0" step="1" value={form.years_experience ?? ""} onChange={(e) => num("years_experience", e.target.value)} />
        </label>
        <label className="booking-field">
          <span>Rating (0 to 5)</span>
          <input type="number" min="0" max="5" step="0.1" value={form.rating ?? ""} onChange={(e) => num("rating", e.target.value)} />
        </label>
        <label className="booking-field">
          <span>Cuts completed</span>
          <input type="number" min="0" step="1" value={form.cuts_completed ?? ""} onChange={(e) => num("cuts_completed", e.target.value)} />
        </label>
        <label className="booking-field">
          <span>WhatsApp phone (with country code)</span>
          <input type="tel" autoComplete="tel" placeholder="+260..." value={form.whatsapp_phone ?? ""} onChange={(e) => text("whatsapp_phone", e.target.value)} />
        </label>
        <label className="booking-field">
          <span>Opening hours text</span>
          <input type="text" placeholder="Wed, Sat and Sun, 08:00 to 17:30" value={form.opening_hours_text ?? ""} onChange={(e) => text("opening_hours_text", e.target.value)} />
        </label>
        <label className="booking-field">
          <span>Instagram URL</span>
          <input type="url" placeholder="https://..." value={form.instagram_url ?? ""} onChange={(e) => text("instagram_url", e.target.value)} />
        </label>
        <label className="booking-field">
          <span>TikTok URL</span>
          <input type="url" placeholder="https://..." value={form.tiktok_url ?? ""} onChange={(e) => text("tiktok_url", e.target.value)} />
        </label>

        {status ? <p className="admin-muted" role="status">{status}</p> : null}

        <button className="button button-primary" type="submit" disabled={busy || loading}>
          {busy ? "Saving..." : "Save profile"}
        </button>
      </form>
    </section>
  );
}

export function BarberProfileSettingsPage() {
  return (
    <AdminGate title="Profile">
      <ProfileForm />
    </AdminGate>
  );
}
