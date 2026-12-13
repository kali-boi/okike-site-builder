// Provider streaming and fallback, with the network faked (no keys, no internet).
import { test } from "node:test";
import assert from "node:assert/strict";
import { PassThrough } from "node:stream";

process.env.GEMINI_API_KEY = "fake-gemini";
process.env.OPENROUTER_API_KEY = "fake-openrouter";
const { generateHandler } = await import("../lib/handler.js");
const gemini = await import("../lib/providers/gemini.js");

function sseBody(lines) {
  const enc = new TextEncoder();
  return new ReadableStream({
    start(c) {
      for (const l of lines) c.enqueue(enc.encode(`data: ${l}\n\n`));
      c.close();
    },
  });
}

test("Gemini stream yields text and skips thought parts", async () => {
  globalThis.fetch = async (url, init) => {
    assert.match(url, /gemini-3\.8-flash:streamGenerateContent\?alt=sse/);
    assert.equal(init.headers["x-goog-api-key"], "k");
    return new Response(sseBody([
      JSON.stringify({ candidates: [{ content: { parts: [{ text: "thinking", thought: true }, { text: "Hel" }] } }] }),
      JSON.stringify({ candidates: [{ content: { parts: [{ text: "lo" }] } }] }),
    ]));
  };
  let out = "";
  for await (const t of gemini.stream({ model: "gemini-3.8-flash", system: "s", messages: [{ role: "user", content: "u" }], apiKey: "k" })) out += t;
  assert.equal(out, "Hello");
});

test("falls back from a rate-limited Gemini to OpenRouter", async () => {
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(url);
    if (url.includes("googleapis")) return new Response("quota", { status: 429 });
    return new Response(sseBody([
      ": keep-alive",
      JSON.stringify({ choices: [{ delta: { content: "Done.\n<<<FILE index.html>>>\n<h1>x</h1>\n<<<END FILE>>>" } }] }),
      "[DONE]",
    ]));
  };
  const req = new PassThrough();
  req.method = "POST";
  req.headers = { "x-forwarded-for": "1.2.3.4" };
  req.end(JSON.stringify({ mode: "create", prompt: "a site", model: "gemini-flash" }));
  const res = new PassThrough();
  res.setHeader = () => {};
  let text = "";
  res.on("data", (c) => (text += c));
  await generateHandler(req, res);
  const events = text.split("\n\n").filter(Boolean).map((l) => JSON.parse(l.slice(6)));
  const types = events.map((e) => e.type);
  assert.deepEqual(types.filter((t) => t !== "model"), ["retry", "retry", "delta", "done"]); // flash -> lite -> openrouter
  assert.equal(events.filter((e) => e.type === "model").at(-1).id, "openrouter-free");
  assert.equal(calls.filter((u) => u.includes("openrouter")).length, 1);
});

test("Groq stream: small reply cap, short thinking, text only", async () => {
  const groq = await import("../lib/providers/groq.js");
  globalThis.fetch = async (url, init) => {
    assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
    assert.equal(init.headers.Authorization, "Bearer k");
    const body = JSON.parse(init.body);
    assert.equal(body.model, "openai/gpt-oss-120b");
    assert.equal(body.max_completion_tokens, 5000);
    assert.equal(body.reasoning_effort, "low");
    assert.equal(body.include_reasoning, false);
    assert.equal(body.messages[0].role, "system");
    return new Response(sseBody([
      JSON.stringify({ choices: [{ delta: { content: '{"a":' } }] }),
      JSON.stringify({ choices: [{ delta: { content: "1}" } }] }),
      "[DONE]",
    ]));
  };
  let out = "";
  for await (const t of groq.stream({ model: "openai/gpt-oss-120b", system: "s", messages: [{ role: "user", content: "u" }], apiKey: "k", maxTokens: 32000, maxOutput: 5000 })) out += t;
  assert.equal(out, '{"a":1}');
});
