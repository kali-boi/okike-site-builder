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
    // Groq's free plan (no card) allows each model about 1,000 requests and 200,000 tokens a day,
    // and 8,000 tokens a minute counting the question and the reply together. Every request is
    // kept under that (see `tpm`), and builds are split into one request per page.
    id: "groq-gpt-oss-120b",
    label: "GPT-OSS 120B on Groq (free, best)",
    provider: "groq",
    model: "openai/gpt-oss-120b",
    tier: "free",
    credits: 0,
    keyEnv: "GROQ_API_KEY",
    enabled: true,
    tpm: 8000,
    maxOutput: 5000,
    fallbacks: ["groq-gpt-oss-20b", "groq-llama-70b", "groq-qwen"],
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
    tpm: 8000,
    maxOutput: 5000,
    fallbacks: ["groq-gpt-oss-120b", "groq-llama-70b", "groq-qwen"],
  },
  {
    // Groq doesn't publish this model's free per-minute limit, so requests stay smaller.
    id: "groq-llama-70b",
    label: "Llama 3.3 70B on Groq (free)",
    provider: "groq",
    model: "llama-3.3-70b-versatile",
    tier: "free",
    credits: 0,
    keyEnv: "GROQ_API_KEY",
    enabled: true,
    tpm: 6000,
    maxOutput: 4000,
    fallbacks: ["groq-gpt-oss-120b", "groq-gpt-oss-20b", "groq-qwen"],
  },
  {
    // A preview model on Groq: may be withdrawn at short notice, so it's the last fallback.
    id: "groq-qwen",
    label: "Qwen 3.8 27B on Groq (free, preview)",
    provider: "groq",
    model: "qwen/qwen3.8-27b",
    tier: "free",
    credits: 0,
    keyEnv: "GROQ_API_KEY",
    enabled: true,
    tpm: 8000,
    maxOutput: 5000,
    fallbacks: [],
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
    fallbacks: ["openrouter-free"],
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
export const DEFAULT_MODEL = "groq-gpt-oss-120b";

// Auto: which models to try for each step, best first. Unusable ones (no key) are skipped,
// and each model's own fallbacks are tried after it. Gemini was removed: its free plan
// allows only about 20 requests a day and was often overloaded.
// Each Groq model has its own per-minute allowance, so the pages of one build are spread
// across them (see `spread` in lib/handler.js).
const GROQ = ["groq-gpt-oss-120b", "groq-gpt-oss-20b", "groq-llama-70b", "groq-qwen", "openrouter-free"];
export const ROUTES = {
  chat: GROQ,
  plan: GROQ,
  section: GROQ,
  page: GROQ,
  "edit-plan": GROQ,
  "edit-page": GROQ,
  build: GROQ,
  "edit-site": GROQ,
  create: GROQ,
  edit: GROQ,
};
