/**
 * Purpose: Loads the open / full / closed status of each bookable day.
 * Output: days, loading, a readable error, and refresh() to reload.
 */

import { useCallback, useEffect, useState } from "react";
import { getBookableDays } from "@/lib/bookings";
import type { BookableDay } from "@/lib/bookings";

export function useBookableDays() {
  const [days, setDays] = useState<BookableDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    getBookableDays()
      .then((result) => {
        if (!cancelled) setDays(result);
      })
      .catch((err) => {
        if (!cancelled) {
          setDays([]);
          setError(err instanceof Error ? err.message : "Could not load dates.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  const refresh = useCallback(() => setReloadCount((count) => count + 1), []);

  return { days, loading, error, refresh };
}