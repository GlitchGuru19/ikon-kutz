/**
 * Purpose: Super admin screen to add, reset and remove barber logins.
 * Why: Lets the owner give a barber a login with a temporary password, without touching the
 * database. The barber is asked to change that password on the Account page.
 */

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";

import { AdminGate } from "@/shared/AdminGate";
import { useAdminSession } from "@/shared/useAdminSession";
import { adminPath } from "@/config/admin";
import {
  createAdmin, listAdmins, makeTemporaryPassword, removeAdmin, resetAdminPassword,
} from "@/lib/adminUsers";
import type { AdminUser } from "@/lib/adminUsers";

function AdminsContent() {
  const { session } = useAdminSession();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState(makeTemporaryPassword());
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      setAdmins(await listAdmins());
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { void refresh(); }, []);

  async function run(task: () => Promise<unknown>, success: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await task();
      setNotice(success);
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const shown = password;
    void run(async () => {
      await createAdmin(email.trim(), shown);
      setEmail("");
      setPassword(makeTemporaryPassword());
    }, `Login created for ${email.trim()}. Temporary password: ${shown}. Share it privately, they change it on the Account page.`);
  }

  function handleReset(user: AdminUser) {
    const fresh = makeTemporaryPassword();
    if (!window.confirm(`Set a new temporary password for ${user.email}? Their old password stops working.`)) return;
    void run(() => resetAdminPassword(user.id, fresh), `New temporary password for ${user.email}: ${fresh}. Share it privately.`);
  }

  function handleRemove(user: AdminUser) {
    if (!window.confirm(`Remove ${user.email}? They will no longer be able to sign in.`)) return;
    void run(() => removeAdmin(user.id), `${user.email} was removed.`);
  }

  return (
    <section className="admin-narrow" aria-labelledby="admins-title">
      <h1 id="admins-title">Admins</h1>
      <p className="admin-muted">Add a barber login. Give them the temporary password privately; they change it on their Account page.</p>

      <h2>Add an admin</h2>
      <form className="booking-fields" onSubmit={handleCreate}>
        <label className="booking-field" htmlFor="adm-email">
          <span>Email</span>
          <input id="adm-email" type="email" autoComplete="off" value={email}
            onChange={(e) => setEmail(e.currentTarget.value)} required />
        </label>
        <label className="booking-field" htmlFor="adm-pass">
          <span>Temporary password</span>
          <input id="adm-pass" type="text" autoComplete="off" value={password}
            onChange={(e) => setPassword(e.currentTarget.value)} required minLength={8} maxLength={72} />
          <small className="field-help">At least 8 characters. <button className="button button-text" type="button" onClick={() => setPassword(makeTemporaryPassword())}>Make a new one</button></small>
        </label>
        <button className="button button-primary" type="submit" disabled={busy}>
          {busy ? "Working..." : "Create login"}
        </button>
      </form>

      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {notice ? <p className="field-help" role="status">{notice}</p> : null}

      <h2>Current admins</h2>
      {loading ? <p className="admin-muted">Loading...</p> : (
        <ul className="admin-list">
          {admins.map((user) => (
            <li key={user.id} className="admin-list-row">
              <div>
                <strong>{user.email}</strong>
                <div className="admin-muted">
                  {user.role === "superadmin" ? "Super admin" : "Admin"}
                  {user.mustChange ? " · has not changed the temporary password yet" : ""}
                  {user.lastSignIn ? ` · last sign-in ${new Date(user.lastSignIn).toLocaleDateString()}` : " · never signed in"}
                </div>
              </div>
              {user.role === "admin" && user.id !== session?.user.id ? (
                <div className="admin-row-actions">
                  <button className="button button-outline" type="button" disabled={busy} onClick={() => handleReset(user)}>New password</button>
                  <button className="button button-text" type="button" disabled={busy} onClick={() => handleRemove(user)}>Remove</button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <Link className="button button-text" to={adminPath("account")}>My account</Link>
    </section>
  );
}

function SuperAdminOnly() {
  const { session } = useAdminSession();
  if (session?.user.app_metadata?.role !== "superadmin") {
    return (
      <section className="admin-narrow">
        <h1>Admins</h1>
        <p className="admin-muted">Only the super admin can manage logins.</p>
      </section>
    );
  }
  return <AdminsContent />;
}

export function AdminAdminsPage() {
  return (
    <AdminGate title="Admins">
      <SuperAdminOnly />
    </AdminGate>
  );
}
