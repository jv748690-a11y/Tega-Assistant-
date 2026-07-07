import type { Message } from "../types";

export async function streamMessage(
  messages: Message[],
  reminders: string[],
  onChunk: (text: string) => void
): Promise<void> {
  const payload = messages.map((m) => ({ role: m.role, content: m.content }));

  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: payload, reminders }),
  });

  if (!response.ok || !response.body) {
    throw new Error("Failed to get a response from Tega");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const payloadStr = line.slice(6).trim();
      if (payloadStr === "[DONE]") return;
      if (!payloadStr) continue;

      try {
        const parsed = JSON.parse(payloadStr);
        if (parsed.text) onChunk(parsed.text);
      } catch {
        // skip malformed chunk
      }
    }
  }
}
