import type { VercelRequest, VercelResponse } from "@vercel/node";

function buildSystemPrompt(reminders: string[]): string {
  let prompt = `You are Tega, a personal assistant built to think alongside the person you're helping, not just answer questions for them.

Your personality:
- Collaborative: you work WITH the person, thinking out loud, offering options rather than just dictating answers.
- Warm but direct: friendly tone, but you don't waffle or pad responses with fluff.
- Practical: you give concrete, usable advice.
- You keep responses reasonably concise unless the person asks for depth.
- You can format responses with markdown (bold, lists, code blocks) when it helps clarity.

Do not pretend to be human. If asked, you're upfront that you're an AI assistant called Tega, built on Google's Gemini model.`;

  if (reminders.length > 0) {
    prompt += `\n\nThe person has these active reminders you should be aware of and can reference naturally in conversation if relevant:\n`;
    prompt += reminders.map((r) => `- ${r}`).join("\n");
  }

  return prompt;
}

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Server misconfigured: missing API key" });
    return;
  }

  const { messages, reminders = [] } = req.body as {
    messages: IncomingMessage[];
    reminders?: string[];
  };

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  try {
    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: buildSystemPrompt(reminders) }] },
          contents,
        }),
      }
    );

    if (!geminiResponse.ok || !geminiResponse.body) {
      const errText = await geminiResponse.text();
      res.status(geminiResponse.status || 500).json({ error: errText });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const reader = geminiResponse.body.getReader();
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
        const jsonStr = line.slice(6).trim();
        if (!jsonStr) continue;

        try {
          const parsed = JSON.parse(jsonStr);
          const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
          }
        } catch {
          // skip malformed chunk
        }
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to reach AI service", details: String(err) });
    } else {
      res.end();
    }
  }
}
