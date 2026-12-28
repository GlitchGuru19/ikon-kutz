/**
 * Purpose: Admin screen for choosing working days, opening hours and days off.
 * Why: The barber decides when customers can book. He switches days on or off and
 * picks times from dropdowns, so nothing has to be typed. Changes apply to /book at once.
 */

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Trash2 } from "lucide-react";

import { AdminGate } from "@/shared/AdminGate";
import { ScissorsLoader } from "@/ui/ScissorsLoader";
import {
  getBookingRules,
  getDaysOff,
  getWeeklyHours,
  removeDayOff,
  saveBookingRules,
  saveDayOff,
  saveWeeklyHours,
} from "@/lib/schedule";
import type { BookingRules, DayOff, WeeklyHour } from "@/lib/schedule";

const DAY_NAMES = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Time choices every 30 minutes from 05:00 to 22:00. */
const TIME_OPTIONS: string[] = Array.from({ length: 35 }, (_, i) => {
  const minutes = 5 * 60 + i * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
});

function TimeSelect({ id, label, value, onChange, disabled }: {
  id: string; label: string; value: string; disabled?: boolean; onChange: (v: string) => void;
}) {
  // Keep an unusual saved time selectable instead of silently changing it.
  const options = TIME_OPTIONS.includes(value) ? TIME_OPTIONS : [...TIME_OPTIONS, value].sort();
  return (
    <label className="schedule-time" htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        {options.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
    </label>
  );
}

const SLOT_CHOICES = [
  { value: 30, label: "Every 30 minutes" },
  { value: 45, label: "Every 45 minutes" },
  { value: 60, label: "Every hour" },
  { value: 90, label: "Every 1 hour 30 minutes" },
];
const WINDOW_CHOICES = [
  { value: 7, label: "1 week ahead" },
  { value: 14, label: "2 weeks ahead" },
  { value: 21, label: "3 weeks ahead" },
  { value: 30, label: "1 month ahead" },
  { value: 60, label: "2 months ahead" },
  { value: 90, label: "3 months ahead" },
];
const NOTICE_CHOICES = [
  { value: 0, label: "No notice needed" },
  { value: 30, label: "30 minutes" },
  { value: 60, label: "1 hour" },
  { value: 120, label: "2 hours" },
  { value: 180, label: "3 hours" },
  { value: 360, label: "6 hours" },
  { value: 1440, label: "1 day" },
];

function RuleSelect({ id, label, hint, value, choices, onChange }: {
  id: string; label: string; hint: string; value: number;
  choices: { value: number; label: string }[]; onChange: (v: number) => void;
}) {
  // Keep an unusual saved value selectable instead of silently changing it.
  const options = choices.some((c) => c.value === value)
    ? choices
    : [...choices, { value, label: `${value} (current)` }];
  return (
    <label className="rule-field" htmlFor={id}>
      <span className="rule-label">{label}</span>
      <select id={id} value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {options.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
      </select>
      <span className="admin-muted rule-hint">{hint}</span>
    </label>
  );
}

function todayKey(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lusaka" }).format(new Date());
}

function formatDate(key: string): string {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    .format(new Date(`${key}T12:00:00`));
}

function ScheduleEditor() {
  const [hours, setHours] = useState<WeeklyHour[]>([]);
  const [daysOff, setDaysOff] = useState<DayOff[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [rules, setRules] = useState<BookingRules | null>(null);

  const [offDate, setOffDate] = useState("");
  const [offClosed, setOffClosed] = useState(true);
  const [offOpen, setOffOpen] = useState("09:00");
  const [offClose, setOffClose] = useState("13:00");
  const [offNote, setOffNote] = useState("");

  const load = useCallback(async () => {
    try {
      const [h, d, r] = await Promise.all([getWeeklyHours(), getDaysOff(), getBookingRules()]);
      setHours(h);
      setDaysOff(d);
      setRules(r);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load the schedule.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function updateDay(weekday: number, patch: Partial<WeeklyHour>) {
    setHours((current) => current.map((row) => (row.weekday === weekday ? { ...row, ...patch } : row)));
  }

  async function handleSaveWeek() {
    setBusy(true);
    setMessage("");
    try {
      await saveWeeklyHours(hours);
      setMessage("Working hours saved. Customers see the change straight away.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveRules() {
    if (!rules) return;
    setBusy(true);
    setMessage("");
    try {
      await saveBookingRules(rules);
      setMessage("Booking rules saved. Customers see the change straight away.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddDayOff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!offDate) return;
    setBusy(true);
    setMessage("");
    try {
      await saveDayOff({
        exception_date: offDate,
        is_closed: offClosed,
        open_time: offClosed ? null : offOpen,
        close_time: offClosed ? null : offClose,
        note: offNote.trim() || null,
      });
      setOffDate("");
      setOffNote("");
      setMessage("Date saved.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save that date.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(date: string) {
    try {
      await removeDayOff(date);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not remove that date.");
    }
  }

  if (loading) return <ScissorsLoader label="Loading schedule..." />;

  return (
    <section>
      <h1>Schedule</h1>
      <p className="admin-muted">Choose the days you work and your hours. Customers can only book open days.</p>

      <ul className="schedule-list">
        {hours.map((row) => (
          <li className={`schedule-row${row.is_open ? "" : " is-off"}`} key={row.weekday}>
            <label className="schedule-toggle">
              <input type="checkbox" checked={row.is_open} onChange={(e) => updateDay(row.weekday, { is_open: e.target.checked })} />
              <strong>{DAY_NAMES[row.weekday]}</strong>
              <span>{row.is_open ? "Open" : "Closed"}</span>
            </label>

            {row.is_open ? (
              <div className="schedule-times">
                <TimeSelect id={`open-${row.weekday}`} label="Opens" value={row.open_time} onChange={(v) => updateDay(row.weekday, { open_time: v })} />
                <TimeSelect id={`close-${row.weekday}`} label="Closes" value={row.close_time} onChange={(v) => updateDay(row.weekday, { close_time: v })} />
              </div>
            ) : null}
          </li>
        ))}
      </ul>

      <button className="button button-primary" type="button" disabled={busy} onClick={() => void handleSaveWeek()}>
        {busy ? "Saving..." : "Save working hours"}
      </button>

      {message ? <p className="admin-muted schedule-message" role="status">{message}</p> : null}

      {rules ? (
        <>
          <h2 className="admin-subheading">Booking rules</h2>
          <p className="admin-muted">How customers see your times. Bookings already made are not changed.</p>
          <div className="rule-grid">
            <RuleSelect id="rule-slot" label="Start times" hint="Gap between times customers can pick." value={rules.slot_interval_minutes} choices={SLOT_CHOICES} onChange={(v) => setRules({ ...rules, slot_interval_minutes: v })} />
            <RuleSelect id="rule-window" label="Booking window" hint="How far ahead customers can book." value={rules.booking_window_days} choices={WINDOW_CHOICES} onChange={(v) => setRules({ ...rules, booking_window_days: v })} />
            <RuleSelect id="rule-notice" label="Minimum notice" hint="Booking closes this long before a time." value={rules.min_notice_minutes} choices={NOTICE_CHOICES} onChange={(v) => setRules({ ...rules, min_notice_minutes: v })} />
          </div>
          <button className="button button-primary" type="button" disabled={busy} onClick={() => void handleSaveRules()}>
            {busy ? "Saving..." : "Save booking rules"}
          </button>
        </>
      ) : null}

      <h2 className="admin-subheading">Days off and special days</h2>
      <p className="admin-muted">For holidays or a short day. These override the weekly pattern for that date.</p>

      <form className="booking-fields gallery-form" onSubmit={handleAddDayOff}>
        <label className="booking-field" htmlFor="off-date">
          <span>Date</span>
          <input id="off-date" type="date" min={todayKey()} value={offDate} onChange={(e) => setOffDate(e.target.value)} required />
        </label>

        <label className="gallery-consent">
          <input type="checkbox" checked={offClosed} onChange={(e) => setOffClosed(e.target.checked)} />
          <span>Closed all day</span>
        </label>

        {!offClosed ? (
          <div className="schedule-times">
            <TimeSelect id="off-open" label="Opens" value={offOpen} onChange={setOffOpen} />
            <TimeSelect id="off-close" label="Closes" value={offClose} onChange={setOffClose} />
          </div>
        ) : null}

        <label className="booking-field" htmlFor="off-note">
          <span>Note (optional)</span>
          <input id="off-note" type="text" maxLength={80} placeholder="e.g. Public holiday" value={offNote} onChange={(e) => setOffNote(e.target.value)} />
        </label>

        <button className="button button-outline" type="submit" disabled={busy || !offDate}>Add date</button>
      </form>

      {daysOff.length === 0 ? (
        <p className="admin-muted">No special dates.</p>
      ) : (
        <ul className="schedule-list">
          {daysOff.map((day) => (
            <li className="schedule-row" key={day.exception_date}>
              <div>
                <strong>{formatDate(day.exception_date)}</strong>
                <span className="admin-muted">
                  {" "}{day.is_closed ? "Closed" : `${day.open_time} to ${day.close_time}`}
                  {day.note ? ` · ${day.note}` : ""}
                </span>
              </div>
              <button className="button button-outline admin-cancel" type="button" onClick={() => void handleRemove(day.exception_date)} aria-label={`Remove ${day.exception_date}`}>
                <Trash2 size={16} /> Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AdminSchedulePage() {
  return (
    <AdminGate title="Schedule">
      <ScheduleEditor />
    </AdminGate>
  );
}
