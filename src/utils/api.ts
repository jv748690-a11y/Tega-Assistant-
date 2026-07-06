import type { Message } from "../types";

export async function sendMessage(messages: Message[]): Promise<string> {
  const payload = messages.map((m) => ({ role: m.role, content: m.content }));

  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: payload }),
  });

  if (!response.ok) {
    throw new Error("Failed to get a response from Tega");
  }

  const data = await response.json();
  return data.reply as string;
}
