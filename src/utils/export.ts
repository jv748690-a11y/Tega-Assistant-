import type { Message } from "../types";

export function exportConversation(title: string, messages: Message[]): void {
  const lines = messages
    .filter((m) => m.id !== "welcome")
    .map((m) => {
      const speaker = m.role === "user" ? "You" : "Tega";
      const time = new Date(m.timestamp).toLocaleString();
      return `${speaker} (${time}):\n${m.content}\n`;
    });

  const content = `${title}\n${"=".repeat(title.length)}\n\n${lines.join("\n")}`;
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
