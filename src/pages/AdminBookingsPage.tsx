/**
 * Purpose: The barber's bookings dashboard.
 * Why: Shows who is booked and when, with a tap-to-call phone number, so the barber
 * can contact customers directly. He can also cancel a booking, which frees the slot,
 * or mark it completed or a no-show.
 * Output/Returns: A private list of bookings grouped as Today, Upcoming and Past.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Phone, Plus, RefreshCw, Search } from "lucide-react";
import { addSale, listMembers } from "@/lib/moneyApi";
import type { Member } from "@/lib/moneyApi";
import { METHOD_LABEL, coverageFor, coverageLabel, findMember, kwacha, phoneKey, searchDigits } from "@/lib/money";
import type { Coverage, PayMethod } from "@/lib/money";

import { AdminGate } from "@/shared/AdminGate";
import { supabase } from "@/lib/supabase";
import { formatKwacha } from "@/data/demoData";
import { ScissorsLoader } from "@/ui/ScissorsLoader";
import { useServices } from "@/hooks/useServices";
import { BookingError, UNEXPECTED_ERROR_MESSAGE, adminCreateBooking } from "@/lib/bookings";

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


/** Adds days to a "YYYY-MM-DD" key. */
function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Cancelled and no-show bookings do not count towards numbers or income. */
const counts = (b: AdminBooking) => b.status === "confirmed" || b.status === "pending" || b.status === "completed";

function StatsRow({ bookings }: { bookings: AdminBooking[] }) {
  const today = dayKey(new Date().toISOString());
  const weekEnd = addDays(today, 6);
  const monthPrefix = today.slice(0, 7);

  const todayCount = bookings.filter((b) => counts(b) && dayKey(b.starts_at) === today).length;
  const week = bookings.filter((b) => counts(b) && dayKey(b.starts_at) >= today && dayKey(b.starts_at) <= weekEnd);
  const weekIncome = week.reduce((sum, b) => sum + Number(b.price), 0);
  const monthCuts = bookings.filter((b) => b.status === "completed" && dayKey(b.starts_at).startsWith(monthPrefix)).length;

  const cards = [
    { label: "Today", value: String(todayCount), hint: "bookings" },
    { label: "Next 7 days", value: String(week.length), hint: "bookings" },
    { label: "Expected", value: formatKwacha(weekIncome), hint: "list prices, next 7 days" },
    { label: "Cuts done", value: String(monthCuts), hint: "this month. See Money for takings" },
  ];

  return (
    <div className="admin-stats">
      {cards.map((card) => (
        <div className="admin-stat" key={card.label}>
          <span>{card.label}</span>
          <strong>{card.value}</strong>
          <small>{card.hint}</small>
        </div>
      ))}
    </div>
  );
}

/** Lets the barber add a booking for someone who called or walked in. */
function WalkInForm({ onAdded }: { onAdded: () => Promise<void> }) {
  const { services } = useServices();
  const [open, setOpen] = useState(false);
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(dayKey(new Date().toISOString()));
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await adminCreateBooking({
        serviceId: serviceId || services[0]?.id || "",
        date,
        time,
        customerName: name,
        customerPhone: phone.replace(/[^\d+]/g, ""),
      });
      setMessage(`Booked ${result.time} on ${result.date} (${result.reference}).`);
      setName("");
      setPhone("");
      setTime("");
      await onAdded();
    } catch (err) {
      setMessage(err instanceof BookingError ? err.message : UNEXPECTED_ERROR_MESSAGE);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-walkin">
      <button className="button button-outline" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Plus size={16} strokeWidth={1.9} />
        Add a walk-in or phone booking
      </button>

      {open ? (
        <form className="booking-fields gallery-form" onSubmit={handleSubmit}>
          <label className="booking-field" htmlFor="walkin-service">
            <span>Service</span>
            <select id="walkin-service" className="admin-select" value={serviceId || services[0]?.id || ""} onChange={(e) => setServiceId(e.target.value)}>
              {services.map((service) => (
                <option key={service.id} value={service.id}>{service.name} ({service.duration_minutes} min)</option>
              ))}
            </select>
          </label>

          <div className="admin-service-numbers">
            <label className="booking-field" htmlFor="walkin-date">
              <span>Date</span>
              <input id="walkin-date" type="date" value={date} min={dayKey(new Date().toISOString())} onChange={(e) => setDate(e.target.value)} required />
            </label>
            <label className="booking-field" htmlFor="walkin-time">
              <span>Start time</span>
              <input id="walkin-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </label>
          </div>

          <label className="booking-field" htmlFor="walkin-name">
            <span>Customer name</span>
            <input id="walkin-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="booking-field" htmlFor="walkin-phone">
            <span>Phone number</span>
            <input id="walkin-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </label>

          {message ? <p className="admin-muted" role="status">{message}</p> : null}

          <button className="button button-primary" type="submit" disabled={busy || !time || services.length === 0}>
            {busy ? "Adding..." : "Add booking"}
          </button>
        </form>
      ) : null}
    </div>
  );
}

