// Free tier limits and (later) credits.
//
// Today: each visitor gets FREE_RUNS_PER_DAY free runs, counted in memory.
// That's fine for a first version, but on Vercel each server copy keeps its own count.
// Phase 2 of the plan moves this count and the credit balance into a database (Supabase).

import { creditsEnabled, freeRunsPerDay } from "./config.js";

const usage = new Map(); // key -> { day, count }

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function clientKey(req) {
  const fwd = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(fwd) ? fwd[0] : fwd || "").split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
  return `ip:${ip}`;
}

export function checkFree(key, limitOverride) {
  const limit = limitOverride ?? freeRunsPerDay();
  const rec = usage.get(key);
  const used = rec && rec.day === today() ? rec.count : 0;
  return { allowed: used < limit, used, limit, remaining: Math.max(0, limit - used) };
}

export function recordFree(key) {
  const d = today();
  const rec = usage.get(key);
  if (!rec || rec.day !== d) usage.set(key, { day: d, count: 1 });
  else rec.count += 1;
}

// Paid runs. Returns { allowed, reason }. Credits aren't built yet, so paid models stay off.
// When they are: look up the signed-in user's balance here and deduct model.credits.
export async function chargeCredits(/* user, model */) {
  if (!creditsEnabled()) return { allowed: false, reason: "Paid models aren't switched on yet." };
  return { allowed: false, reason: "Credits are switched on but no balance store is connected yet." };
}

export function _resetForTests() {
  usage.clear();
}
