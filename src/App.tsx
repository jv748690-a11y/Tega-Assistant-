import { useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import type { Conversation, Message, Reminder } from "./types";
import { streamMessage } from "./utils/api";
import { supabase } from "./utils/supabase";
import {
  listConversations,
  createConversation,
  deleteConversation,
  loadConversationMessages,
  saveConversationMessage,
  touchConversation,
  renameConversation,
} from "./utils/conversations";
import { listReminders, addReminder, toggleReminder, deleteReminder } from "./utils/reminders";
import { exportConversation } from "./utils/export";
import ChatMessage from "./components/ChatMessage";
import ChatInput from "./components/ChatInput";
import Auth from "./components/Auth";
import Sidebar from "./components/Sidebar";
import RemindersPanel from "./components/RemindersPanel";
import SuggestedPrompts from "./components/SuggestedPrompts";

const WELCOME: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hey, I'm Tega — think of me as a thinking partner, not just a Q&A bot. Tell me what's on your mind, and we'll work through it together.",
  timestamp: Date.now(),
};

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    const stored = localStorage.getItem("tega-theme");
    if (stored) return stored === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("tega-theme", isDark ? "dark" : "light");
  }, [isDark]);

  // --- Auth ---
  useEffect(() => {
    let isInitialCheckDone = false;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (!isInitialCheckDone) {
        isInitialCheckDone = true;
        setAuthLoading(false);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // --- Load conversations + reminders once logged in ---
  useEffect(() => {
    if (!session) return;

    listConversations(session.user.id).then(async (convs) => {
      setConversations(convs);
      if (convs.length > 0) {
        setActiveConversationId(convs[0].id);
      } else {
        const fresh = await createConversation(session.user.id);
        if (fresh) {
          setConversations([fresh]);
          setActiveConversationId(fresh.id);
        }
      }
    });

    listReminders(session.user.id).then(setReminders);
  }, [session]);

  // --- Load messages when active conversation changes ---
  useEffect(() => {
    if (!activeConversationId) return;
    loadConversationMessages(activeConversationId).then((history) => {
      setMessages(history.length > 0 ? history : [WELCOME]);
    });
  }, [activeConversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const refreshReminders = () => {
    if (session) listReminders(session.user.id).then(setReminders);
  };

  const handleSend = async (text: string) => {
    if (!session || !activeConversationId) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    const nextMessages = [...messages.filter((m) => m.id !== "welcome"), userMessage];
    setMessages(nextMessages);
    setIsLoading(true);
    setError(null);

    saveConversationMessage(session.user.id, activeConversationId, userMessage);

    // Auto-title the conversation from the first message
    const conv = conversations.find((c) => c.id === activeConversationId);
    if (conv && conv.title === "New conversation") {
      const title = text.slice(0, 40) + (text.length > 40 ? "..." : "");
      renameConversation(activeConversationId, title);
      setConversations((prev) =>
        prev.map((c) => (c.id === activeConversationId ? { ...c, title } : c))
      );
    } else {
      touchConversation(activeConversationId);
    }

    const activeReminders = reminders.filter((r) => !r.isDone).map((r) => r.text);

    const assistantId = crypto.randomUUID();
    setMessages((prev) => [...prev, { id: assistantId, role: "assistant", content: "", timestamp: Date.now() }]);

    let fullText = "";

    try {
      await streamMessage(nextMessages, activeReminders, (chunk) => {
        fullText += chunk;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: fullText } : m))
        );
      });

      if (fullText) {
        saveConversationMessage(session.user.id, activeConversationId, {
          id: assistantId,
          role: "assistant",
          content: fullText,
          timestamp: Date.now(),
        });
      }
    } catch {
      setError("Tega couldn't respond just now — check your connection or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewConversation = async () => {
    if (!session) return;
    const fresh = await createConversation(session.user.id);
    if (fresh) {
      setConversations((prev) => [fresh, ...prev]);
      setActiveConversationId(fresh.id);
      setIsSidebarOpen(false);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    await deleteConversation(id);
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (activeConversationId === id) {
        setActiveConversationId(remaining[0]?.id ?? null);
        if (remaining.length === 0) {
          handleNewConversation();
        }
      }
      return remaining;
    });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setMessages([WELCOME]);
    setConversations([]);
    setActiveConversationId(null);
  };

  if (authLoading) {
    return <div className="h-screen flex items-center justify-center bg-paper text-ink-soft">Loading...</div>;
  }

  if (!session) {
    return <Auth />;
  }

  const isEmptyConversation = messages.length === 1 && messages[0].id === "welcome";

  return (
    <div className="h-screen flex bg-paper">
      <Sidebar
        conversations={conversations}
        activeId={activeConversationId}
        onSelect={(id) => {
          setActiveConversationId(id);
          setIsSidebarOpen(false);
        }}
        onNew={handleNewConversation}
        onDelete={handleDeleteConversation}
        onRename={(id, title) => {
          renameConversation(id, title);
          setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));
        }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-line px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden text-ink-soft hover:text-ink"
              aria-label="Open menu"
            >
              ☰
            </button>
            <div className="w-9 h-9 rounded-full bg-coral text-paper flex items-center justify-center font-display font-semibold">
              T
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold leading-tight">Tega</h1>
              <p className="text-xs text-ink-soft hidden sm:block">Your collaborative assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-3 md:gap-4">
            <button
              onClick={() => {
                const activeConv = conversations.find((c) => c.id === activeConversationId);
                exportConversation(activeConv?.title ?? "Tega conversation", messages);
              }}
              className="text-xs text-ink-soft hover:text-ink transition-colors hidden sm:inline"
              aria-label="Export conversation"
            >
              ⬇ Export
            </button>
            <button
              onClick={() => setIsDark((prev) => !prev)}
              className="text-xs text-ink-soft hover:text-ink transition-colors"
              aria-label="Toggle dark mode"
            >
              {isDark ? "☀️" : "🌙"}
            </button>
            <button
              onClick={() => setIsRemindersOpen(true)}
              className="text-xs text-ink-soft hover:text-ink transition-colors flex items-center gap-1"
            >
              🔔<span className="hidden sm:inline">Reminders</span>
              {reminders.filter((r) => !r.isDone).length > 0 && (
                <span className="bg-coral text-paper rounded-full w-4 h-4 text-[10px] flex items-center justify-center">
                  {reminders.filter((r) => !r.isDone).length}
                </span>
              )}
            </button>
            <button onClick={handleSignOut} className="text-xs text-ink-soft hover:text-ink transition-colors">
              <span className="hidden sm:inline">Sign out</span>
              <span className="sm:hidden">⎋</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-2xl mx-auto">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}

            {isEmptyConversation && !isLoading && (
              <SuggestedPrompts onSelect={handleSend} />
            )}

            {isLoading && messages[messages.length - 1]?.content === "" && (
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

      <RemindersPanel
        isOpen={isRemindersOpen}
        onClose={() => setIsRemindersOpen(false)}
        reminders={reminders}
        onAdd={async (text, remindAt) => {
          if (!session) return;
          await addReminder(session.user.id, text, remindAt);
          refreshReminders();
        }}
        onToggle={async (id, isDone) => {
          await toggleReminder(id, isDone);
          refreshReminders();
        }}
        onDelete={async (id) => {
          await deleteReminder(id);
          refreshReminders();
        }}
      />
    </div>
  );
}

export default App;
