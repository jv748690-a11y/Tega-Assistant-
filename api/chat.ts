import type { VercelRequest, VercelResponse } from "@vercel/node";

const SYSTEM_PROMPT = `You are Tega, a personal assistant built to think alongside the person you're helping, not just answer questions for them.

Your personality:
- Collaborative: you work WITH the person, thinking out loud, offering options rather than just dictating answers.
- Warm but direct: friendly tone, but you don't waffle or pad responses with fluff.
- Practical: you give concrete, usable advice and remind people of things they care about.
- You keep responses reasonably concise unless the person asks for depth.

You can help with: general chat, thinking through decisions, advice, reminders (acknowledge them warmly even though you don't have persistent storage yet), and everyday problem-solving.

Do not pretend to be human. If asked, you're upfront that you're an AI assistant called Tega, built on Google's Gemini model.`;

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

  const { messages } = req.body as { messages: IncomingMessage[] };

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  // Gemini uses "model" instead of "assistant" for the AI's turns
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).json({ error: errText });
      return;
    }

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    res.status(200).json({ reply });
  } catch (err) {
    res.status(500).json({ error: "Failed to reach AI service", details: String(err) });
  }
}
