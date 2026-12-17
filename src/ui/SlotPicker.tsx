/**
 * SlotPicker
 * Displays available appointment time slots for users to select from during booking.
 * Shows date, time, and optional price for each available slot.
 */

import type { Slot } from "@/types";
import { formatPrettyDate } from "@/lib/utils";

interface SlotPickerProps {
  slots: Slot[];
  selectedDate: string;
  selectedTime: string;
  onSelect: (slot: Slot) => void;
}

export function SlotPicker({
  slots,
  selectedDate,
  selectedTime,
  onSelect,
}: SlotPickerProps) {
  const grouped = slots.reduce<Record<string, Slot[]>>((accumulator, slot) => {
    if (!accumulator[slot.date]) accumulator[slot.date] = [];
    accumulator[slot.date].push(slot);
    return accumulator;
  }, {});

  return (
    <div className="slot-groups">
      {Object.entries(grouped).map(([date, dateSlots]) => (
        <section key={date} className="card slot-group">
          <div className="slot-group-head">
            <h3>{formatPrettyDate(date)}</h3>
            <small>{dateSlots.length} slots</small>
          </div>

          <div className="slot-grid">
            {dateSlots.map((slot) => {
              const active = selectedDate === slot.date && selectedTime === slot.time;
              return (
                <button
                  key={slot.ID}
                  type="button"
                  className={`slot-button ${active ? "active" : ""}`}
                  onClick={() => onSelect(slot)}
                  disabled={slot.isBooked || slot.isLocked}
                >
                  <span>{slot.time}</span>
                  <small>
                    {slot.isLocked ? "Locked" : slot.isBooked ? "Booked" : "Available"}
                  </small>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
