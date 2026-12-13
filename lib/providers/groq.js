// Groq: very fast open models with a free plan (no card). OpenAI-style API.
// Free plan limits are per model: about 30 requests a minute, 1,000 a day and
// 8,000 tokens a minute. Groq counts the question plus the reply room asked for, so
// each request asks only for the reply room that still fits under that.
import { readSSE, failFromResponse, ProviderError } from "../sse.js";

const URL = "https://api.groq.com/openai/v1/chat/completions";

// Rough token count: JSON and English average about 3 to 4 characters a token, so this errs high.
export function estimateTokens(text) {
  return Math.ceil(String(text || "").length / 3.2);
}

export function replyRoom({ system, messages, maxTokens = 6000, maxOutput, tpm }) {
  const input = estimateTokens(system) + messages.reduce((n, m) => n + estimateTokens(m.content) + 8, 0);
  const cap = Math.min(maxTokens, maxOutput || maxTokens);
  if (!tpm) return { input, room: cap };
  return { input, room: Math.min(cap, Math.floor(tpm * 0.92) - input) };
}

export async function* stream({ model, system, messages, apiKey, signal, maxTokens = 6000, maxOutput, tpm }) {
  const { input, room } = replyRoom({ system, messages, maxTokens, maxOutput, tpm });
  if (room < 700) {
    // Too big for this model's free per-minute allowance: let the next model try.
    throw new ProviderError(`Groq: this request is too big for the free plan (about ${input} tokens)`, 413);
  }
  const body = {
    model,
    stream: true,
    max_completion_tokens: room,
    messages: [{ role: "system", content: system }, ...messages],
  };
  // GPT-OSS models think before answering; keep that short so the reply fits the free limits.
  if (model.startsWith("openai/gpt-oss")) {
    body.reasoning_effort = "low";
    body.include_reasoning = false;
  }
  // Qwen thinks out loud by default; keep only the answer.
  if (model.startsWith("qwen/")) body.reasoning_format = "hidden";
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
