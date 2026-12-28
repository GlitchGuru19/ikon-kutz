/**
 * Purpose: Admin screen for monthly members ("pay at the start of the month for N cuts").
 * Why: Members pay up front, so the barber must see at a glance who has paid, how many cuts
 * they have used, and who is late, and be able to nudge them. Reminders are a one-tap
 * pre-written WhatsApp message he sends himself; the website cannot send messages on its own.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { MessageCircle, Phone, Plus } from "lucide-react";

import { AdminGate } from "@/shared/AdminGate";
import { ScissorsLoader } from "@/ui/ScissorsLoader";
import {
  listBookingsForMembers,
  listMembers,
  listPlans,
  recordMemberPayment,
  saveMember,
  savePlan,
  setMemberActive,
} from "@/lib/moneyApi";
import type { Member, Plan } from "@/lib/moneyApi";
import {
  METHOD_LABEL,
  cleanPhone,
  cutsUsed,
  dateKey,
  formatKey,
  kwacha,
  reminderMessage,
  standingLabel,
  standingOf,
  whatsappLink,
} from "@/lib/money";
import type { BookingLike, PayMethod, Standing } from "@/lib/money";

const METHODS = Object.keys(METHOD_LABEL) as PayMethod[];
const URGENCY: Record<Standing, number> = { overdue: 0, unpaid: 1, due_soon: 2, active: 3 };

const parseNumber = (text: string): number | null => {
  const value = Number(text.replace(/,/g, "").trim());
  return Number.isFinite(value) && value >= 0 ? value : null;
};

function PlansPanel({ plans, onChanged }: { plans: Plan[]; onChanged: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [cuts, setCuts] = useState("2");
  const [price, setPrice] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cutsNumber = Number(cuts);
    const priceNumber = parseNumber(price);
    if (!name.trim() || !Number.isInteger(cutsNumber) || cutsNumber < 1 || priceNumber === null) {
      return setMessage("Give the plan a name, the number of cuts and the price.");
    }
    setBusy(true);
    setMessage("");
    try {
      await savePlan({ name, cuts_per_month: cutsNumber, price: priceNumber, is_active: true });
      setName("");
      setPrice("");
      setMessage("Plan saved.");
      await onChanged();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(plan: Plan) {
    try {
      await savePlan({ ...plan, is_active: !plan.is_active });
      await onChanged();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update.");
    }
  }

  return (
    <div className="admin-walkin">
      <button className="button button-outline" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Plans and prices ({plans.filter((p) => p.is_active).length})
      </button>
      {open ? (
        <div className="gallery-form">
          <p className="admin-muted">Changing a plan never changes members who already joined. Their price stays as it was.</p>
          {plans.length === 0 ? <p className="admin-muted">No plans yet. Example: 2 cuts a month for K80.</p> : null}
          <ul className="money-list">
            {plans.map((plan) => (
              <li className="money-row" key={plan.id}>
                <div className="money-row-main">
                  <strong>{plan.name}</strong>
                  <small>{plan.cuts_per_month} cut{plan.cuts_per_month === 1 ? "" : "s"} a month · {kwacha(plan.price)}{plan.is_active ? "" : " · hidden"}</small>
                </div>
                <button className="button button-text" type="button" onClick={() => void toggle(plan)}>
                  {plan.is_active ? "Hide" : "Show"}
                </button>
              </li>
            ))}
          </ul>
          <form className="booking-fields" onSubmit={submit}>
            <label className="booking-field" htmlFor="plan-name">
              <span>Plan name</span>
              <input id="plan-name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="2 cuts a month" />
            </label>
            <div className="admin-service-numbers">
              <label className="booking-field" htmlFor="plan-cuts">
                <span>Cuts per month</span>
                <input id="plan-cuts" inputMode="numeric" value={cuts} onChange={(e) => setCuts(e.target.value)} />
              </label>
              <label className="booking-field" htmlFor="plan-price">
                <span>Price (K)</span>
                <input id="plan-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="80" />
              </label>
            </div>
            {message ? <p className="admin-muted" role="status">{message}</p> : null}
            <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving..." : "Add plan"}</button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function MemberForm({
  plans,
  initial,
  onSaved,
  onCancel,
}: {
  plans: Plan[];
  initial?: Member;
  onSaved: (message: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [planId, setPlanId] = useState(initial?.plan_id ?? "");
  const [cuts, setCuts] = useState(String(initial?.cuts_per_month ?? ""));
  const [price, setPrice] = useState(initial ? String(initial.monthly_price) : "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  function choosePlan(id: string) {
    setPlanId(id);
    const plan = plans.find((p) => p.id === id);
    if (plan) {
      setCuts(String(plan.cuts_per_month));
      setPrice(String(plan.price));
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = cleanPhone(phone);
    const digits = cleaned.replace(/\D/g, "");
    const cutsNumber = Number(cuts);
    const priceNumber = parseNumber(price);
    if (!name.trim()) return setMessage("Enter the member's name.");
    if (digits.length < 9 || digits.length > 15) return setMessage("Enter a valid phone number.");
    if (!Number.isInteger(cutsNumber) || cutsNumber < 1) return setMessage("Enter how many cuts a month they get.");
    if (priceNumber === null) return setMessage("Enter the monthly price.");

    setBusy(true);
    setMessage("");
    try {
      await saveMember({
        id: initial?.id,
        name,
        phone: cleaned,
        plan_id: planId || null,
        cuts_per_month: cutsNumber,
        monthly_price: priceNumber,
        notes,
      });
      await onSaved(initial ? "Member updated." : `${name.trim()} added. Tap "Record payment" to start their month.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="booking-fields gallery-form" onSubmit={submit}>
      <label className="booking-field" htmlFor="mem-name">
        <span>Name</span>
        <input id="mem-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="booking-field" htmlFor="mem-phone">
        <span>Phone (the number they book with)</span>
        <input id="mem-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      </label>
      <label className="booking-field" htmlFor="mem-plan">
        <span>Plan</span>
        <select id="mem-plan" className="admin-select" value={planId} onChange={(e) => choosePlan(e.target.value)}>
          <option value="">Custom (type below)</option>
          {plans.filter((p) => p.is_active || p.id === planId).map((p) => (
            <option key={p.id} value={p.id}>{p.name} ({kwacha(p.price)})</option>
          ))}
        </select>
      </label>
      <div className="admin-service-numbers">
        <label className="booking-field" htmlFor="mem-cuts">
          <span>Cuts per month</span>
          <input id="mem-cuts" inputMode="numeric" value={cuts} onChange={(e) => setCuts(e.target.value)} required />
        </label>
        <label className="booking-field" htmlFor="mem-price">
          <span>Monthly price (K)</span>
          <input id="mem-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} required />
        </label>
      </div>
      <label className="booking-field" htmlFor="mem-notes">
        <span>Notes (optional)</span>
        <input id="mem-notes" value={notes} maxLength={300} onChange={(e) => setNotes(e.target.value)} />
      </label>
      {message ? <p className="field-error" role="alert">{message}</p> : null}
      <div className="admin-actions">
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving..." : initial ? "Save changes" : "Add member"}</button>
        <button className="button button-outline" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function PaymentPanel({ member, onDone }: { member: Member; onDone: (message: string) => Promise<void> }) {
  const [amount, setAmount] = useState(String(member.monthly_price));
  const [method, setMethod] = useState<PayMethod>("cash");
  const [day, setDay] = useState(dateKey(new Date()));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = parseNumber(amount);
    if (value === null || value <= 0) return setMessage("Enter the amount received.");
    setBusy(true);
    setMessage("");
    try {
      const result = await recordMemberPayment({ memberId: member.id, method, amount: value, paidOn: day });
      await onDone(`Recorded ${kwacha(result.amount)} from ${member.name}. Paid until ${formatKey(result.paid_until)}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not record.");
      setBusy(false);
    }
  }

  return (
    <form className="booking-fields member-pay" onSubmit={submit}>
      <div className="admin-service-numbers">
        <label className="booking-field" htmlFor={`pay-amount-${member.id}`}>
          <span>Amount (K)</span>
          <input id={`pay-amount-${member.id}`} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <label className="booking-field" htmlFor={`pay-method-${member.id}`}>
          <span>Paid by</span>
          <select id={`pay-method-${member.id}`} className="admin-select" value={method} onChange={(e) => setMethod(e.target.value as PayMethod)}>
            {METHODS.map((m) => <option key={m} value={m}>{METHOD_LABEL[m]}</option>)}
          </select>
        </label>
      </div>
      <label className="booking-field" htmlFor={`pay-day-${member.id}`}>
        <span>Date paid</span>
        <input id={`pay-day-${member.id}`} type="date" value={day} max={dateKey(new Date())} onChange={(e) => setDay(e.target.value)} />
      </label>
      {message ? <p className="field-error" role="alert">{message}</p> : null}
      <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving..." : "Save payment"}</button>
    </form>
  );
}

function MembersView() {
  const [members, setMembers] = useState<Member[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [bookings, setBookings] = useState<(BookingLike & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [payingId, setPayingId] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const today = dateKey(new Date());

  const load = useCallback(async () => {
    try {
      const [m, p, b] = await Promise.all([listMembers(), listPlans(), listBookingsForMembers()]);
      setMembers(m);
      setPlans(p);
      setBookings(b);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const active = useMemo(
    () =>
      members
        .filter((m) => m.is_active)
        .map((m) => ({ member: m, ...standingOf(m, today) }))
        .sort((a, b) => URGENCY[a.standing] - URGENCY[b.standing] || a.member.name.localeCompare(b.member.name)),
    [members, today],
  );
  const archived = members.filter((m) => !m.is_active);
  const attention = active.filter((a) => a.standing !== "active").length;

  async function afterChange(message: string) {
    setNotice(message);
    setAdding(false);
    setEditingId("");
    setPayingId("");
    await load();
  }

  async function archive(member: Member, activeNext: boolean) {
    if (!activeNext && !window.confirm(`Archive ${member.name}? Their history stays, and you can bring them back later.`)) return;
    try {
      await setMemberActive(member.id, activeNext);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update.");
    }
  }

  if (loading) return <ScissorsLoader label="Loading members..." />;

  return (
    <section>
      <h1>Members</h1>
      <p className="admin-muted">
        Monthly members pay at the start of the month for a set number of cuts. Members book on the site like everyone else, using the same phone number.
      </p>

      <div className="money-actions">
        <button className="button button-primary" type="button" aria-expanded={adding} onClick={() => { setAdding(!adding); setEditingId(""); }}>
          <Plus size={16} strokeWidth={1.9} /> Add a member
        </button>
        <PlansPanel plans={plans} onChanged={load} />
      </div>

      {adding ? <MemberForm plans={plans} onSaved={afterChange} onCancel={() => setAdding(false)} /> : null}

      {notice ? <p className="admin-muted member-notice" role="status">{notice}</p> : null}
      {error ? <p className="field-error" role="alert">{error}</p> : null}

      {active.length > 0 ? (
        <p className="admin-muted member-summary">
          {active.length} member{active.length === 1 ? "" : "s"}
          {attention > 0 ? ` · ${attention} need${attention === 1 ? "s" : ""} attention` : " · everyone is paid up"}
        </p>
      ) : (
        <p className="admin-muted">No members yet. Add a plan first, then add your first member.</p>
      )}

      <ul className="member-list">
        {active.map(({ member: m, standing, daysLeft }) => {
          const used = cutsUsed(m, bookings);
          const editing = editingId === m.id;
          return (
            <li className={`member-card is-${standing}`} key={m.id}>
              <div className="member-head">
                <div>
                  <strong>{m.name}</strong>
                  <a className="admin-phone" href={`tel:${m.phone}`}>
                    <Phone size={15} strokeWidth={1.9} aria-hidden="true" />
                    {m.phone}
                  </a>
                </div>
                <span className={`member-badge member-badge-${standing}`}>{standingLabel(standing, daysLeft)}</span>
              </div>

              <p className="member-facts">
                {m.cuts_per_month} cut{m.cuts_per_month === 1 ? "" : "s"} a month · {kwacha(Number(m.monthly_price))}
                {m.paid_until ? ` · paid until ${formatKey(m.paid_until)}` : ""}
              </p>
              {m.paid_until ? (
                <p className="member-facts">
                  <strong>{used}</strong> of {m.cuts_per_month} cuts used this period
                  {used > m.cuts_per_month ? ` (${used - m.cuts_per_month} over)` : ""}
                </p>
              ) : null}
              {m.notes ? <p className="admin-muted">{m.notes}</p> : null}

              <div className="admin-actions">
                <button className="button button-primary" type="button" onClick={() => setPayingId(payingId === m.id ? "" : m.id)}>
                  Record payment
                </button>
                {standing !== "active" ? (
                  <a className="button button-outline" href={whatsappLink(m.phone, reminderMessage(m, today))} target="_blank" rel="noreferrer">
                    <MessageCircle size={16} strokeWidth={1.9} /> Remind
                  </a>
                ) : null}
                <button className="button button-outline" type="button" onClick={() => { setEditingId(editing ? "" : m.id); setAdding(false); }}>
                  Edit
                </button>
                <button className="button button-outline" type="button" onClick={() => void archive(m, false)}>
                  Archive
                </button>
              </div>

              {payingId === m.id ? <PaymentPanel member={m} onDone={afterChange} /> : null}
              {editing ? <MemberForm plans={plans} initial={m} onSaved={afterChange} onCancel={() => setEditingId("")} /> : null}
            </li>
          );
        })}
      </ul>

      {archived.length > 0 ? (
        <div className="admin-walkin">
          <button className="button button-text" type="button" aria-expanded={showArchived} onClick={() => setShowArchived(!showArchived)}>
            Archived members ({archived.length})
          </button>
          {showArchived ? (
            <ul className="money-list">
              {archived.map((m) => (
                <li className="money-row" key={m.id}>
                  <div className="money-row-main">
                    <strong>{m.name}</strong>
                    <small>{m.phone}</small>
                  </div>
                  <button className="button button-outline" type="button" onClick={() => void archive(m, true)}>Bring back</button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

export function AdminMembersPage() {
  return (
    <AdminGate title="Members">
      <MembersView />
    </AdminGate>
  );
}
