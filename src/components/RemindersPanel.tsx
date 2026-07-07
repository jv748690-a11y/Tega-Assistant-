import { useState } from "react";
import type { Reminder } from "../types";

interface RemindersPanelProps {
  isOpen: boolean;
  onClose: () => void;
  reminders: Reminder[];
  onAdd: (text: string, remindAt: Date | null) => void;
  onToggle: (id: string, isDone: boolean) => void;
  onDelete: (id: string) => void;
}

export default function RemindersPanel({
  isOpen,
  onClose,
  reminders,
  onAdd,
  onToggle,
  onDelete,
}: RemindersPanelProps) {
  const [text, setText] = useState("");
  const [date, setDate] = useState("");

  if (!isOpen) return null;

  const handleAdd = () => {
    if (!text.trim()) return;
    onAdd(text.trim(), date ? new Date(date) : null);
    setText("");
    setDate("");
  };

  return (
    <div className="fixed inset-0 bg-ink/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-paper rounded-2xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-line">
          <h2 className="font-display text-lg font-semibold">Reminders</h2>
          <button onClick={onClose} className="text-ink-soft hover:text-ink text-sm">
            Close ✕
          </button>
        </div>

        <div className="px-5 py-4 border-b border-line space-y-2">
          <input
            type="text"
            placeholder="What do you want to be reminded of?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full bg-paper-dim rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-coral/40"
          />
          <div className="flex gap-2">
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="flex-1 bg-paper-dim rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-coral/40"
            />
            <button
              onClick={handleAdd}
              className="bg-coral text-paper rounded-xl px-4 text-sm font-medium hover:bg-coral-soft transition-colors"
            >
              Add
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {reminders.length === 0 && (
            <p className="text-sm text-ink-soft text-center mt-8">No reminders yet.</p>
          )}
          {reminders.map((r) => (
            <div
              key={r.id}
              className={`flex items-start gap-3 px-3 py-2.5 rounded-xl mb-1 ${
                r.isDone ? "opacity-50" : ""
              }`}
            >
              <input
                type="checkbox"
                checked={r.isDone}
                onChange={(e) => onToggle(r.id, e.target.checked)}
                className="mt-1 accent-coral"
              />
              <div className="flex-1">
                <p className={`text-sm ${r.isDone ? "line-through" : ""}`}>{r.text}</p>
                {r.remindAt && (
                  <p className="text-xs text-ink-soft mt-0.5">
                    {new Date(r.remindAt).toLocaleString()}
                  </p>
                )}
              </div>
              <button
                onClick={() => onDelete(r.id)}
                className="text-ink-soft hover:text-coral text-xs"
                aria-label="Delete reminder"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
