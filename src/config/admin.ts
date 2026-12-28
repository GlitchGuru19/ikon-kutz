/**
 * Purpose: The web address of the barber's admin area.
 * Why: Visitors and bots guess "/admin" first. Setting VITE_ADMIN_PATH in .env.local (and in the
 * hosting settings) moves the admin area to a private address, and "/admin" then shows the
 * normal "page not found" screen. This is only an extra layer: the real protection is the
 * sign-in and the database rules, which no address can bypass.
 * The value is read from the environment (not written in the code) so it is not in the public repo.
 */

const raw = ((import.meta.env.VITE_ADMIN_PATH as string | undefined) ?? "").trim().replace(/^\/+|\/+$/g, "");

/** Letters, digits and dashes only; anything else falls back to the default so the site never breaks. */
export const ADMIN_BASE = /^[a-z0-9-]{4,60}$/i.test(raw) ? raw : "admin";

/** "/your-private-path" or "/your-private-path/money". */
export function adminPath(sub = ""): string {
  return `/${ADMIN_BASE}${sub ? `/${sub}` : ""}`;
}

/** True for the admin area itself and anything under it. */
export function isAdminPath(pathname: string): boolean {
  const base = adminPath();
  return pathname === base || pathname.startsWith(`${base}/`);
}
