import { useState, type KeyboardEvent } from "react";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-line bg-paper px-4 py-4">
      <div className="max-w-2xl mx-auto flex items-end gap-3">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Talk to Tega..."
          rows={1}
          disabled={disabled}
          className="flex-1 resize-none bg-paper-dim rounded-2xl px-4 py-3 text-[15px] outline-none focus:ring-2 focus:ring-coral/40 max-h-32"
        />
        <button
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          className="bg-coral text-paper rounded-full w-11 h-11 flex items-center justify-center flex-shrink-0 disabled:opacity-40 hover:bg-coral-soft transition-colors"
          aria-label="Send message"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
