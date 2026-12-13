// Checks the model switchboard: keys decide what's available, and Claude stays off until credits are on.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { publicModels, defaultModelId } from "../lib/config.js";

const KEYS = ["GEMINI_API_KEY", "GROQ_API_KEY", "OPENROUTER_API_KEY", "ANTHROPIC_API_KEY", "CREDITS_ENABLED", "AI_PROVIDER_MOCK"];
beforeEach(() => KEYS.forEach((k) => delete process.env[k]));

test("no keys: only the practice model", () => {
  assert.deepEqual(publicModels().map((m) => m.id), ["mock"]);
  assert.equal(defaultModelId(), "mock");
});

test("Gemini is gone: a Gemini key alone turns nothing on", () => {
  process.env.GEMINI_API_KEY = "test";
  assert.deepEqual(publicModels().map((m) => m.id), ["mock"]);
});

test("only OpenRouter: default falls back to a free OpenRouter model", () => {
  process.env.OPENROUTER_API_KEY = "test";
  assert.equal(defaultModelId(), "qwen-coder-free");
});

test("Claude stays hidden even with a key until it's enabled and credits are on", () => {
  process.env.ANTHROPIC_API_KEY = "test";
  process.env.CREDITS_ENABLED = "true";
  assert.ok(!publicModels().some((m) => m.id === "claude")); // enabled:false in models.config.js
});

test("a Groq key alone turns on Groq and offers Auto", async () => {
  process.env.GROQ_API_KEY = "test";
  const ids = publicModels().map((m) => m.id);
  assert.ok(ids.includes("groq-gpt-oss-120b"));
  assert.equal(ids[0], "auto"); // two free models to choose between
});

test("Groq does every step, with the other Groq models as fallbacks", async () => {
  const { routeFor, defaultChoice } = await import("../lib/config.js");
  process.env.GROQ_API_KEY = "test";
  assert.equal(defaultChoice(), "auto");
  assert.equal(defaultModelId(), "groq-gpt-oss-120b");
  for (const mode of ["chat", "plan", "section", "page", "edit-plan", "edit-page", "build"]) {
    assert.equal(routeFor(mode)[0], "groq-gpt-oss-120b", mode);
    assert.ok(routeFor(mode).every((id) => id.startsWith("groq-")), mode);
  }
  const ids = publicModels().map((m) => m.id);
  assert.ok(ids.includes("groq-llama-70b") && ids.includes("groq-qwen"));
  assert.ok(!ids.some((id) => id.startsWith("gemini")));
});
