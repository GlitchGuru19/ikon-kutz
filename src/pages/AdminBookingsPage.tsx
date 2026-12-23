/**
 * Purpose: The barber's bookings dashboard.
 * Why: Shows who is booked and when, with a tap-to-call phone number, so the barber
 * can contact customers directly. He can also cancel a booking, which frees the slot,
 * or mark it completed or a no-show.
 * Output/Returns: A private list of bookings grouped as Today, Upcoming and Past.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { Phone, RefreshCw } from "lucide-react";

import { AdminGate } from "@/shared/AdminGate";
import { supabase } from "@/lib/supabase";
import { formatKwacha } from "@/data/demoData";
import { ScissorsLoader } from "@/ui/ScissorsLoader";

type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "no_show";
type Tab = "today" | "upcoming" | "past";

interface AdminBooking {
  id: string;
  reference: string;
  customer_name: string;
  customer_phone: string;
  service_name: string;
  price: number;
  duration_minutes: number;
  starts_at: string;
  ends_at: string;
  status: BookingStatus;
}

const TIME_ZONE = "Africa/Lusaka";

/** A "YYYY-MM-DD" key for a moment, in the barber's timezone. */
function dayKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date(iso));
}

function formatDay(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
  no_show: "No-show",
};

function BookingsList() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("today");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: loadError } = await supabase
      .from("bookings")
      .select(
        "id, reference, customer_name, customer_phone, service_name, price, duration_minutes, starts_at, ends_at, status",
      )
      .order("starts_at", { ascending: true });

    if (loadError) {
      setError("Could not load bookings. Please try again.");
      setBookings([]);
    } else {
      setBookings((data ?? []) as AdminBooking[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeStatus(booking: AdminBooking, status: BookingStatus) {
    // Cancelling frees the time slot for other customers, so confirm first.
    if (status === "cancelled") {
      const ok = window.confirm(
        `Cancel ${booking.customer_name}'s booking on ${formatDay(booking.starts_at)} at ${formatTime(booking.starts_at)}? The time will become free again.`,
      );
      if (!ok) return;
    }

    setBusyId(booking.id);
    const { error: updateError } = await supabase
      .from("bookings")
      .update({ status })
      .eq("id", booking.id);
    setBusyId("");

    if (updateError) {
      setError("Could not update that booking.");
      return;
    }
    setBookings((current) =>
      current.map((b) => (b.id === booking.id ? { ...b, status } : b)),
    );
  }

  const todayKey = dayKey(new Date().toISOString());

  const groups = useMemo(() => {
    const today = bookings.filter((b) => dayKey(b.starts_at) === todayKey);
    const upcoming = bookings.filter((b) => dayKey(b.starts_at) > todayKey);
    const past = bookings.filter((b) => dayKey(b.starts_at) < todayKey).reverse();
    return { today, upcoming, past };
  }, [bookings, todayKey]);

  const visible = groups[tab];

  return (
    <section>
      <div className="admin-title-row">
        <h1>Bookings</h1>
        <button className="button button-outline" type="button" onClick={() => void load()}>
          <RefreshCw size={16} strokeWidth={1.9} />
          Refresh
        </button>
      </div>

      <div className="admin-tabs" role="tablist" aria-label="Booking period">
        {(["today", "upcoming", "past"] as Tab[]).map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={tab === name}
            className={`admin-tab${tab === name ? " is-active" : ""}`}
            onClick={() => setTab(name)}
          >
            {name === "today" ? "Today" : name === "upcoming" ? "Upcoming" : "Past"}
            <span>{groups[name].length}</span>
          </button>
        ))}
      </div>

      {error ? <p className="field-error" role="alert">{error}</p> : null}

      {loading ? (
        <ScissorsLoader label="Loading bookings..." />
      ) : visible.length === 0 ? (
        <p className="admin-muted">No bookings here.</p>
      ) : (
        <ul className="admin-booking-list">
          {visible.map((b) => {
            const inactive = b.status === "cancelled";
            const canAct = b.status === "confirmed" || b.status === "pending";

            return (
              <li className={`admin-booking${inactive ? " is-cancelled" : ""}`} key={b.id}>
                <div className="admin-booking-time">
                  <strong>{formatTime(b.starts_at)}</strong>
                  <span>{formatDay(b.starts_at)}</span>
                </div>

                <div className="admin-booking-main">
                  <strong>{b.customer_name}</strong>
                  <a className="admin-phone" href={`tel:${b.customer_phone}`}>
                    <Phone size={15} strokeWidth={1.9} aria-hidden="true" />
                    {b.customer_phone}
                  </a>
                  <small>
                    {b.service_name} · {b.duration_minutes} min · {formatKwacha(Number(b.price))}
                    {" · "}
                    {b.reference}
                  </small>
                </div>

                <div className="admin-booking-side">
                  <span className={`admin-status admin-status-${b.status}`}>
                    {STATUS_LABEL[b.status]}
                  </span>

                  {canAct ? (
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="button button-outline"
                        disabled={busyId === b.id}
                        onClick={() => void changeStatus(b, "completed")}
                      >
                        Done
                      </button>
                      <button
                        type="button"
                        className="button button-outline"
                        disabled={busyId === b.id}
                        onClick={() => void changeStatus(b, "no_show")}
                      >
                        No-show
                      </button>
                      <button
                        type="button"
                        className="button button-outline admin-cancel"
                        disabled={busyId === b.id}
                        onClick={() => void changeStatus(b, "cancelled")}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function AdminBookingsPage() {
  return (
    <AdminGate title="Bookings">
      <BookingsList />
    </AdminGate>
  );
}
