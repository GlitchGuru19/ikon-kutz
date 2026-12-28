/**
 * Purpose: Admin screen listing customers built from their bookings.
 * Why: Shows regulars, people who have not been in for a month (with a ready-written
 * WhatsApp message to bring them back), and repeat no-shows. No extra data entry needed.
 */

import { useEffect, useMemo, useState } from "react";
import { MessageCircle, Phone, Search } from "lucide-react";

import { AdminGate } from "@/shared/AdminGate";
import { ScissorsLoader } from "@/ui/ScissorsLoader";
import { supabase } from "@/lib/supabase";
import { listMembers } from "@/lib/moneyApi";
import { dateKey, phoneKey, searchDigits, whatsappLink } from "@/lib/money";
import { LAPSED_DAYS, REGULAR_VISITS, buildCustomers, inSegment, lastVisitLabel, winBackLink } from "@/lib/customers";
import type { BookingRow, Segment } from "@/lib/customers";

const SEGMENTS: { key: Segment; label: string }[] = [
  { key: "all", label: "Everyone" },
  { key: "regulars", label: `Regulars (${REGULAR_VISITS}+)` },
  { key: "lapsed", label: `Away ${LAPSED_DAYS}+ days` },
];

function CustomersView() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [memberKeys, setMemberKeys] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [segment, setSegment] = useState<Segment>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [{ data, error: loadError }, members] = await Promise.all([
        supabase.from("bookings").select("customer_name, customer_phone, starts_at, status").order("starts_at", { ascending: false }),
        listMembers().catch(() => []),
      ]);
      if (cancelled) return;
      if (loadError) setError("Could not load customers. Please try again.");
      else setBookings((data ?? []) as BookingRow[]);
      setMemberKeys(new Set(members.filter((m) => m.is_active).map((m) => phoneKey(m.phone))));
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const today = dateKey(new Date());
  const customers = useMemo(() => buildCustomers(bookings, today), [bookings, today]);
  const bookUrl = `${window.location.origin}/book`;

  const query = search.trim().toLowerCase();
  const digits = searchDigits(query);
  const visible = customers
    .filter((c) => inSegment(c, segment))
    .filter((c) => !query || c.name.toLowerCase().includes(query) || (digits.length > 0 && phoneKey(c.phone).includes(digits)));

  if (loading) return <ScissorsLoader label="Loading customers..." />;

  return (
    <section>
      <h1>Customers</h1>
      <p className="admin-muted">Built from bookings. People are matched by phone number.</p>

      <label className="admin-search">
        <Search size={16} strokeWidth={1.9} aria-hidden="true" />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or phone" aria-label="Search customers" />
      </label>

      <div className="admin-tabs" role="tablist" aria-label="Customer groups">
        {SEGMENTS.map((s) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={segment === s.key}
            className={`admin-tab${segment === s.key ? " is-active" : ""}`}
            onClick={() => setSegment(s.key)}
          >
            {s.label}
            <span>{customers.filter((c) => inSegment(c, s.key)).length}</span>
          </button>
        ))}
      </div>

      {error ? <p className="field-error" role="alert">{error}</p> : null}

      {visible.length === 0 ? (
        <p className="admin-muted">{customers.length === 0 ? "No customers yet. They appear here after their first booking." : "Nobody matches that."}</p>
      ) : (
        <ul className="member-list">
          {visible.map((c) => (
            <li className="member-card customer-card" key={c.key}>
              <div className="member-head">
                <div>
                  <strong>{c.name}</strong>
                  <a className="admin-phone" href={`tel:${c.phone}`}>
                    <Phone size={15} strokeWidth={1.9} aria-hidden="true" />
                    {c.phone}
                  </a>
                </div>
                {memberKeys.has(c.key) ? <span className="member-badge">Member</span> : null}
              </div>
              <p className="member-facts">
                <strong>{c.visits}</strong> visit{c.visits === 1 ? "" : "s"} · {lastVisitLabel(c)}
              </p>
              {c.upcoming > 0 ? <p className="member-facts">{c.upcoming} upcoming booking{c.upcoming === 1 ? "" : "s"}</p> : null}
              {c.noShows > 0 ? <p className="member-facts customer-warn">{c.noShows} no-show{c.noShows === 1 ? "" : "s"}</p> : null}
              <div className="admin-actions">
                <a
                  className="button button-outline"
                  href={segment === "lapsed" ? winBackLink(c, bookUrl) : whatsappLink(c.phone, "")}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={16} strokeWidth={1.9} /> {segment === "lapsed" ? "Invite back" : "WhatsApp"}
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AdminCustomersPage() {
  return (
    <AdminGate title="Customers">
      <CustomersView />
    </AdminGate>
  );
}
