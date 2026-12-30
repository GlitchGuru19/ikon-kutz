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

const RESET_COOLDOWN_SECONDS = 60;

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
  const [forgot, setForgot] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [lastReset, setLastReset] = useState(0);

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

  // Sends the reset email. The answer is always the same so nobody can learn which emails are admins.
  async function handleForgot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const waited = (Date.now() - lastReset) / 1000;
    if (waited < RESET_COOLDOWN_SECONDS) {
      setMessage(`Please wait ${Math.ceil(RESET_COOLDOWN_SECONDS - waited)} seconds before asking again.`);
      return;
    }

    setBusy(true);
    setLastReset(Date.now());
    await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}${adminPath("reset-password")}`,
    });
    setBusy(false);
    setResetSent(true);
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

  // Not signed in: forgot-password form.
  if (!session && forgot) {
    return (
      <main className="page-main admin-page">
        <div className="container admin-container admin-narrow">
          <span className="section-kicker">ADMIN</span>
          <h1>Reset password</h1>
          <p className="admin-muted">Enter your admin email and we will send you a reset link.</p>

          <form className="booking-fields" onSubmit={handleForgot}>
            <label className="booking-field" htmlFor="admin-forgot-email">
              <span>Email</span>
              <input id="admin-forgot-email" type="email" autoComplete="email" value={email}
                onChange={(e) => setEmail(e.currentTarget.value)} required />
            </label>

            {message ? <p className="field-error" role="alert">{message}</p> : null}
            {resetSent ? (
              <p className="field-help" role="status">
                If that email has an admin account, a reset link is on its way. Check your inbox and spam folder.
              </p>
            ) : null}

            <button className="button button-primary" type="submit" disabled={busy}>
              {busy ? "Sending..." : "Send reset link"}
            </button>
            <button className="button button-text" type="button"
              onClick={() => { setForgot(false); setResetSent(false); setMessage(""); }}>
              Back to sign in
            </button>
          </form>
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
            <button className="button button-text" type="button"
              onClick={() => { setForgot(true); setMessage(""); }}>
              Forgot password?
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
            {role === "superadmin" ? <NavLink to={adminPath("admins")}>Admins</NavLink> : null}
            <NavLink to={adminPath("account")}>Account</NavLink>
          </nav>
          <div className="admin-header-actions">
            <span className={`role-badge${role === "superadmin" ? " role-badge-super" : ""}`}>
              {role === "superadmin" ? "Superadmin" : "Admin"}
            </span>
            <Link className="button button-text" to="/">View site</Link>
            <button className="button button-text" type="button" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </header>

        {session.user.user_metadata?.must_change_password ? (
          <p className="admin-banner" role="status">
            You are using a temporary password. <Link to={adminPath("account")}>Change it now</Link>.
          </p>
        ) : null}

        {children}
      </div>
    </main>
  );
}
