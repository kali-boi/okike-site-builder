// Accounts, saved sites, version history and publishing, on the owner's free Supabase.
// Plain fetch calls (no library), so it runs in the browser and in tests the same way.
// Only the public "publishable" key is used here; the database's row rules keep each
// person's sites to themselves.

const AUTH_KEY = "okike.auth";

export function makeCloud({ url, key, fetchImpl = globalThis.fetch?.bind(globalThis), storage = globalThis.localStorage, now = () => Date.now() }) {
  if (!url || !key) return null;
  const base = url.replace(/\/$/, "");
  let session = null;
  try {
    session = JSON.parse(storage?.getItem(AUTH_KEY) || "null");
  } catch {}

  const keep = (s) => {
    session = s;
    try {
      if (s) storage?.setItem(AUTH_KEY, JSON.stringify(s));
      else storage?.removeItem(AUTH_KEY);
    } catch {}
  };

  async function call(path, { method = "GET", body, token, headers = {} } = {}) {
    const res = await fetchImpl(base + path, {
      method,
      headers: { apikey: key, "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    if (!res.ok) {
      const msg = (data && (data.msg || data.message || data.error_description || data.error)) || `Request failed (${res.status})`;
      throw Object.assign(new Error(String(msg)), { status: res.status, code: data?.code });
    }
    return data;
  }

  async function fromTokens({ access_token, refresh_token, expires_in }) {
    const user = await call("/auth/v1/user", { token: access_token });
    keep({ access_token, refresh_token, expires_at: now() + (Number(expires_in) || 3600) * 1000, user: { id: user.id, email: user.email || "" } });
    return session.user;
  }

  async function token() {
    if (!session) throw Object.assign(new Error("Please sign in first."), { status: 401 });
    if (session.expires_at - now() > 60_000) return session.access_token;
    try {
      const t = await call("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: session.refresh_token } });
      keep({ ...session, access_token: t.access_token, refresh_token: t.refresh_token, expires_at: now() + (t.expires_in || 3600) * 1000 });
      return session.access_token;
    } catch (e) {
      keep(null);
      throw Object.assign(new Error("Your sign-in ran out. Please sign in again."), { status: 401 });
    }
  }

  const rest = async (path, opts = {}) => call(`/rest/v1/${path}`, { ...opts, token: await token() });
  const enc = encodeURIComponent;

  return {
    user: () => session?.user || null,

    // Email link: Supabase emails a sign-in link that comes back to redirectTo.
    signInEmail: (email, redirectTo) =>
      call(`/auth/v1/otp?redirect_to=${enc(redirectTo)}`, { method: "POST", body: { email: String(email).trim(), create_user: true } }),
    googleUrl: (redirectTo) => `${base}/auth/v1/authorize?provider=google&redirect_to=${enc(redirectTo)}`,

    // After the link or Google, the tokens arrive in the page address after "#".
    async fromHash(hash) {
      const p = new URLSearchParams(String(hash || "").replace(/^#/, ""));
      if (p.get("error_description") || p.get("error")) throw new Error(p.get("error_description") || p.get("error"));
      if (!p.get("access_token")) return null;
      return fromTokens({ access_token: p.get("access_token"), refresh_token: p.get("refresh_token"), expires_in: p.get("expires_in") });
    },

    async signOut() {
      try {
        if (session) await call("/auth/v1/logout", { method: "POST", token: session.access_token });
      } catch {}
      keep(null);
    },

    listSites: () => rest("sites?select=id,name,updated_at&order=updated_at.desc&limit=200"),
    getSite: async (id) => (await rest(`sites?id=eq.${enc(id)}&select=id,name,data,updated_at`))[0] || null,
    saveSite: ({ id, name, data }) =>
      rest("sites?on_conflict=id", { method: "POST", body: { id, name: String(name || "My site").slice(0, 120), data }, headers: { Prefer: "resolution=merge-duplicates,return=minimal" } }),
    deleteSite: (id) => rest(`sites?id=eq.${enc(id)}`, { method: "DELETE" }),

    addVersion: (siteId, label, data) => rest("site_versions", { method: "POST", body: { site_id: siteId, label: String(label || "").slice(0, 200), data }, headers: { Prefer: "return=minimal" } }),
    listVersions: (siteId) => rest(`site_versions?site_id=eq.${enc(siteId)}&select=id,label,created_at&order=created_at.desc&limit=30`),
    getVersion: async (id) => (await rest(`site_versions?id=eq.${enc(id)}&select=id,label,data,created_at`))[0] || null,

    publish: ({ slug, siteId, name, files, assets }) =>
      rest("published_sites?on_conflict=slug", {
        method: "POST",
        body: { slug, site_id: siteId, name: String(name || "").slice(0, 120), files, assets: assets || {} },
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      }),
    unpublish: (slug) => rest(`published_sites?slug=eq.${enc(slug)}`, { method: "DELETE" }),
  };
}

// A short, readable link name: "mama-ekaette-kitchen-x7k2".
export function makeSlug(name, rand = Math.random) {
  const base = String(name || "site").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 36) || "site";
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  let tail = "";
  for (let i = 0; i < 4; i++) tail += abc[Math.floor(rand() * abc.length)];
  return `${base}-${tail}`.replace(/^-/, "s-");
}
