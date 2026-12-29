/**
 * Purpose: The page the "reset your password" email link opens.
 * Why: Supabase signs the person in briefly with a recovery session when the link is opened.
 * This page then lets them choose a new password, signs them out, and sends them to the login.
 * It sits outside the admin gate because the person cannot sign in yet.
 */

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";

import { supabase } from "@/lib/supabase";
import { usePageMeta } from "@/lib/usePageMeta";
import { adminPath } from "@/config/admin";
import { recoveryLinkFailed, validateNewPassword } from "@/lib/passwords";

type Stage = "checking" | "ready" | "invalid" | "done";

export function AdminResetPasswordPage() {
  usePageMeta("Set a new password | IkonKutz admin", "Private admin area.");

  const [stage, setStage] = useState<Stage>("checking");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const tag = document.createElement("meta");
    tag.name = "robots";
    tag.content = "noindex, nofollow";
    document.head.appendChild(tag);
    return () => tag.remove();
  }, []);

  useEffect(() => {
    // Expired or already-used links arrive with an error in the address.
    if (recoveryLinkFailed(window.location.hash) || recoveryLinkFailed(window.location.search)) {
      setStage("invalid");
      return;
    }

    let settled = false;
    const markReady = () => {
      settled = true;
      setStage("ready");
    };

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) markReady();
    });
    supabase.auth.getSession().then(({ data: s }) => {
      if (s.session) markReady();
    });

    // No session after a few seconds means the link was not a valid one.
    const timer = window.setTimeout(() => {
      if (!settled) setStage("invalid");
    }, 4000);

    return () => {
      window.clearTimeout(timer);
      data.subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const problem = validateNewPassword(next, confirm);
    if (problem) return setError(problem);

    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password: next });
    if (updateError) {
      setBusy(false);
      return setError("Could not save the new password. The link may have expired; request a new one.");
    }
    await supabase.auth.signOut();
    setBusy(false);
    setStage("done");
  }

  return (
    <main className="page-main admin-page">
      <div className="container admin-container admin-narrow">
        <span className="section-kicker">ADMIN</span>

        {stage === "checking" ? <p className="booking-helper-text">Checking your link...</p> : null}

        {stage === "invalid" ? (
          <>
            <h1>Link not valid</h1>
            <p className="admin-muted">This reset link has expired or was already used. Request a new one from the sign-in page.</p>
            <Link className="button button-primary" to={adminPath()}>Go to sign in</Link>
          </>
        ) : null}

        {stage === "ready" ? (
          <>
            <h1>Set a new password</h1>
            <form className="booking-fields" onSubmit={handleSubmit}>
              <label className="booking-field" htmlFor="rp-new">
                <span>New password</span>
                <input id="rp-new" type="password" autoComplete="new-password" value={next}
                  onChange={(e) => setNext(e.currentTarget.value)} required />
                <small className="field-help">At least 8 characters.</small>
              </label>
              <label className="booking-field" htmlFor="rp-confirm">
                <span>Repeat new password</span>
                <input id="rp-confirm" type="password" autoComplete="new-password" value={confirm}
                  onChange={(e) => setConfirm(e.currentTarget.value)} required />
              </label>
              {error ? <p className="field-error" role="alert">{error}</p> : null}
              <button className="button button-primary" type="submit" disabled={busy}>
                {busy ? "Saving..." : "Save password"}
              </button>
            </form>
          </>
        ) : null}

        {stage === "done" ? (
          <>
            <h1>Password changed</h1>
            <p className="admin-muted">You can now sign in with your new password.</p>
            <Link className="button button-primary" to={adminPath()}>Go to sign in</Link>
          </>
        ) : null}
      </div>
    </main>
  );
}
