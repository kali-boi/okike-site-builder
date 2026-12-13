// Claude (paid tier). Off until models.config.js enables it and ANTHROPIC_API_KEY is set.
// Uses the official SDK, loaded only when this provider is actually used.
import { ProviderError } from "../sse.js";

const SDK = "@anthropic-ai/sdk"; // kept in a variable so hosting bundlers don't try to include it
let clientPromise;
async function getClient(apiKey) {
  if (!clientPromise) {
    clientPromise = import(SDK)
      .then(({ default: Anthropic }) => new Anthropic({ apiKey }))
      .catch(() => {
        clientPromise = undefined;
        throw new ProviderError("Claude needs the @anthropic-ai/sdk package. Run: npm install", 500);
      });
  }
  return clientPromise;
}

export async function* stream({ model, system, messages, apiKey, signal, maxTokens = 64000 }) {
  const client = await getClient(apiKey);
  const s = client.beta.messages.stream(
    {
      model,
      max_tokens: maxTokens,
      system,
      messages,
      thinking: { type: "adaptive" },
      output_config: { effort: "medium" },
      // If Claude declines a request, the API retries it on a suitable fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    },
    { signal },
  );
  try {
    for await (const event of s) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") yield event.delta.text;
    }
    const final = await s.finalMessage();
    if (final.stop_reason === "refusal") throw new ProviderError("Claude declined this request", 400);
  } catch (e) {
    if (e instanceof ProviderError) throw e;
    throw new ProviderError(`Claude: ${e.message}`, e.status || 502);
  }
}
