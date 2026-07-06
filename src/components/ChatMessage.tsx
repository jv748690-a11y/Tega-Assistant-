import type { Message } from "../types";

export default function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div className={`flex gap-3 max-w-[80%] ${isUser ? "flex-row-reverse" : "flex-row"}`}>
        {!isUser && (
          <div className="w-8 h-8 rounded-full bg-coral text-paper flex items-center justify-center text-xs font-display font-semibold flex-shrink-0">
            T
          </div>
        )}
        <div
          className={`rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap ${
            isUser
              ? "bg-ink text-paper rounded-br-sm"
              : "bg-paper-dim text-ink rounded-bl-sm"
          }`}
        >
          {message.content}
        </div>
      </div>
    </div>
  );
}
