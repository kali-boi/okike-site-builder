import { MODELS, DEFAULT_MODEL, ROUTES } from "../models.config.js";

export const AUTO = "auto";

const env = () => process.env;

export function mockMode() {
  return env().AI_PROVIDER_MOCK === "1";
}

export function creditsEnabled() {
  return env().CREDITS_ENABLED === "true";
}

export function freeRunsPerDay() {
  const n = parseInt(env().FREE_RUNS_PER_DAY || "15", 10);
  return Number.isFinite(n) && n > 0 ? n : 15;
}

// A model is usable when it's enabled, its key is set, and (for paid models) credits are on.
export function isUsable(m) {
  if (!m || !m.enabled) return false;
  if (m.provider === "mock") return true;
  if (mockMode()) return false;
  if (m.tier === "paid" && !creditsEnabled()) return false;
  return Boolean(m.keyEnv && env()[m.keyEnv]);
}

export function getModel(id) {
  return MODELS.find((m) => m.id === id);
}

export function usableModels() {
  return MODELS.filter(isUsable);
}

// The model to use when none was asked for: the configured default if usable,
// else the first usable real model, else the practice model.
export function defaultModelId() {
  const usable = usableModels();
  if (usable.some((m) => m.id === DEFAULT_MODEL)) return DEFAULT_MODEL;
  const real = usable.find((m) => m.provider !== "mock");
  return (real || usable[0] || {}).id;
}

// Auto is offered once there are at least two real free models to choose between.
export function autoAvailable() {
  return usableModels().filter((m) => m.provider !== "mock" && m.tier === "free").length >= 2;
}

// Model ids to try first for a step when Auto is chosen.
export function routeFor(mode) {
  return (ROUTES[mode] || ROUTES.build).filter((id) => isUsable(getModel(id)));
}

// What the browser should select when it has no saved choice.
export function defaultChoice() {
  return autoAvailable() ? AUTO : defaultModelId();
}

// Public list for the browser. Never includes keys.
export function publicModels() {
  const list = usableModels().map(({ id, label, tier, credits }) => ({ id, label, tier, credits }));
  if (autoAvailable()) list.unshift({ id: AUTO, label: "Auto (best free model for each step)", tier: "free", credits: 0 });
  return list;
}

export function apiKeyFor(m) {
  return m.keyEnv ? env()[m.keyEnv] : undefined;
}
