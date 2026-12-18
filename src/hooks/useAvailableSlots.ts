/**
 * Purpose: Loads real availability for the chosen service and date.
 * Why: Replaces the fake demo booked times with live database availability.
 * Inputs: serviceId and date ("YYYY-MM-DD"). Pass null until both are chosen.
 * Output: slots, loading, a readable error, and refresh() to reload them.
 */

import { useCallback, useEffect, useState } from "react";
import { getAvailableSlots } from "@/lib/bookings";
import type { AvailableSlot } from "@/lib/bookings";

export function useAvailableSlots(
  serviceId: string | null,
  date: string | null,
) {
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Changing this number forces the effect below to run again.
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // Nothing to load until a service and a date are both chosen.
    if (!serviceId || !date) {
      setSlots([]);
      setLoading(false);
      setError(null);
      return;
    }

    // If the customer changes service or date mid-request, the older
    // response is ignored so it cannot overwrite the newer one.
    let cancelled = false;

    setLoading(true);
    setError(null);

    getAvailableSlots(serviceId, date)
      .then((result) => {
        if (!cancelled) setSlots(result);
      })
      .catch((err) => {
        if (!cancelled) {
          setSlots([]);
          setError(
            err instanceof Error ? err.message : "Could not load available times.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [serviceId, date, reloadCount]);

  // Lets the page reload times, e.g. after "that time was just taken".
  const refresh = useCallback(() => setReloadCount((count) => count + 1), []);

  return { slots, loading, error, refresh };
}