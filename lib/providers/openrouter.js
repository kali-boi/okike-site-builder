// OpenRouter: one key, many models, including free ones (ids ending in ":free").
import { readSSE, failFromResponse, ProviderError } from "../sse.js";

const URL = "https://openrouter.ai/api/v1/chat/completions";

export async function* stream({ model, system, messages, apiKey, signal, maxTokens = 16000 }) {
  const res = await fetch(URL, {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-Title": "OKIKE Site Builder",
    },
    body: JSON.stringify({
      model,
      stream: true,
      max_tokens: maxTokens,
      messages: [{ role: "system", content: system }, ...messages],
    }),
  });
  if (!res.ok) await failFromResponse(res, "OpenRouter");
  for await (const data of readSSE(res.body)) {
    if (data === "[DONE]") return;
    let json;
    try {
      json = JSON.parse(data);
    } catch {
      continue; // OpenRouter sends ": keep-alive" comments and the like
    }
    if (json.error) throw new ProviderError(`OpenRouter: ${json.error.message || "error"}`, json.error.code || 502);
    const text = json.choices?.[0]?.delta?.content;
    if (text) yield text;
  }
}
