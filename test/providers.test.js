// Provider streaming and fallback, with the network faked (no keys, no internet).
import { test } from "node:test";
import assert from "node:assert/strict";
import { PassThrough } from "node:stream";

process.env.GROQ_API_KEY = "fake-groq";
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

test("falls back from a rate-limited Groq model to the next Groq model", async () => {
  const asked = [];
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    asked.push(body.model);
    if (body.model === "openai/gpt-oss-120b") return new Response("rate limit", { status: 429 });
    return new Response(sseBody([
      JSON.stringify({ choices: [{ delta: { content: "Done.\n<<<FILE index.html>>>\n<h1>x</h1>\n<<<END FILE>>>" } }] }),
      "[DONE]",
    ]));
  };
  const req = new PassThrough();
  req.method = "POST";
  req.headers = { "x-forwarded-for": "1.2.3.4" };
  req.end(JSON.stringify({ mode: "create", prompt: "a site", model: "groq-gpt-oss-120b" }));
  const res = new PassThrough();
  res.setHeader = () => {};
  let text = "";
  res.on("data", (c) => (text += c));
  await generateHandler(req, res);
  const events = text.split("\n\n").filter(Boolean).map((l) => JSON.parse(l.slice(6)));
  assert.deepEqual(events.map((e) => e.type).filter((t) => t !== "model"), ["retry", "delta", "done"]);
  assert.deepEqual(asked, ["openai/gpt-oss-120b", "openai/gpt-oss-20b"]);
});

test("Groq: a request too big for the free per-minute limit is never sent", async () => {
  const groq = await import("../lib/providers/groq.js");
  let sent = 0;
  globalThis.fetch = async () => {
    sent++;
    return new Response("");
  };
  const huge = "x".repeat(30000);
  await assert.rejects(async () => {
    for await (const _ of groq.stream({ model: "openai/gpt-oss-120b", system: "s", messages: [{ role: "user", content: huge }], apiKey: "k", maxTokens: 5000, maxOutput: 5000, tpm: 8000 })) {
    }
  }, (e) => e.status === 413);
  assert.equal(sent, 0);
  const { room } = groq.replyRoom({ system: "s", messages: [{ role: "user", content: "x".repeat(9600) }], maxTokens: 5000, maxOutput: 5000, tpm: 8000 });
  assert.ok(room > 3000 && room < 5000, `room ${room}`);
});

test("pages of one build start on different Groq models", async () => {
  const asked = [];
  globalThis.fetch = async (url, init) => {
    asked.push(JSON.parse(init.body).model);
    return new Response(sseBody([JSON.stringify({ choices: [{ delta: { content: '{"title":"Home","file":"index.html","sections":[]}' } }] }), "[DONE]"]));
  };
  for (const spread of [0, 1, 2]) {
    const req = new PassThrough();
    req.method = "POST";
    req.headers = { "x-forwarded-for": "5.6.7.8" };
    req.end(JSON.stringify({ mode: "page", prompt: "a bakery", model: "auto", spread, plan: { name: "B", pages: [{ title: "Home", file: "index.html" }] }, page: { title: "Home", file: "index.html", sections: ["hero"] } }));
    const res = new PassThrough();
    res.setHeader = () => {};
    res.resume();
    await generateHandler(req, res);
  }
  assert.deepEqual(asked, ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.3-70b-versatile"]);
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
  for await (const t of groq.stream({ model: "openai/gpt-oss-120b", system: "s", messages: [{ role: "user", content: "u" }], apiKey: "k", maxTokens: 32000, maxOutput: 5000, tpm: 8000 })) out += t;
  assert.equal(out, '{"a":1}');
});
