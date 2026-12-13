// The core request handler, shared by the local server and Vercel functions.
import { getModel, isUsable, defaultModelId, publicModels, apiKeyFor, freeRunsPerDay, AUTO, routeFor, defaultChoice } from "./config.js";
import { PROVIDERS } from "./providers/index.js";
import { buildMessages, buildJsonMessages, MAX_PROMPT_CHARS, MAX_PROJECT_CHARS, MAX_JSON_CHARS } from "./prompt.js";
import { safePath } from "./parse.js";
import { clientKey, checkFree, recordFree, chargeCredits } from "./limits.js";
import { pexelsEnabled } from "./photos.js";

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body; // Vercel parses JSON for us
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_PROJECT_CHARS * 2) throw Object.assign(new Error("Request too large"), { status: 413 });
    chunks.push(c);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(obj));
}

// Public settings for sign-in and publishing. The publishable key is meant to be public;
// the database's row rules decide what each signed-in person can touch.
function cloudConfig() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return { url, key, sitesUrl: (process.env.SITES_URL || "").replace(/\/$/, ""), google: process.env.GOOGLE_SIGNIN === "1" };
}

export async function modelsHandler(req, res) {
  sendJson(res, 200, { models: publicModels(), default: defaultChoice(), freeRunsPerDay: freeRunsPerDay(), photos: pexelsEnabled(), cloud: cloudConfig() });
}

const JSON_MODES = ["chat", "plan", "build", "edit-site", "section", "page", "edit-plan", "edit-page"];
// Building and editing in parts: one request per page, so each fits the free per-minute limits.
const PART_MODES = ["page", "edit-plan", "edit-page"];
const STAGES = ["describe", "plan", "site"];

function plainObject(x) {
  return x && typeof x === "object" && !Array.isArray(x) ? x : null;
}

function validateJsonMode(body, mode) {
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) return { error: mode === "plan" || mode === "build" ? "Please describe the website first." : "Please describe the change first." };
  if (prompt.length > MAX_PROMPT_CHARS) return { error: `Please keep it under ${MAX_PROMPT_CHARS} characters.` };
  const photos = Math.max(0, Math.min(12, Number(body.photos) || 0));
  const out = { mode, prompt, photos, json: true };
  const size = (x) => JSON.stringify(x).length;
  if (mode === "build") {
    const plan = plainObject(body.plan);
    if (!plan) return { error: "Please make a plan first." };
    if (size(plan) > 20000) return { error: "That plan is too long." };
    out.plan = plan;
  }
  if (mode === "edit-site" || mode === "section") {
    const site = plainObject(body.site);
    if (!site) return { error: "There's no site to edit yet." };
    if (size(site) > MAX_JSON_CHARS) return { error: "This site is too big to edit in one go on the free tier." };
    out.site = site;
  }
  if (mode === "page") {
    const plan = plainObject(body.plan);
    if (!plan) return { error: "Please make a plan first." };
    if (size(plan) > 20000) return { error: "That plan is too long." };
    const page = plainObject(body.page);
    if (!page || !Array.isArray(page.sections)) return { error: "Please pick a page to write." };
    if (size(page) > 4000) return { error: "That page plan is too long." };
    out.plan = plan;
    out.page = page;
  }
  if (mode === "edit-plan" || mode === "edit-page") {
    const site = plainObject(body.site);
    if (!site) return { error: "There's no site to edit yet." };
    if (size(site) > MAX_JSON_CHARS) return { error: "This site is too big to edit." };
    out.site = site;
  }
  if (mode === "edit-page") {
    const page = plainObject(body.page);
    if (!page || !Array.isArray(page.sections)) return { error: "Please pick a page to edit." };
    if (size(page) > 24000) return { error: "That page is too long to edit in one go on the free models." };
    out.page = page;
  }
  if (mode === "chat") {
    out.stage = STAGES.includes(body.stage) ? body.stage : "describe";
    out.history = (Array.isArray(body.history) ? body.history : [])
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.text === "string" && m.text.trim())
      .slice(-20)
      .map((m) => ({ role: m.role, text: m.text.slice(0, 1200) }));
    const plan = plainObject(body.plan);
    if (plan && size(plan) <= 20000) out.plan = plan;
    const site = plainObject(body.site);
    if (site && size(site) <= MAX_JSON_CHARS) out.site = site;
  }
  if (mode === "section") {
    const section = plainObject(body.section);
    if (!section) return { error: "Please pick a section first." };
    if (size(section) > 20000) return { error: "That section is too long." };
    out.section = section;
  }
  return out;
}

function validate(body) {
  if (JSON_MODES.includes(body.mode)) return validateJsonMode(body, body.mode);
  const mode = body.mode === "edit" ? "edit" : "create";
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) return { error: "Please describe the website (or the change) first." };
  if (prompt.length > MAX_PROMPT_CHARS) return { error: `Please keep the description under ${MAX_PROMPT_CHARS} characters.` };
  let files = {};
  if (mode === "edit") {
    let total = 0;
    for (const [p, c] of Object.entries(body.files || {})) {
      const path = safePath(p);
      if (!path || typeof c !== "string") continue;
      total += c.length;
      files[path] = c;
    }
    if (!Object.keys(files).length) return { error: "There's no site to edit yet." };
    if (total > MAX_PROJECT_CHARS) return { error: "This site is too big to edit in one go on the free tier." };
  }
  return { mode, prompt, files };
}

