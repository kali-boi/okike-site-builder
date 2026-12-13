// Groq: very fast open models with a free plan (no card). OpenAI-style API.
// Free plan limits are per model: about 30 requests a minute, 1,000 a day and
// 8,000 tokens a minute (prompt + reply), so each request's reply is kept small.
import { readSSE, failFromResponse, ProviderError } from "../sse.js";

const URL = "https://api.groq.com/openai/v1/chat/completions";

export async function* stream({ model, system, messages, apiKey, signal, maxTokens = 6000, maxOutput }) {
  const body = {
    model,
    stream: true,
    max_completion_tokens: Math.min(maxTokens, maxOutput || maxTokens),
    messages: [{ role: "system", content: system }, ...messages],
  };
  // GPT-OSS models think before answering; keep that short so the reply fits the free limits.
  if (model.startsWith("openai/gpt-oss")) {
    body.reasoning_effort = "low";
    body.include_reasoning = false;
  }
  const res = await fetch(URL, {
    method: "POST",
    signal,
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) await failFromResponse(res, "Groq");
  for await (const data of readSSE(res.body)) {
    if (data === "[DONE]") return;
    let json;
    try {
      json = JSON.parse(data);
    } catch {
      continue;
    }
    if (json.error) throw new ProviderError(`Groq: ${json.error.message || "error"}`, 502);
    const text = json.choices?.[0]?.delta?.content;
    if (text) yield text;
  }
}
