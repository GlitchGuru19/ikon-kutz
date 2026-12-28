/**
 * Purpose: Sends a page view on every route change and keeps the barber out of the numbers.
 * Why: Single-page apps do not reload on navigation, so page views must be sent by hand.
 * Renders nothing.
 */

import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { setTrackingOptOut, trackPageView } from "@/lib/analytics";
import { useAdminSession } from "@/shared/useAdminSession";

export function AnalyticsTracker() {
  const { pathname } = useLocation();
  const { isAdmin } = useAdminSession();

  // Anyone signed in as admin is never counted.
  useEffect(() => {
    setTrackingOptOut(isAdmin);
  }, [isAdmin]);

  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  return null;
}
