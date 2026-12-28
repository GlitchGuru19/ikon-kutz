/**
 * Purpose: Admin screen where the barber records what he earned and spent, and sees profit.
 * Why: He wants to know how the business is doing. This is a notebook, not a payment system:
 * the website never takes money. Walk-ins, product sales and expenses are added by hand;
 * cuts from bookings are added with one tap when a booking is marked Done.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Download, Minus, Plus, Trash2 } from "lucide-react";

import { AdminGate } from "@/shared/AdminGate";
import { ScissorsLoader } from "@/ui/ScissorsLoader";
import { downloadCsv, toCsv } from "@/lib/csv";
import { addExpense, addSale, deleteExpense, deleteSale, listExpenses, listSales } from "@/lib/moneyApi";
import type { Expense, Sale } from "@/lib/moneyApi";
import {
  CATEGORY_LABEL,
  EXPENSE_CATEGORIES,
  METHOD_LABEL,
  dateKey,
  formatKey,
  inPeriod,
  kwacha,
  previousMonthPrefix,
  totalsFor,
} from "@/lib/money";
import type { ExpenseCategory, PayMethod, Period } from "@/lib/money";

const PERIODS: { key: Period; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "last_month", label: "Last month" },
];

const METHODS = Object.keys(METHOD_LABEL) as PayMethod[];

/** Accepts "80", "80.5" and "1,250"; returns null when it is not a usable amount. */
function parseAmount(text: string): number | null {
  const value = Number(text.replace(/,/g, "").trim());
  if (!Number.isFinite(value) || value <= 0 || value > 1_000_000) return null;
  return Math.round(value * 100) / 100;
}