function BookingsList() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("today");
  const [busyId, setBusyId] = useState("");

  const [search, setSearch] = useState("");
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [notice, setNotice] = useState("");
  // The booking whose "record the sale" panel is open, and what is typed in it.
  const [completingId, setCompletingId] = useState("");
  const [saleAmount, setSaleAmount] = useState("");
  const [saleMethod, setSaleMethod] = useState<PayMethod>("cash");
  const [saleBusy, setSaleBusy] = useState(false);
  const [saleMessage, setSaleMessage] = useState("");

  // quiet = refresh in the background without showing the loader or clearing the list.
  const load = useCallback(async (quiet = false) => {
    if (!quiet) {
      setLoading(true);
      setError("");
    }

    const [{ data, error: loadError }, memberList] = await Promise.all([
      supabase
        .from("bookings")
        .select(
          "id, reference, customer_name, customer_phone, service_name, price, duration_minutes, starts_at, ends_at, status",
        )
        .order("starts_at", { ascending: true }),
      listMembers().catch(() => [] as Member[]),
    ]);
    setMembers(memberList);

    if (loadError) {
      // A failed background refresh keeps the list on screen and stays silent.
      if (!quiet) {
        setError("Could not load bookings. Please try again.");
        setBookings([]);
      }
    } else {
      setBookings((data ?? []) as AdminBooking[]);
      setUpdatedAt(new Date());
    }
    if (!quiet) setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // New bookings appear on their own: every minute, and when the barber comes back to this tab.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") void load(true);
    };
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  async function changeStatus(booking: AdminBooking, status: BookingStatus) {
    // Cancelling frees the time slot for other customers, so confirm first.
    if (status === "cancelled") {
      const ok = window.confirm(
        `Cancel ${booking.customer_name}'s booking on ${formatDay(booking.starts_at)} at ${formatTime(booking.starts_at)}? The time will become free again.`,
      );
      if (!ok) return false;
    }

    setBusyId(booking.id);
    const { error: updateError } = await supabase
      .from("bookings")
      .update({ status })
      .eq("id", booking.id);
    setBusyId("");

    if (updateError) {
      setError("Could not update that booking.");
      return false;
    }
    setBookings((current) =>
      current.map((b) => (b.id === booking.id ? { ...b, status } : b)),
    );
    return true;
  }

  /** Done on a member's covered cut needs no sale (they prepaid). Anything else offers to record one. */
  async function startDone(booking: AdminBooking, coverage: Coverage | null) {
    setNotice("");
    if (coverage?.kind === "covered") {
      if (await changeStatus(booking, "completed")) {
        setNotice(`${booking.customer_name}: member cut done. No sale needed, it is covered by their plan.`);
      }
      return;
    }
    setCompletingId(booking.id);
    setSaleAmount(String(Number(booking.price)));
    setSaleMethod("cash");
    setSaleMessage(
      coverage?.kind === "no_cuts"
        ? "This member has used all their cuts, so charge this one."
        : coverage
          ? "Their plan is not paid for this date. Collect payment, or record this cut as a sale."
          : "",
    );
  }

  async function finishDone(booking: AdminBooking, recordSale: boolean) {
    const amount = Number(saleAmount.replace(/,/g, ""));
    if (recordSale && (!Number.isFinite(amount) || amount <= 0)) {
      setSaleMessage("Enter the amount received.");
      return;
    }
    setSaleBusy(true);
    const done = await changeStatus(booking, "completed");
    if (done && recordSale) {
      try {
        await addSale({
          amount,
          method: saleMethod,
          description: `${booking.service_name}: ${booking.customer_name}`,
          bookingId: booking.id,
        });
        setNotice(`Done. Recorded ${kwacha(amount)} from ${booking.customer_name}.`);
      } catch (err) {
        setError(`Marked Done, but the sale was not saved: ${err instanceof Error ? err.message : "try again"}. Add it on the Money page.`);
      }
    } else if (done) {
      setNotice("Marked Done. No sale recorded.");
    }
    setSaleBusy(false);
    if (done) setCompletingId("");
  }

  const todayKey = dayKey(new Date().toISOString());

  const groups = useMemo(() => {
    const today = bookings.filter((b) => dayKey(b.starts_at) === todayKey);
    const upcoming = bookings.filter((b) => dayKey(b.starts_at) > todayKey);
    const past = bookings.filter((b) => dayKey(b.starts_at) < todayKey).reverse();
    return { today, upcoming, past };
  }, [bookings, todayKey]);

  // While searching, look through every booking (all tabs) by name, phone or reference.
  const query = search.trim().toLowerCase();
  const digits = searchDigits(query);
  const searching = query.length > 0;
  const visible = searching
    ? bookings
        .filter(
          (b) =>
            b.customer_name.toLowerCase().includes(query) ||
            b.reference.toLowerCase().includes(query) ||
            (digits.length > 0 && phoneKey(b.customer_phone).includes(digits)),
        )
        .reverse()
    : groups[tab];

  return (
    <section>
      <div className="admin-title-row">
        <h1>Bookings</h1>
        <button className="button button-outline" type="button" onClick={() => void load(true)}>
          <RefreshCw size={16} strokeWidth={1.9} />
          Refresh
        </button>
      </div>

      {updatedAt ? (
        <p className="admin-muted admin-updated">
          Updates by itself. Last checked {formatTime(updatedAt.toISOString())}.
        </p>
      ) : null}

      <StatsRow bookings={bookings} />

      <WalkInForm onAdded={load} />

      <label className="admin-search">
        <Search size={16} strokeWidth={1.9} aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, phone or reference"
          aria-label="Search bookings"
        />
      </label>

      <div className="admin-tabs" role="tablist" aria-label="Booking period" hidden={searching}>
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
      {notice ? <p className="admin-muted member-notice" role="status">{notice}</p> : null}

      {loading ? (
        <ScissorsLoader label="Loading bookings..." />
      ) : visible.length === 0 ? (
        <p className="admin-muted">{searching ? "No bookings match that search." : "No bookings here."}</p>
      ) : (
        <ul className="admin-booking-list">
          {visible.map((b) => {
            const inactive = b.status === "cancelled";
            const canAct = b.status === "confirmed" || b.status === "pending";
            const member = counts(b) ? findMember(members, b.customer_phone) : undefined;
            const coverage: Coverage | null = member ? coverageFor(member, b, bookings) : null;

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
                  {coverage ? (
                    <span className={`booking-member${coverage.kind === "covered" ? "" : " is-warn"}`}>
                      {coverageLabel(coverage)}
                    </span>
                  ) : null}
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
                        onClick={() => void startDone(b, coverage)}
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

                {completingId === b.id ? (
                  <div className="booking-sale">
                    <p><strong>Record the sale?</strong></p>
                    <div className="admin-service-numbers">
                      <label className="booking-field" htmlFor={`sale-amt-${b.id}`}>
                        <span>Amount (K)</span>
                        <input id={`sale-amt-${b.id}`} inputMode="decimal" value={saleAmount} onChange={(e) => setSaleAmount(e.target.value)} />
                      </label>
                      <label className="booking-field" htmlFor={`sale-how-${b.id}`}>
                        <span>Paid by</span>
                        <select id={`sale-how-${b.id}`} className="admin-select" value={saleMethod} onChange={(e) => setSaleMethod(e.target.value as PayMethod)}>
                          {(Object.keys(METHOD_LABEL) as PayMethod[]).map((m) => <option key={m} value={m}>{METHOD_LABEL[m]}</option>)}
                        </select>
                      </label>
                    </div>
                    {saleMessage ? <p className="admin-muted" role="status">{saleMessage}</p> : null}
                    <div className="admin-actions">
                      <button type="button" className="button button-primary" disabled={saleBusy} onClick={() => void finishDone(b, true)}>
                        Save sale and mark Done
                      </button>
                      <button type="button" className="button button-outline" disabled={saleBusy} onClick={() => void finishDone(b, false)}>
                        Done, no sale
                      </button>
                      <button type="button" className="button button-text" disabled={saleBusy} onClick={() => setCompletingId("")}>
                        Close
                      </button>
                    </div>
                  </div>
                ) : null}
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
