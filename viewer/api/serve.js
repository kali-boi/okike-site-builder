// Serves published OKIKE sites: https://<this project>/<link-name>/ and its pages.
// Reads one site at a time from Supabase with the public key; nothing else is readable.

const TYPES = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", svg: "image/svg+xml", webp: "image/webp" };

const HOME = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>OKIKE sites</title><meta name="robots" content="noindex"><style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;color:#222;background:#fafafa}p{color:#666}</style></head><body><main><h1>OKIKE sites</h1><p>Websites made with OKIKE Studio live here.</p></main></body></html>`;

const notFound = (name) => `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Not found</title><meta name="robots" content="noindex"><style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;color:#222}p{color:#666}</style></head><body><main><h1>Site not found</h1><p>${name ? "This site isn't published, or the link is wrong." : "Page not found."}</p></main></body></html>`;

export async function fetchPublished(slug, { fetchImpl = fetch, env = process.env } = {}) {
  const url = String(env.SUPABASE_URL || "").replace(/\/$/, "");
  const key = env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Viewer isn't set up: SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are missing.");
  const r = await fetchImpl(`${url}/rest/v1/rpc/get_published`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_slug: slug }),
  });
  if (!r.ok) throw new Error(`Database answered ${r.status}`);
  const rows = await r.json();
  return Array.isArray(rows) ? rows[0] || null : rows;
}

function send(res, status, type, body, extra = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", type);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  for (const [k, v] of Object.entries(extra)) res.setHeader(k, v);
  res.end(body);
}

// The address can arrive as the visitor's own path, or as ?p= after the rewrite.
export function splitPath(rawUrl) {
  const u = new URL(rawUrl || "/", "http://x");
  let path = u.pathname;
  if (path.startsWith("/api/")) path = "/" + (u.searchParams.get("p") || "").replace(/^\/+/, "");
  let parts;
  try {
    parts = decodeURIComponent(path).split("/").filter(Boolean);
  } catch {
    parts = [];
  }
  return { slug: (parts[0] || "").toLowerCase(), file: parts.slice(1).join("/").toLowerCase() };
}

// Pages use relative links ("menu.html"), so tell the browser where this site's folder is.
function withBase(html, slug, file) {
  const href = file && file !== "index.html" ? `/${slug}/${file}` : `/${slug}/`;
  const tag = `<base href="${href}">`;
  return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (h) => `${h}\n  ${tag}`) : tag + html;
}

export async function serve(req, res, deps = {}) {
  const { slug, file } = splitPath(req.url);
  if (!slug) return send(res, 200, TYPES.html, HOME, { "Cache-Control": "public, max-age=300" });
  if (!/^[a-z0-9][a-z0-9-]{2,48}[a-z0-9]$/.test(slug) || file.includes("..")) return send(res, 404, TYPES.html, notFound(slug));
  let site;
  try {
    site = await fetchPublished(slug, deps);
  } catch {
    return send(res, 502, TYPES.html, notFound(""), { "Cache-Control": "no-store" });
  }
  if (!site) return send(res, 404, TYPES.html, notFound(slug), { "Cache-Control": "public, s-maxage=30" });
  const name = file || "index.html";
  const cache = { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=300" };
  const real = site.files?.[name] != null ? name : site.files?.[`${name}.html`] != null ? `${name}.html` : null;
  if (real) {
    const type = TYPES[(real.split(".").pop() || "").toLowerCase()] || "text/plain; charset=utf-8";
    const body = type === TYPES.html ? withBase(String(site.files[real]), slug, real) : String(site.files[real]);
    return send(res, 200, type, body, cache);
  }
  const asset = site.assets?.[name];
  const m = typeof asset === "string" && asset.match(/^data:(image\/(?:jpeg|png|webp|svg\+xml));base64,([A-Za-z0-9+/=]+)$/);
  if (m) return send(res, 200, m[1], Buffer.from(m[2], "base64"), cache);
  return send(res, 404, TYPES.html, notFound(""), { "Cache-Control": "public, s-maxage=30" });
}

export default function handler(req, res) {
  return serve(req, res);
}
