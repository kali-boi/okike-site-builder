// Free stock photos matched to what each section is about.
// Unsplash (UNSPLASH_ACCESS_KEY, free at unsplash.com/developers) is used first,
// Pexels (PEXELS_API_KEY) if that's the key you have. Without either, the builder
// keeps using placeholder photos, so nothing breaks.
//
// The browser sends a list of short search phrases ("jollof rice plate"),
// and gets back one photo address per phrase. Free keys allow few searches an
// hour (Unsplash demo: 50), so answers are cached and each visitor is capped.
//
// Unsplash rules we follow: photos load from Unsplash's own addresses (kept
// with their ixid), the photographer is credited with a link, and each photo
// put into a site is reported once to Unsplash's download counter.

import { clientKey, checkFree, recordFree } from "./limits.js";

const cache = new Map(); // phrase -> { photos: [url...], at }
const CACHE_MS = 24 * 60 * 60 * 1000;
const MAX_QUERIES = 12;
const PER_VISITOR_PER_DAY = 60;

export function photoSource() {
  if (process.env.UNSPLASH_ACCESS_KEY) return "unsplash";
  if (process.env.PEXELS_API_KEY) return "pexels";
  return null;
}
export function pexelsEnabled() {
  return Boolean(photoSource());
}

// Unsplash photo address kept small: the photo path, its ixid, and the
// photographer as "#by=Name|username" so the site can credit them.
export function unsplashUrl(raw, name, username) {
  let u;
  try {
    u = new URL(String(raw || ""));
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.hostname !== "images.unsplash.com" || !/^\/[\w.-]+$/.test(u.pathname)) return null;
  const ixid = (u.searchParams.get("ixid") || "").replace(/[^\w-]/g, "").slice(0, 160);
  const who = String(name || "").replace(/[^\p{L}\p{N} .'-]/gu, "").trim().slice(0, 40);
  const handle = String(username || "").replace(/[^\w-]/g, "").slice(0, 40);
  return `https://images.unsplash.com${u.pathname}${ixid ? `?ixid=${ixid}` : ""}${handle ? `#by=${encodeURIComponent(who || handle)}|${handle}` : ""}`;
}

const tracked = new Set();
async function trackUnsplash(photo, fetchImpl) {
  const loc = photo?.track;
  if (!loc || tracked.has(loc)) return;
  tracked.add(loc);
  try {
    await fetchImpl(loc, { headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` } });
  } catch {}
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

async function searchUnsplash(query, fetchImpl) {
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=8&orientation=landscape&content_filter=high`;
  const r = await fetchImpl(url, { headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`, "Accept-Version": "v1" } });
  if (!r.ok) throw new Error(`Unsplash answered ${r.status}`);
  const data = await r.json();
  return (data.results || [])
    .map((p) => {
      const url = unsplashUrl(p?.urls?.raw, p?.user?.name, p?.user?.username);
      const loc = String(p?.links?.download_location || "");
      return url ? { url, track: /^https:\/\/api\.unsplash\.com\/photos\/[\w-]+\/download(\?[\w=&-]*)?$/.test(loc) ? loc : null } : null;
    })
    .filter(Boolean);
}

async function search(query, fetchImpl) {
  const source = photoSource();
  const hit = cache.get(`${source}:${query}`);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.photos;
  if (source === "unsplash") {
    const photos = await searchUnsplash(query, fetchImpl);
    cache.set(`${source}:${query}`, { photos, at: Date.now() });
    return photos;
  }
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=8&orientation=landscape`;
  const r = await fetchImpl(url, { headers: { Authorization: process.env.PEXELS_API_KEY } });
  if (!r.ok) throw new Error(`Pexels answered ${r.status}`);
  const data = await r.json();
  const photos = (data.photos || []).map((p) => baseUrl(p?.src?.original)).filter(Boolean).map((url) => ({ url }));
  cache.set(`${source}:${query}`, { photos, at: Date.now() });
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
      if (photos.length) {
        const pick = photos[(item.n || 0) % photos.length];
        out[`${q}#${item.n || 0}`] = pick.url;
        if (photoSource() === "unsplash") await trackUnsplash(pick, fetchImpl);
      }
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
