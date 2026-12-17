
import { useEffect, useState } from "react";
import { getServices, type Service } from "../lib/services";

export default function SupabaseTestPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Purpose: Load services when the test page opens.
   * Why: Verifies that the application can retrieve database records.
   */
  useEffect(() => {
    async function loadServices() {
      try {
        setLoading(true);
        setError(null);

        const result = await getServices();
        setServices(result);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadServices();
  }, []);

  if (loading) {
    return <p>Loading services from Supabase...</p>;
  }

  if (error) {
    return <p>Database error: {error}</p>;
  }

  return (
    <main style={{ padding: "32px" }}>
      <h1>Supabase Connection Test</h1>

      <p>Successfully retrieved {services.length} services.</p>

      {services.map((service) => (
        <div key={service.id} style={{ marginBottom: "20px" }}>
          <h2>{service.name}</h2>
          <p>{service.description}</p>
          <p>K{service.price.toFixed(2)}</p>
          <p>{service.duration_minutes} minutes</p>
        </div>
      ))}
    </main>
  );
}
