/**
 * Purpose: Starts the React application and mounts the public IkonKutz router.
 * Why: A single entry point keeps rendering predictable and avoids initializing analytics, API clients, or server-state providers in this UI-only iteration.
 * Inputs/Props: The existing root element from index.html.
 * Output/Returns: Renders the application into the browser document; no value is returned.
 */

import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "@fontsource-variable/manrope";
import "@fontsource-variable/newsreader";
import { router } from "@/router";
import { hideSplashWhenReady } from "@/lib/splash";
import { initErrorReporting } from "@/lib/errorReporting";
import "@/styles.css";

// Mounts only the public router. No React Query, analytics, toast service, or backend provider is initialized here.
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);

// Lift the scissors splash screen once the page is ready (at most about 3 seconds).
hideSplashWhenReady();

// Starts crash reporting after the page has loaded (does nothing without VITE_SENTRY_DSN).
initErrorReporting();
