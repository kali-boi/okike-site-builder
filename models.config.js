// Every AI model the builder can use lives in this one list.
//
// To add a model later (for example Claude, once paying users cover the cost):
//   1. Put its API key in the environment (see .env.example).
//   2. Set `enabled: true` on its entry below.
// Nothing else in the code needs to change.
//
// Fields:
//   id            name shown in the app and sent from the browser
//   provider      which file in lib/providers/ talks to it
//   model         the provider's own model name
//   tier          "free" (anyone, limited per day) or "paid" (costs credits)
//   credits       credits charged per run when CREDITS_ENABLED=true (paid tier only)
//   keyEnv        environment variable that holds the API key
//   enabled       false hides it everywhere
//   fallbacks     ids to try, in order, if this model fails or is rate limited
//   maxOutput     (optional) cap on reply length, for providers with small free limits
//
// "Auto" (the default in the app) picks the model per step using ROUTES at the bottom.

export const MODELS = [
  {
    id: "gemini-flash",
    label: "Gemini Flash (free)",
    provider: "gemini",
    model: "gemini-3.8-flash",
    tier: "free",
    credits: 0,
    keyEnv: "GEMINI_API_KEY",
    enabled: true,
    fallbacks: ["gemini-flash-lite", "groq-gpt-oss-120b", "openrouter-free"],
  },
  {
    id: "gemini-flash-lite",
    label: "Gemini Flash Lite (free, faster)",
    provider: "gemini",
    model: "gemini-3.5-flash-lite",
    tier: "free",
    credits: 0,
    keyEnv: "GEMINI_API_KEY",
    enabled: true,
    fallbacks: ["groq-gpt-oss-120b", "openrouter-free"],
  },
  {
    // Free on Groq (no card): about 1,000 requests a day, very fast, but only 8,000
    // tokens a minute, so it suits plans and single-section edits best.
    id: "groq-gpt-oss-120b",
    label: "GPT-OSS 120B on Groq (free, very fast)",
    provider: "groq",
    model: "openai/gpt-oss-120b",
    tier: "free",
    credits: 0,
    keyEnv: "GROQ_API_KEY",
    enabled: true,
    maxOutput: 5000,
    fallbacks: ["groq-gpt-oss-20b", "gemini-flash-lite"],
  },
  {
    id: "groq-gpt-oss-20b",
    label: "GPT-OSS 20B on Groq (free, fastest)",
    provider: "groq",
    model: "openai/gpt-oss-20b",
    tier: "free",
    credits: 0,
    keyEnv: "GROQ_API_KEY",
    enabled: true,
    maxOutput: 5000,
    fallbacks: ["gemini-flash-lite"],
  },
  {
    id: "qwen-coder-free",
    label: "Qwen3 Coder (free, via OpenRouter)",
    provider: "openrouter",
    model: "qwen/qwen3-coder:free",
    tier: "free",
    credits: 0,
    keyEnv: "OPENROUTER_API_KEY",
    enabled: true,
    fallbacks: ["openrouter-free", "gemini-flash"],
  },
  {
    id: "openrouter-free",
    label: "Any free model (OpenRouter picks)",
    provider: "openrouter",
    model: "openrouter/free",
    tier: "free",
    credits: 0,
    keyEnv: "OPENROUTER_API_KEY",
    enabled: true,
    fallbacks: [],
  },
  {
    // Paid tier. Switch on when credits and payments are live.
    // You can change `model` to "claude-sonnet-5-5" or "claude-haiku-5-5" for a cheaper option.
    id: "claude",
    label: "Claude (premium)",
    provider: "anthropic",
    model: "claude-opus-5-5",
    tier: "paid",
    credits: 4,
    keyEnv: "ANTHROPIC_API_KEY",
    enabled: false,
    fallbacks: [],
  },
  {
    // Built-in practice model for local testing. No key, no internet.
    id: "mock",
    label: "Practice model (offline demo)",
    provider: "mock",
    model: "mock",
    tier: "free",
    credits: 0,
    keyEnv: null,
    enabled: true,
    fallbacks: [],
  },
];

// Model picked when the browser doesn't ask for one (and isn't using Auto).
export const DEFAULT_MODEL = "gemini-flash";

// Auto: which models to try for each step, best first. Unusable ones (no key) are skipped,
// and each model's own fallbacks are tried after it.
// Gemini Flash writes the best pages but its free plan allows only about 20 requests a day,
// so it's saved for whole-site builds; quick steps go to Groq (about 1,000 a day).
export const ROUTES = {
  chat: ["groq-gpt-oss-120b", "groq-gpt-oss-20b", "gemini-flash-lite", "gemini-flash", "openrouter-free"],
  plan: ["groq-gpt-oss-120b", "gemini-flash-lite", "gemini-flash", "openrouter-free"],
  section: ["groq-gpt-oss-120b", "gemini-flash-lite", "gemini-flash", "openrouter-free"],
  build: ["gemini-flash", "gemini-flash-lite", "groq-gpt-oss-120b", "qwen-coder-free"],
  "edit-site": ["gemini-flash", "gemini-flash-lite", "groq-gpt-oss-120b", "qwen-coder-free"],
  create: ["gemini-flash", "gemini-flash-lite", "qwen-coder-free", "groq-gpt-oss-120b"],
  edit: ["gemini-flash", "gemini-flash-lite", "qwen-coder-free", "groq-gpt-oss-120b"],
};
