// Free stock photos from Pexels, matched to what each section is about.
// Needs PEXELS_API_KEY (free at pexels.com/api). Without it the builder keeps
// using placeholder photos, so nothing breaks.
//
// The browser sends a list of short search phrases ("jollof rice plate"),
// and gets back one photo address per phrase. Pexels allows 200 searches an
// hour on a free key, so answers are cached and each visitor is capped.

import { clientKey, checkFree, recordFree } from "./limits.js";

const cache = new Map(); // phrase -> { photos: [url...], at }
const CACHE_MS = 24 * 60 * 60 * 1000;
const MAX_QUERIES = 12;
const PER_VISITOR_PER_DAY = 60;

export function pexelsEnabled() {
  return Boolean(process.env.PEXELS_API_KEY);
}

export function cleanQuery(q) {
  return String(q || "")
    .toLowerCase()
    .replace(/[^a-z0-9 \-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

// Only keep the plain photo address; the site adds its own size to it.
export function baseUrl(src) {
  const m = String(src || "").match(/^https:\/\/images\.pexels\.com\/photos\/(\d+)\/([\w.-]+\.(?:jpe?g|png))/i);
  return m ? `https://images.pexels.com/photos/${m[1]}/${m[2]}` : null;
}

async function search(query, fetchImpl) {
  const hit = cache.get(query);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.photos;
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=8&orientation=landscape`;
  const r = await fetchImpl(url, { headers: { Authorization: process.env.PEXELS_API_KEY } });
  if (!r.ok) throw new Error(`Pexels answered ${r.status}`);
  const data = await r.json();
  const photos = (data.photos || []).map((p) => baseUrl(p?.src?.original)).filter(Boolean);
  cache.set(query, { photos, at: Date.now() });
  return photos;
}

// queries: [{ q, n }] where n picks a different photo for repeats of one phrase.
export async function findPhotos(queries, fetchImpl = fetch) {
  const out = {};
  for (const item of queries.slice(0, MAX_QUERIES)) {
    const q = cleanQuery(item.q);
    if (!q) continue;
    try {
      const photos = await search(q, fetchImpl);
      if (photos.length) out[`${q}#${item.n || 0}`] = photos[(item.n || 0) % photos.length];
    } catch {
      // Leave this one on the placeholder.
    }
  }
  return out;
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20000) break;
  }
  try {
    return JSON.parse(raw || "{}");
  } catch {
    return {};
  }
}

// POST /api/photos  { queries: [{ q, n }] }  ->  { enabled, photos: { "q#n": url } }
export async function photosHandler(req, res, fetchImpl = fetch) {
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." });
  if (!pexelsEnabled()) return send(res, 200, { enabled: false, photos: {} });
  const body = await readJson(req);
  const queries = (Array.isArray(body.queries) ? body.queries : [])
    .map((x) => ({ q: cleanQuery(x?.q), n: Math.max(0, Math.min(20, Number(x?.n) || 0)) }))
    .filter((x) => x.q);
  const key = `photos:${clientKey(req)}`;
  const allowance = checkFree(key, PER_VISITOR_PER_DAY);
  if (!allowance.allowed) return send(res, 429, { enabled: true, photos: {}, error: "Photo limit for today reached." });
  recordFree(key);
  const photos = await findPhotos(queries, fetchImpl);
  return send(res, 200, { enabled: true, photos });
}