function AddSaleForm({ onSaved }: { onSaved: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PayMethod>("cash");
  const [kind, setKind] = useState<"service" | "other">("service");
  const [what, setWhat] = useState("");
  const [day, setDay] = useState(dateKey(new Date()));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = parseAmount(amount);
    if (value === null) return setMessage("Enter the amount received, for example 100.");
    setBusy(true);
    setMessage("");
    try {
      await addSale({ amount: value, method, kind, description: what, day });
      setAmount("");
      setWhat("");
      setMessage(`Saved ${kwacha(value)}.`);
      await onSaved();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-walkin">
      <button className="button button-primary" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Plus size={16} strokeWidth={1.9} /> Record a sale
      </button>
      {open ? (
        <form className="booking-fields gallery-form" onSubmit={submit}>
          <div className="admin-service-numbers">
            <label className="booking-field" htmlFor="sale-amount">
              <span>Amount (K)</span>
              <input id="sale-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100" required />
            </label>
            <label className="booking-field" htmlFor="sale-method">
              <span>Paid by</span>
              <select id="sale-method" className="admin-select" value={method} onChange={(e) => setMethod(e.target.value as PayMethod)}>
                {METHODS.map((m) => <option key={m} value={m}>{METHOD_LABEL[m]}</option>)}
              </select>
            </label>
          </div>
          <div className="admin-service-numbers">
            <label className="booking-field" htmlFor="sale-kind">
              <span>Type</span>
              <select id="sale-kind" className="admin-select" value={kind} onChange={(e) => setKind(e.target.value as "service" | "other")}>
                <option value="service">Haircut or service</option>
                <option value="other">Product or other</option>
              </select>
            </label>
            <label className="booking-field" htmlFor="sale-day">
              <span>Date</span>
              <input id="sale-day" type="date" value={day} max={dateKey(new Date())} onChange={(e) => setDay(e.target.value)} required />
            </label>
          </div>
          <label className="booking-field" htmlFor="sale-what">
            <span>Note (optional)</span>
            <input id="sale-what" value={what} maxLength={120} onChange={(e) => setWhat(e.target.value)} placeholder="e.g. Walk-in, fade and beard" />
          </label>
          {message ? <p className="admin-muted" role="status">{message}</p> : null}
          <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving..." : "Save sale"}</button>
        </form>
      ) : null}
    </div>
  );
}

function AddExpenseForm({ onSaved }: { onSaved: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("products");
  const [note, setNote] = useState("");
  const [day, setDay] = useState(dateKey(new Date()));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = parseAmount(amount);
    if (value === null) return setMessage("Enter the amount spent, for example 45.");
    setBusy(true);
    setMessage("");
    try {
      await addExpense({ amount: value, category, note, day });
      setAmount("");
      setNote("");
      setMessage(`Saved ${kwacha(value)}.`);
      await onSaved();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-walkin">
      <button className="button button-outline" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Minus size={16} strokeWidth={1.9} /> Record an expense
      </button>
      {open ? (
        <form className="booking-fields gallery-form" onSubmit={submit}>
          <div className="admin-service-numbers">
            <label className="booking-field" htmlFor="exp-amount">
              <span>Amount (K)</span>
              <input id="exp-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="45" required />
            </label>
            <label className="booking-field" htmlFor="exp-category">
              <span>What for</span>
              <select id="exp-category" className="admin-select" value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
                {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
              </select>
            </label>
          </div>
          <label className="booking-field" htmlFor="exp-day">
            <span>Date</span>
            <input id="exp-day" type="date" value={day} max={dateKey(new Date())} onChange={(e) => setDay(e.target.value)} required />
          </label>
          <label className="booking-field" htmlFor="exp-note">
            <span>Note (optional)</span>
            <input id="exp-note" value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Clipper oil and blades" />
          </label>
          {message ? <p className="admin-muted" role="status">{message}</p> : null}
          <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving..." : "Save expense"}</button>
        </form>
      ) : null}
    </div>
  );
}

interface Row {
  id: string;
  type: "sale" | "expense";
  day: string;
  sortKey: string;
  title: string;
  detail: string;
  amount: number;
}

function MoneyView() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState<Period>("month");

  const today = dateKey(new Date());

  const load = useCallback(async () => {
    // Enough history for "last month" as well.
    const from = `${previousMonthPrefix(today)}-01`;
    try {
      const [s, e] = await Promise.all([listSales(from), listExpenses(from)]);
      setSales(s);
      setExpenses(e);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load.");
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => {
    void load();
  }, [load]);

  const totals = useMemo(() => totalsFor(sales, expenses, period, today), [sales, expenses, period, today]);

  const rows: Row[] = useMemo(() => {
    const saleRows: Row[] = sales
      .filter((s) => inPeriod(dateKey(s.sold_at), period, today))
      .map((s) => ({
        id: s.id,
        type: "sale",
        day: dateKey(s.sold_at),
        sortKey: s.sold_at,
        title: s.description || (s.kind === "membership" ? "Monthly plan" : s.kind === "other" ? "Product or other" : "Haircut"),
        detail: METHOD_LABEL[s.method],
        amount: s.amount,
      }));
    const expenseRows: Row[] = expenses
      .filter((e) => inPeriod(e.spent_on, period, today))
      .map((e) => ({
        id: e.id,
        type: "expense",
        day: e.spent_on,
        sortKey: `${e.spent_on}T00:00:00`,
        title: e.note || CATEGORY_LABEL[e.category],
        detail: CATEGORY_LABEL[e.category],
        amount: e.amount,
      }));
    return [...saleRows, ...expenseRows].sort((a, b) => b.sortKey.localeCompare(a.sortKey));
  }, [sales, expenses, period, today]);

  /** Saves the rows on screen (this period) as a spreadsheet file. */
  function exportCsv() {
    const label = PERIODS.find((p) => p.key === period)?.label ?? period;
    const csv = toCsv(
      ["Date", "Type", "Description", "Detail", "Amount (K)"],
      [...rows].reverse().map((r) => [r.day, r.type === "sale" ? "Sale" : "Expense", r.title, r.detail, r.type === "sale" ? r.amount : -r.amount]),
    );
    downloadCsv(`ikonkutz-money-${label.toLowerCase().replace(/\s+/g, "-")}-${today}.csv`, csv);
  }

  async function remove(row: Row) {
    const what = row.type === "sale" ? "sale" : "expense";
    if (!window.confirm(`Delete this ${what} (${row.title}, ${kwacha(row.amount)})? Use this only to fix a mistake.`)) return;
    try {
      if (row.type === "sale") await deleteSale(row.id);
      else await deleteExpense(row.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.");
    }
  }

  if (loading) return <ScissorsLoader label="Loading money..." />;

  const weekdayNote = period === "week" ? "Monday to today" : null;

  return (
    <section>
      <h1>Money</h1>
      <p className="admin-muted">A notebook of what comes in and goes out. The website never takes payments.</p>

      <div className="money-actions">
        <AddSaleForm onSaved={load} />
        <AddExpenseForm onSaved={load} />
      </div>

      <div className="admin-tabs" role="tablist" aria-label="Period">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            type="button"
            role="tab"
            aria-selected={period === p.key}
            className={`admin-tab${period === p.key ? " is-active" : ""}`}
            onClick={() => setPeriod(p.key)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {error ? <p className="field-error" role="alert">{error}</p> : null}

      <div className="admin-stats money-stats">
        <div className="admin-stat"><span>Money in</span><strong>{kwacha(totals.income)}</strong><small>{weekdayNote ?? "all sales"}</small></div>
        <div className="admin-stat"><span>Money out</span><strong>{kwacha(totals.expenses)}</strong><small>expenses</small></div>
        <div className={`admin-stat ${totals.profit < 0 ? "money-loss" : "money-profit"}`}>
          <span>Profit</span><strong>{kwacha(totals.profit)}</strong><small>{totals.profit < 0 ? "spent more than earned" : "in minus out"}</small>
        </div>
      </div>
      <p className="admin-muted money-split">
        Cuts and products {kwacha(totals.cuts)} · Monthly plans {kwacha(totals.memberships)}
      </p>

      {rows.length === 0 ? (
        <p className="admin-muted">Nothing recorded for this period yet.</p>
      ) : (
        <>
        <button className="button button-outline money-export" type="button" onClick={exportCsv}>
          <Download size={16} strokeWidth={1.9} /> Download as spreadsheet (CSV)
        </button>
        <ul className="money-list">
          {rows.map((row) => (
            <li className="money-row" key={`${row.type}-${row.id}`}>
              <div className="money-row-main">
                <strong>{row.title}</strong>
                <small>{formatKey(row.day)} · {row.detail}</small>
              </div>
              <span className={`money-amount ${row.type === "sale" ? "is-in" : "is-out"}`}>
                {row.type === "sale" ? "+" : "-"}{kwacha(row.amount)}
              </span>
              <button className="button button-text money-delete" type="button" aria-label={`Delete ${row.title}`} onClick={() => void remove(row)}>
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
        </>
      )}
    </section>
  );
}

export function AdminMoneyPage() {
  return (
    <AdminGate title="Money">
      <MoneyView />
    </AdminGate>
  );
}
