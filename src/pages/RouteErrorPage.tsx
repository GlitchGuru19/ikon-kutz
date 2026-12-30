/**
 * Purpose: Friendly screen shown when a page crashes or fails to load.
 * Why: Without it, visitors would see a technical developer error. A reload also fixes
 * the common case where an old open tab asks for a page file that has since been replaced.
 */

import { useEffect } from "react";
import { Link, useRouteError } from "react-router-dom";
import { Home, RotateCw } from "lucide-react";

import { usePageMeta } from "@/lib/usePageMeta";
import { reportError } from "@/lib/errorReporting";

export function RouteErrorPage() {
  const error = useRouteError();
  usePageMeta("Something went wrong | IkonKutz", "Something went wrong. Please try again.");

  // Developers can still see the cause in the browser console.
  console.error(error);

  // Tells the owner (through Sentry, when switched on) that a visitor saw this screen.
  useEffect(() => {
    reportError(error);
  }, [error]);

  return (
    <main className="error-screen">
      <div className="error-screen-inner">
        <span className="section-kicker">SOMETHING WENT WRONG</span>
        <h1>That didn't load.</h1>
        <p>It's not you. Please try again in a moment. If it keeps happening, message the barber on WhatsApp.</p>
        <div className="error-screen-actions">
          <button className="button button-primary" type="button" onClick={() => window.location.reload()}>
            <RotateCw size={17} /> Try again
          </button>
          <Link className="button button-outline" to="/">
            <Home size={17} /> Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
