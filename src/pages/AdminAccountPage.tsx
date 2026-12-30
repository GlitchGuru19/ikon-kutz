/**
 * Purpose: Lets a signed-in admin change their own password.
 * Why: Passwords start as temporary ones that are shared once. The owner of the account
 * replaces it here. The current password is checked first so a borrowed, unlocked phone
 * cannot be used to lock the barber out.
 */

import { useState } from "react";
import type { FormEvent } from "react";

import { AdminGate } from "@/shared/AdminGate";
import { useAdminSession } from "@/shared/useAdminSession";
import { supabase } from "@/lib/supabase";
import { validateNewPassword } from "@/lib/passwords";

function AccountContent() {
  const { session } = useAdminSession();
  const email = session?.user.email ?? "";
  const role = session?.user.app_metadata?.role === "superadmin" ? "Super admin" : "Admin";

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setDone(false);

    const problem = validateNewPassword(next, confirm, current);
    if (problem) return setError(problem);

    setBusy(true);
    // Proves the person knows the current password before anything changes.
    const check = await supabase.auth.signInWithPassword({ email, password: current });
    if (check.error) {
      setBusy(false);
      return setError("Your current password is not correct.");
    }

    const { error: updateError } = await supabase.auth.updateUser({ password: next });
    setBusy(false);
    if (updateError) return setError("Could not change the password. Please try again.");

    // Clears the "please change your temporary password" reminder.
    if (session?.user.user_metadata?.must_change_password) {
      await supabase.auth.updateUser({ data: { must_change_password: false } });
    }

    setCurrent("");
    setNext("");
    setConfirm("");
    setDone(true);
  }

  return (
    <section className="admin-narrow" aria-labelledby="account-title">
      <h1 id="account-title">Account</h1>
      <p className="admin-muted">
        Signed in as <strong>{email}</strong> ({role})
      </p>

      {session?.user.user_metadata?.must_change_password && !done ? (
        <p className="field-help" role="status">You are using a temporary password. Please choose your own below.</p>
      ) : null}

      <h2>Change password</h2>
      <form className="booking-fields" onSubmit={handleSubmit}>
        <label className="booking-field" htmlFor="acc-current">
          <span>Current password</span>
          <input id="acc-current" type="password" autoComplete="current-password" value={current}
            onChange={(e) => setCurrent(e.currentTarget.value)} required />
        </label>
        <label className="booking-field" htmlFor="acc-new">
          <span>New password</span>
          <input id="acc-new" type="password" autoComplete="new-password" value={next}
            onChange={(e) => setNext(e.currentTarget.value)} required />
          <small className="field-help">At least 8 characters.</small>
        </label>
        <label className="booking-field" htmlFor="acc-confirm">
          <span>Repeat new password</span>
          <input id="acc-confirm" type="password" autoComplete="new-password" value={confirm}
            onChange={(e) => setConfirm(e.currentTarget.value)} required />
        </label>

        {error ? <p className="field-error" role="alert">{error}</p> : null}
        {done ? <p className="field-help" role="status">Password changed. Use it next time you sign in.</p> : null}

        <button className="button button-primary" type="submit" disabled={busy}>
          {busy ? "Saving..." : "Change password"}
        </button>
      </form>
    </section>
  );
}

export function AdminAccountPage() {
  return (
    <AdminGate title="Account">
      <AccountContent />
    </AdminGate>
  );
}
