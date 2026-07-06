import { useEffect, useRef, useState } from "react";
import type { Message } from "./types";
import { sendMessage } from "./utils/api";
import ChatMessage from "./components/ChatMessage";
import ChatInput from "./components/ChatInput";

const WELCOME: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hey, I'm Tega — think of me as a thinking partner, not just a Q&A bot. Tell me what's on your mind, or what you're trying to figure out, and we'll work through it together.",
  timestamp: Date.now(),
};

function App() {
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (text: string) => {
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setIsLoading(true);
    setError(null);

    try {
      const reply = await sendMessage(nextMessages.filter((m) => m.id !== "welcome"));
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply,
          timestamp: Date.now(),
        },
      ]);
    } catch {
      setError("Tega couldn't respond just now — check your connection or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-paper">
      <header className="border-b border-line px-6 py-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-coral text-paper flex items-center justify-center font-display font-semibold">
          T
        </div>
        <div>
          <h1 className="font-display text-lg font-semibold leading-tight">Tega</h1>
          <p className="text-xs text-ink-soft">Your collaborative assistant</p>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}

          {isLoading && (
            <div className="flex justify-start mb-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-coral text-paper flex items-center justify-center text-xs font-display font-semibold flex-shrink-0">
                  T
                </div>
                <div className="bg-paper-dim rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5 items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-ink-soft animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-ink-soft animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-ink-soft animate-bounce" />
                </div>
              </div>
            </div>
          )}

          {error && <p className="text-sm text-coral text-center mt-2">{error}</p>}
          <div ref={bottomRef} />
        </div>
      </main>

      <ChatInput onSend={handleSend} disabled={isLoading} />
    </div>
  );
}

export default App;
