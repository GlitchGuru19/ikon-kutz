import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { saveBarberProfile } from "@/lib/barberProfile";
import { useBarberProfile } from "@/shared/BarberProfileProvider";
import type { BarberProfile } from "@/config/barber";

const EMPTY_FORM: BarberProfile = {
  years_experience: null,
  rating: null,
  cuts_completed: null,
  instagram_url: null,
  tiktok_url: null,
  whatsapp_phone: null,
  opening_hours_text: null,
};

function optionalText(value: string): string | null {
  return value.trim() || null;
}

function optionalNumber(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function BarberProfileSettingsPage() {
  const { profile, loading, refresh } = useBarberProfile();
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [form, setForm] = useState<BarberProfile>(EMPTY_FORM);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!loading) setForm(profile);
  }, [loading, profile]);

  const role = session?.user.app_metadata?.role;
  const isAdmin = role === "admin" || role === "superadmin";

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    setStatus(error ? error.message : "Signed in.");
  }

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

  function updateText(field: "instagram_url" | "tiktok_url" | "whatsapp_phone" | "opening_hours_text", value: string) {
    setForm((current) => ({ ...current, [field]: optionalText(value) }));
  }

  function updateNumber(field: "years_experience" | "rating" | "cuts_completed", value: string) {
    setForm((current) => ({ ...current, [field]: optionalNumber(value) }));
  }

  return (
    <main className="page-main profile-settings-page">
      <div className="container profile-settings-container">
        <span className="section-kicker">ADMIN SETTINGS</span>
        <h1>Barber profile</h1>
        <p className="profile-settings-intro">
          Optional details appear on the public site only after you enter them. Leave a field blank to hide it.
        </p>

        {!session ? (
          <form className="profile-settings-form" onSubmit={handleSignIn}>
            <h2>Admin sign in</h2>
            <label className="profile-settings-field">
              <span>Email</span>
              <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label className="profile-settings-field">
              <span>Password</span>
              <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          </form>
        ) : !isAdmin ? (
          <div className="profile-settings-notice" role="alert">
            This Supabase account does not have the admin role. Ask the project owner to grant the admin role in trusted app metadata.
            <button className="button button-outline" type="button" onClick={() => void supabase.auth.signOut()}>Sign out</button>
          </div>
        ) : (
          <form className="profile-settings-form" onSubmit={handleSave}>
            <h2>Public profile details</h2>
            <p>Empty fields stay hidden. The location is maintained separately as confirmed business information.</p>

            <label className="profile-settings-field">
              <span>Years of experience</span>
              <input type="number" min="0" step="1" value={form.years_experience ?? ""} onChange={(event) => updateNumber("years_experience", event.target.value)} />
            </label>
            <label className="profile-settings-field">
              <span>Rating (0–5)</span>
              <input type="number" min="0" max="5" step="0.1" value={form.rating ?? ""} onChange={(event) => updateNumber("rating", event.target.value)} />
            </label>
            <label className="profile-settings-field">
              <span>Cuts completed</span>
              <input type="number" min="0" step="1" value={form.cuts_completed ?? ""} onChange={(event) => updateNumber("cuts_completed", event.target.value)} />
            </label>
            <label className="profile-settings-field">
              <span>WhatsApp phone (include country code)</span>
              <input type="tel" autoComplete="tel" placeholder="260…" value={form.whatsapp_phone ?? ""} onChange={(event) => updateText("whatsapp_phone", event.target.value)} />
            </label>
            <label className="profile-settings-field">
              <span>Opening hours text</span>
              <input type="text" placeholder="Open on selected days…" value={form.opening_hours_text ?? ""} onChange={(event) => updateText("opening_hours_text", event.target.value)} />
            </label>
            <label className="profile-settings-field">
              <span>Instagram URL</span>
              <input type="url" placeholder="https://…" value={form.instagram_url ?? ""} onChange={(event) => updateText("instagram_url", event.target.value)} />
            </label>
            <label className="profile-settings-field">
              <span>TikTok URL</span>
              <input type="url" placeholder="https://…" value={form.tiktok_url ?? ""} onChange={(event) => updateText("tiktok_url", event.target.value)} />
            </label>

            <button className="button button-primary" type="submit" disabled={busy || loading}>{busy ? "Saving…" : "Save profile"}</button>
            <button className="button button-outline" type="button" onClick={() => void supabase.auth.signOut()}>Sign out</button>
          </form>
        )}
        {status ? <p className="profile-settings-status" role="status">{status}</p> : null}
      </div>
    </main>
  );
}