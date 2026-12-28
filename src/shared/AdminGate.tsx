/**
 * Purpose: Protects admin pages behind the barber's Supabase login.
 * Why: Customer names and phone numbers are private. Only a signed-in user whose
 * app_metadata.role is "admin" may see them. The database enforces this too (row level
 * security); this gate only decides what the page shows.
 * Inputs/Props: children (the admin content) and a short page title for the header.
 * Output/Returns: A sign-in form, a "not authorised" message, or the admin content.
 */

import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";
import { usePageMeta } from "@/lib/usePageMeta";
import { adminPath } from "@/config/admin";

interface AdminGateProps {
  title: string;
  children: ReactNode;
}

export function AdminGate({ title, children }: AdminGateProps) {
  usePageMeta(`${title} | IkonKutz admin`, "Private admin area.");

  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // Tells search engines never to list admin pages (without naming the private address in robots.txt).
  useEffect(() => {
    const tag = document.createElement("meta");
    tag.name = "robots";
    tag.content = "noindex, nofollow";
    document.head.appendChild(tag);
    return () => tag.remove();
  }, []);

  // Keeps the page in sync with the current Supabase session.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setBusy(false);
    if (error) setMessage("Sign-in failed. Check your email and password.");
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  if (checking) {
    return (
      <main className="page-main admin-page">
        <div className="container admin-container">
          <p className="booking-helper-text">Checking your login...</p>
        </div>
      </main>
    );
  }

  // Not signed in: show the login form.
  if (!session) {
    return (
      <main className="page-main admin-page">
        <div className="container admin-container admin-narrow">
          <span className="section-kicker">ADMIN</span>
          <h1>Sign in</h1>
          <p className="admin-muted">For the barber only.</p>

          <form className="booking-fields" onSubmit={handleSignIn}>
            <label className="booking-field" htmlFor="admin-email">
              <span>Email</span>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.currentTarget.value)}
                required
              />
            </label>

            <label className="booking-field" htmlFor="admin-password">
              <span>Password</span>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
                required
              />
            </label>

            {message ? <p className="field-error" role="alert">{message}</p> : null}

            <button className="button button-primary" type="submit" disabled={busy}>
              {busy ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // Signed in, but not the admin account.
  const role = session.user.app_metadata?.role;
  if (role !== "admin" && role !== "superadmin") {
    return (
      <main className="page-main admin-page">
        <div className="container admin-container admin-narrow">
          <span className="section-kicker">ADMIN</span>
          <h1>No access</h1>
          <p className="admin-muted">This account is not an admin.</p>
          <button className="button button-outline" type="button" onClick={handleSignOut}>
            Sign out
          </button>
          <Link className="button button-text" to="/">Back to site</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-main admin-page">
      <div className="container admin-container">
        <header className="admin-header">
          <nav className="admin-nav" aria-label="Admin sections">
            <NavLink to={adminPath()} end>Bookings</NavLink>
            <NavLink to={adminPath("money")}>Money</NavLink>
            <NavLink to={adminPath("members")}>Members</NavLink>
            <NavLink to={adminPath("customers")}>Customers</NavLink>
            <NavLink to={adminPath("schedule")}>Schedule</NavLink>
            <NavLink to={adminPath("services")}>Services</NavLink>
            <NavLink to={adminPath("gallery")}>Gallery</NavLink>
            <NavLink to={adminPath("profile")}>Profile</NavLink>
          </nav>
          <div className="admin-header-actions">
            <Link className="button button-text" to="/">View site</Link>
            <button className="button button-text" type="button" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}
