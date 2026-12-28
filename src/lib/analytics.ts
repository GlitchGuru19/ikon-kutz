/**
 * Purpose: Thin wrapper around PostHog so the rest of the app never touches it directly.
 * Why: Analytics must be optional and safe. With no VITE_POSTHOG_KEY set, every
 * function here does nothing, the PostHog code is never downloaded, and the site
 * behaves exactly as before. It also keeps one rule in one place: we never send
 * a customer's name or phone number, only anonymous counts of what happened.
 */

import { isAdminPath } from "@/config/admin";

type PostHogClient = typeof import("posthog-js").default;

const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || "https://us.i.posthog.com";

export const analyticsEnabled = Boolean(KEY);

let client: PostHogClient | null = null;
let loading: Promise<PostHogClient | null> | null = null;
let optedOut = false;

// Pages that are never tracked (the barber's own tools and the dev test page).
const IGNORED_PREFIXES = ["/supabase-test"];

function isIgnoredPath(path: string): boolean {
  if (isAdminPath(path)) return true;
  return IGNORED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/** Loads PostHog the first time it is needed. Resolves to null when disabled. */
function load(): Promise<PostHogClient | null> {
  if (!KEY) return Promise.resolve(null);
  if (client) return Promise.resolve(client);
  if (!loading) {
    loading = import("posthog-js")
      .then(({ default: posthog }) => {
        posthog.init(KEY, {
          api_host: HOST,
          // Only the few events we send ourselves. No clicking/typing capture.
          autocapture: false,
          capture_pageview: false,
          capture_pageleave: false,
          disable_session_recording: true,
          // Visitors stay anonymous; we never call identify().
          person_profiles: "identified_only",
          persistence: "localStorage",
          respect_dnt: true,
        });
        client = posthog;
        return posthog;
      })
      .catch(() => null);
  }
  return loading;
}

/** Stops (or resumes) tracking for this browser. Used for the signed-in barber. */
export function setTrackingOptOut(value: boolean): void {
  optedOut = value;
  if (client) {
    if (value) client.opt_out_capturing();
    else client.opt_in_capturing();
  }
}

/** Records a page view. Called when the route changes. */
export function trackPageView(path: string): void {
  if (!KEY || optedOut || isIgnoredPath(path)) return;
  void load().then((ph) => {
    if (ph && !optedOut) ph.capture("$pageview", { $current_url: window.location.href });
  });
}

/**
 * The only events the app sends. Properties are deliberately small and
 * contain no personal details.
 */
type AnalyticsEvent =
  | { name: "booking_step_reached"; props: { step: number } }
  | { name: "booking_confirmed"; props: { service: string } }
  | { name: "booking_failed"; props: { code: string } }
  | { name: "booking_cancelled"; props: Record<string, never> }
  | { name: "reference_copied"; props: Record<string, never> }
  | { name: "calendar_added"; props: Record<string, never> }
  | { name: "contact_clicked"; props: { kind: "call" | "whatsapp" | "directions" | "tiktok" } };

export function track<E extends AnalyticsEvent>(name: E["name"], props: E["props"]): void {
  if (!KEY || optedOut || isIgnoredPath(window.location.pathname)) return;
  void load().then((ph) => {
    if (ph && !optedOut) ph.capture(name, props);
  });
}
