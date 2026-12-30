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

// The barber's own pages are never tracked.
function isIgnoredPath(path: string): boolean {
  return isAdminPath(path);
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
          // PostHog can switch extra recorders on from its dashboard settings. None of them are wanted,
          // because each one records the page address and would reveal the private admin path.
          enable_heatmaps: false,
          capture_dead_clicks: false,
          capture_performance: false,
          capture_exceptions: false,
          disable_surveys: true,
          disable_web_experiments: true,
          disable_conversations: true,
          advanced_disable_flags: true,
          // Last line of defence: nothing leaves the browser while an admin page is open.
          // Also drops PostHog's own "$opt_in" marker, which would otherwise carry the admin address.
          before_send: (event) =>
            optedOut || isIgnoredPath(window.location.pathname) || event?.event === "$opt_in" ? null : event,
        });
        // Session replay records the whole screen and the page address. It is never wanted here, even if it
        // gets switched on in the PostHog dashboard, so it is stopped as soon as PostHog starts.
        posthog.stopSessionRecording();
        client = posthog;
        return posthog;
      })
      .catch(() => null);
  }
  return loading;
}

/** Stops (or resumes) tracking for this browser. Used for the signed-in barber. */
export function setTrackingOptOut(value: boolean): void {
  // Our own flag is the only switch. PostHog's opt_in_capturing() sends an "$opt_in" event of its own,
  // which would reveal the private admin address whenever a page re-checks the sign-in.
  optedOut = value;
}

/** Records a page view. Called when the route changes. */
export function trackPageView(path: string): void {
  // Entering an admin page: make sure nothing is being recorded from here on.
  if (client && isIgnoredPath(path)) client.stopSessionRecording();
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
