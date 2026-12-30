/**
 * Purpose: Sends crash reports to Sentry so the owner finds out when the site breaks for someone.
 * Why: Without it, a customer who hits an error just leaves and nobody knows. Like analytics, it is
 * optional and safe: with no VITE_SENTRY_DSN set it does nothing and the Sentry code is never downloaded.
 * Privacy: no personal data, no screen recording, no performance tracing, no click/typing/network
 * breadcrumbs, and the private admin address is replaced before anything leaves the browser.
 */

import { ADMIN_BASE } from "@/config/admin";

const DSN = import.meta.env.VITE_SENTRY_DSN as string | undefined;

export const errorReportingEnabled = Boolean(DSN);

type SentryModule = typeof import("@sentry/browser");
let loading: Promise<SentryModule | null> | null = null;

/** Replaces the private admin address everywhere inside a report (pure, so it can be tested). */
export function scrubAdminPath<T>(event: T, adminBase: string = ADMIN_BASE): T {
  const escaped = adminBase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`/${escaped}(?=[/"?#\\\\]|$)`, "g");
  try {
    return JSON.parse(JSON.stringify(event).replace(pattern, "/admin-area")) as T;
  } catch {
    return event;
  }
}

function load(): Promise<SentryModule | null> {
  if (!DSN) return Promise.resolve(null);
  if (!loading) {
    loading = import("@sentry/browser")
      .then((Sentry) => {
        Sentry.init({
          dsn: DSN,
          environment: window.location.hostname === "localhost" ? "development" : "production",
          // Errors only: no tracing, no session replay.
          tracesSampleRate: 0,
          integrations: [
            Sentry.breadcrumbsIntegration({ dom: false, fetch: false, xhr: false, history: true }),
          ],
          ignoreErrors: ["ResizeObserver loop", "Non-Error promise rejection captured"],
          denyUrls: [/^chrome-extension:\/\//i, /^moz-extension:\/\//i, /^safari-extension:\/\//i],
          beforeSend: (event) => scrubAdminPath(event),
          beforeBreadcrumb: (crumb) => scrubAdminPath(crumb),
        });
        return Sentry;
      })
      .catch(() => null);
  }
  return loading;
}

/** Starts listening for crashes once the page has settled, so it never slows the first paint. */
export function initErrorReporting(): void {
  if (!DSN) return;
  const start = () => void load();
  if (document.readyState === "complete") window.setTimeout(start, 1500);
  else window.addEventListener("load", () => window.setTimeout(start, 1500), { once: true });
}

/** Reports an error the app caught itself (for example from the crash screen). */
export function reportError(error: unknown): void {
  if (!DSN) return;
  void load().then((Sentry) => Sentry?.captureException(error));
}
