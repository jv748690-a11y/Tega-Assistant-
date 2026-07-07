import ReactMarkdown from "react-markdown";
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
          className={`rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
            isUser
              ? "bg-ink text-paper rounded-br-sm whitespace-pre-wrap"
              : "bg-paper-dim text-ink rounded-bl-sm markdown-body"
          }`}
        >
          {isUser ? (
            message.content
          ) : (
            <ReactMarkdown
              components={{
                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                ul: ({ children }) => <ul className="list-disc pl-5 mb-2 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-5 mb-2 space-y-1">{children}</ol>,
                code: ({ children }) => (
                  <code className="bg-ink/10 rounded px-1.5 py-0.5 text-[13px] font-mono">{children}</code>
                ),
                pre: ({ children }) => (
                  <pre className="bg-ink text-paper rounded-lg p-3 overflow-x-auto text-[13px] font-mono mb-2">
                    {children}
                  </pre>
                ),
                strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                a: ({ children, href }) => (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-coral underline">
                    {children}
                  </a>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          )}
        </div>
      </div>
    </div>
  );
}
