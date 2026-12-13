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

test("a free Gemini key turns on Gemini and makes it the default", () => {
  process.env.GEMINI_API_KEY = "test";
  const ids = publicModels().map((m) => m.id);
  assert.ok(ids.includes("gemini-flash") && ids.includes("gemini-flash-lite"));
  assert.ok(!ids.includes("qwen-coder-free"));
  assert.equal(defaultModelId(), "gemini-flash");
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

test("Gemini + Groq: Auto routes quick steps to Groq and builds to Gemini Flash", async () => {
  const { routeFor, defaultChoice } = await import("../lib/config.js");
  process.env.GEMINI_API_KEY = "test";
  process.env.GROQ_API_KEY = "test";
  assert.equal(defaultChoice(), "auto");
  assert.equal(routeFor("plan")[0], "groq-gpt-oss-120b");
  assert.equal(routeFor("section")[0], "groq-gpt-oss-120b");
  assert.equal(routeFor("build")[0], "gemini-flash");
  delete process.env.GROQ_API_KEY;
  assert.equal(routeFor("plan")[0], "gemini-flash-lite");
});