// Each Groq model has its own per-minute allowance, so the pages of one build start on
// different models (spread = page number) instead of all queueing on one.
function spreadRoute(route, spread) {
  const n = Number(spread);
  if (!Number.isInteger(n) || n <= 0) return route;
  const usable = route.filter((id) => isUsable(getModel(id)) && getModel(id).provider === "groq");
  if (usable.length < 2) return route;
  const k = n % usable.length;
  const rotated = [...usable.slice(k), ...usable.slice(0, k)];
  return [...rotated, ...route.filter((id) => !usable.includes(id))];
}

// Models to try, in order: the chosen ones, then their usable fallbacks (no repeats).
function chain(firstIds) {
  const out = [];
  const seen = new Set();
  const visit = (id) => {
    if (seen.has(id)) return;
    seen.add(id);
    const m = getModel(id);
    if (!isUsable(m)) return;
    out.push(m);
    for (const f of m.fallbacks || []) visit(f);
  };
  for (const id of [].concat(firstIds)) visit(id);
  return out;
}

export async function generateHandler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Use POST" });
  let body;
  try {
    body = await readJson(req);
  } catch (e) {
    return sendJson(res, e.status || 400, { error: e.status === 413 ? "Request too large" : "Bad request" });
  }
  const v = validate(body);
  if (v.error) return sendJson(res, 400, { error: v.error });

  // Auto: pick the best usable free models for this step. Otherwise use the one asked for.
  const route = body.model === AUTO || !body.model ? spreadRoute(routeFor(v.mode), body.spread) : [];
  const wantedId = route[0] || (body.model && body.model !== AUTO ? body.model : defaultModelId());
  const wanted = getModel(wantedId);
  if (!isUsable(wanted)) return sendJson(res, 400, { error: "That model isn't available right now." });

  // Chatting and planning are cheap, so they get their own, larger allowances and don't use up builds.
  // A build or edit in parts makes several small requests, so parts share a larger allowance.
  const part = PART_MODES.includes(v.mode);
  const light = v.mode === "plan" || v.mode === "chat";
  const key = light ? `${v.mode}:${clientKey(req)}` : part ? `parts:${clientKey(req)}` : clientKey(req);
  const freeLimit = v.mode === "plan" ? freeRunsPerDay() * 3 : v.mode === "chat" ? freeRunsPerDay() * 6 : part ? freeRunsPerDay() * 10 : undefined;
  if (wanted.tier === "paid") {
    const charge = await chargeCredits(null, wanted);
    if (!charge.allowed) return sendJson(res, 402, { error: charge.reason });
  } else {
    const quota = checkFree(key, freeLimit);
    if (!quota.allowed) {
      const what = v.mode === "plan" ? "plans" : v.mode === "chat" ? "messages" : part ? "page builds" : "runs";
      return sendJson(res, 429, { error: `You've used today's ${quota.limit} free ${what}. Come back tomorrow.` });
    }
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  const send = (event) => res.write(`data: ${JSON.stringify(event)}\n\n`);

  const controller = new AbortController();
  res.on("close", () => controller.abort());

  const { system, messages, json, maxTokens } = v.json ? buildJsonMessages(v) : buildMessages(v);
  const attempts = wanted.tier === "paid" ? [wanted] : chain(route.length ? route : [wanted.id]).filter((m) => m.tier === "free");
  let lastError;
  for (const m of attempts) {
    let started = false;
    try {
      const provider = PROVIDERS[m.provider];
      send({ type: "model", id: m.id, label: m.label });
      for await (const text of provider.stream({
        model: m.model,
        system,
        messages,
        apiKey: apiKeyFor(m),
        signal: controller.signal,
        json,
        maxOutput: m.maxOutput,
        tpm: m.tpm,
        ...(maxTokens ? { maxTokens } : {}),
      })) {
        if (!started) {
          started = true;
          if (m.tier === "free") recordFree(key, freeLimit);
        }
        send({ type: "delta", text });
      }
      if (!started) throw Object.assign(new Error("The model sent an empty reply"), { status: 502 });
      send({ type: "done", remaining: m.tier === "free" ? checkFree(key, freeLimit).remaining : undefined });
      return res.end();
    } catch (e) {
      if (controller.signal.aborted) return res.end();
      lastError = e;
      console.error(`[generate] ${m.id} failed:`, e.message, e.detail || "");
      // Only switch models if nothing was streamed yet; otherwise the reply would be mixed.
      if (started) break;
      send({ type: "retry", from: m.id, reason: e.message });
    }
  }
  send({ type: "error", message: lastError?.message || "No model could answer. Please try again shortly." });
  res.end();
}
