import { useState } from "react";
import type { Conversation } from "../types";

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  onRename,
  isOpen,
  onClose,
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const startEditing = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditValue(conv.title);
  };

  const commitEdit = () => {
    if (editingId && editValue.trim()) {
      onRename(editingId, editValue.trim());
    }
    setEditingId(null);
  };

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-ink/30 z-30 md:hidden" onClick={onClose} />}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-72 bg-paper-dim border-r border-line flex flex-col transition-transform duration-200 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="p-4 border-b border-line">
          <button
            onClick={onNew}
            className="w-full bg-ink text-paper rounded-xl py-2.5 text-sm font-medium hover:bg-ink/85 transition-colors"
          >
            + New conversation
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {conversations.length === 0 && (
            <p className="text-xs text-ink-soft text-center mt-6 px-4">
              Your conversations will show up here.
            </p>
          )}
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`group flex items-center gap-2 rounded-lg px-3 py-2.5 mb-1 cursor-pointer text-sm transition-colors ${
                activeId === conv.id ? "bg-coral/15 text-ink" : "hover:bg-ink/5 text-ink-soft"
              }`}
              onClick={() => editingId !== conv.id && onSelect(conv.id)}
            >
              {editingId === conv.id ? (
                <input
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={commitEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitEdit();
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 bg-paper rounded px-2 py-1 text-sm outline-none ring-1 ring-coral"
                />
              ) : (
                <>
                  <span className="flex-1 truncate">{conv.title}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startEditing(conv);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-ink-soft hover:text-coral transition-opacity text-xs"
                    aria-label="Rename conversation"
                  >
                    ✎
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(conv.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-ink-soft hover:text-coral transition-opacity text-xs"
                    aria-label="Delete conversation"
                  >
                    ✕
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
