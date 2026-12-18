/**
 * Purpose: Loads active barber services from Supabase for React components.
 * Why: The public services menu and booking flow must use the same database records.
 * Inputs/Props: No arguments.
 * Output/Returns: The services list, loading state, and any loading error.
 */

import { useEffect, useState } from "react";
import { getServices } from "@/lib/services";
import type { Service } from "@/lib/services";

export function useServices() {
  // Holds the active services returned by the database.
  const [services, setServices] = useState<Service[]>([]);

  // Indicates whether the initial database request is still running.
  const [loading, setLoading] = useState(true);

  // Stores a readable error if Supabase cannot return the services.
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Prevents state updates if the component unmounts before the request finishes.
    let isMounted = true;

    async function loadServices() {
      try {
        setLoading(true);
        setError(null);

        // Retrieves only active services through the existing database function.
        const result = await getServices();

        if (isMounted) {
          setServices(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading services.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadServices();

    // Stops this effect from updating state after the component is removed.
    return () => {
      isMounted = false;
    };
  }, []);

  return { services, loading, error };
}