// Reads a Server-Sent Events body from fetch() and yields each `data:` payload.
export async function* readSSE(body) {
  const decoder = new TextDecoder();
  let buffer = "";
  for await (const chunk of body) {
    buffer += decoder.decode(chunk, { stream: true });
    let idx;
    while ((idx = buffer.search(/\r?\n\r?\n/)) !== -1) {
      const raw = buffer.slice(0, idx);
      buffer = buffer.slice(idx).replace(/^\r?\n\r?\n/, "");
      const data = raw
        .split(/\r?\n/)
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).replace(/^ /, ""))
        .join("\n");
      if (data) yield data;
    }
  }
  const rest = buffer.trim();
  if (rest.startsWith("data:")) yield rest.slice(5).trim();
}

// Error with an HTTP status so the handler can decide whether to try a fallback model.
export class ProviderError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function failFromResponse(res, who) {
  let detail = "";
  try {
    detail = (await res.text()).slice(0, 300);
  } catch {}
  const friendly =
    res.status === 429
      ? `${who} free limit reached for now`
      : res.status === 401 || res.status === 403
        ? `${who} rejected the API key`
        : `${who} returned an error (${res.status})`;
  const err = new ProviderError(friendly, res.status);
  err.detail = detail;
  throw err;
}
