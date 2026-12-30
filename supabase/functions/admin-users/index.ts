// Purpose: Lets the super admin add, list, reset and remove barber (admin) logins.
// Why: Creating a login needs Supabase's secret key, which must never reach the browser.
// This function holds the key on the server and first checks that the caller really is a
// super admin. Customers never have logins, so only admins are managed here.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Who is calling? Ask Supabase to verify the token (never trust the browser's claim).
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: caller, error: callerError } = await admin.auth.getUser(token);
  if (callerError || !caller.user) return reply({ error: "Please sign in again." }, 401);
  if (caller.user.app_metadata?.role !== "superadmin") return reply({ error: "Only the super admin can do this." }, 403);

  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return reply({ error: "Bad request." }, 400); }
  const action = String(input.action ?? "");

  if (action === "list") {
    const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (error) return reply({ error: "Could not load admins." }, 500);
    const admins = data.users
      .filter((u) => u.app_metadata?.role === "admin" || u.app_metadata?.role === "superadmin")
      .map((u) => ({
        id: u.id,
        email: u.email,
        role: u.app_metadata.role,
        lastSignIn: u.last_sign_in_at ?? null,
        mustChange: u.user_metadata?.must_change_password === true,
      }))
      .sort((a, b) => (a.role === b.role ? String(a.email).localeCompare(String(b.email)) : a.role === "superadmin" ? -1 : 1));
    return reply({ admins });
  }

  if (action === "create") {
    const email = String(input.email ?? "").trim().toLowerCase();
    const password = String(input.password ?? "");
    if (!EMAIL.test(email)) return reply({ error: "Enter a valid email address." }, 400);
    if (password.length < 8 || password.length > 72) return reply({ error: "Password must be 8 to 72 characters." }, 400);
    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role: "admin" },
      user_metadata: { must_change_password: true },
    });
    if (error) {
      const taken = /already|registered|exists/i.test(error.message);
      return reply({ error: taken ? "That email already has a login." : "Could not create the login." }, taken ? 409 : 500);
    }
    return reply({ ok: true });
  }

  const id = String(input.id ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return reply({ error: "Bad request." }, 400);
  const { data: target, error: targetError } = await admin.auth.admin.getUserById(id);
  if (targetError || !target.user) return reply({ error: "Admin not found." }, 404);
  if (target.user.app_metadata?.role !== "admin") return reply({ error: "Only normal admins can be changed here." }, 403);

  if (action === "reset") {
    const password = String(input.password ?? "");
    if (password.length < 8 || password.length > 72) return reply({ error: "Password must be 8 to 72 characters." }, 400);
    const { error } = await admin.auth.admin.updateUserById(id, {
      password,
      user_metadata: { ...target.user.user_metadata, must_change_password: true },
    });
    if (error) return reply({ error: "Could not set the password." }, 500);
    return reply({ ok: true });
  }

  if (action === "remove") {
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) return reply({ error: "Could not remove the admin." }, 500);
    return reply({ ok: true });
  }

  return reply({ error: "Unknown action." }, 400);
});
