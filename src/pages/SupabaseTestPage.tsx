/**
 * TEMPORARY test page for the Supabase booking functions. Remove before launch.
 * Shows real availability for tomorrow and lets you create TEST bookings.
 */

import { useMemo, useState } from "react";
import { useServices } from "@/hooks/useServices";
import { useAvailableSlots } from "@/hooks/useAvailableSlots";
import { useCreateBooking } from "@/hooks/useCreateBooking";
import { toLocalDateKey } from "@/data/demoData";

export default function SupabaseTestPage() {
  const { services, loading: servicesLoading, error: servicesError } = useServices();
  const [serviceId, setServiceId] = useState<string | null>(null);

  // Tomorrow, as a "YYYY-MM-DD" local date.
  const date = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return toLocalDateKey(tomorrow);
  }, []);

  const { slots, loading, error, refresh } = useAvailableSlots(serviceId, date);
  const { submit, submitting, error: bookingError, confirmation, reset } =
    useCreateBooking();

  async function handleBook(time: string) {
    if (!serviceId) return;

    const result = await submit({
      serviceId,
      date,
      time,
      customerName: "Test Customer",
      customerPhone: "0971234567",
    });

    // Reload the times after every attempt, success or failure.
    refresh();
    if (result) console.log("Booking saved:", result);
  }

  if (servicesLoading) return <p style={{ padding: 32 }}>Loading services...</p>;
  if (servicesError) return <p style={{ padding: 32 }}>Error: {servicesError}</p>;

  return (
    <main style={{ padding: 32, maxWidth: 640 }}>
      <h1>Supabase booking test</h1>
      <p>Date being tested: <strong>{date}</strong> (tomorrow)</p>

      <h2>1. Pick a service</h2>
      {services.map((service) => (
        <button
          key={service.id}
          onClick={() => { setServiceId(service.id); reset(); }}
          style={{
            display: "block", marginBottom: 8, padding: "8px 12px",
            fontWeight: service.id === serviceId ? "bold" : "normal",
          }}
        >
          {service.name} · {service.duration_minutes} min · K{service.price}
        </button>
      ))}

      {serviceId && (
        <>
          <h2>2. Times (click a free one to create a TEST booking)</h2>
          {loading && <p>Loading times...</p>}
          {error && <p style={{ color: "crimson" }}>{error}</p>}
          {!loading && !error && slots.length === 0 && (
            <p>No times for this day (closed, or not bookable).</p>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {slots.map((slot) => (
              <button
                key={slot.time}
                disabled={!slot.isAvailable || submitting}
                onClick={() => handleBook(slot.time)}
                style={{
                  padding: "8px 12px",
                  opacity: slot.isAvailable ? 1 : 0.35,
                  textDecoration: slot.isAvailable ? "none" : "line-through",
                }}
              >
                {slot.time}
              </button>
            ))}
          </div>
        </>
      )}

      {submitting && <p>Saving booking...</p>}
      {bookingError && (
        <p style={{ color: "crimson" }}>
          Booking failed ({bookingError.code}): {bookingError.message}
        </p>
      )}
      {confirmation && (
        <p style={{ color: "green" }}>
          Saved! Reference {confirmation.reference}: {confirmation.serviceName},{" "}
          {confirmation.date} {confirmation.time}-{confirmation.endTime}, K
          {confirmation.price}
        </p>
      )}
    </main>
  );
}