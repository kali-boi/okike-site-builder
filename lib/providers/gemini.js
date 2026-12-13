// Google Gemini API (free tier available from Google AI Studio).
import { readSSE, failFromResponse, ProviderError } from "../sse.js";

export async function* stream({ model, system, messages, apiKey, signal, maxTokens = 16000, json = false }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;
  const res = await fetch(url, {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      generationConfig: { maxOutputTokens: maxTokens, ...(json ? { responseMimeType: "application/json" } : {}) },
    }),
  });
  if (!res.ok) await failFromResponse(res, "Gemini");
  for await (const data of readSSE(res.body)) {
    let json;
    try {
      json = JSON.parse(data);
    } catch {
      continue;
    }
    if (json.error) throw new ProviderError(`Gemini: ${json.error.message || "error"}`, json.error.code || 502);
    const parts = json.candidates?.[0]?.content?.parts || [];
    for (const p of parts) if (p.text && !p.thought) yield p.text;
  }
}
