// Accounts, saved sites, versions and publishing (against a fake Supabase), and the public viewer.
import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCloud, makeSlug } from "../public/shared/cloud.js";
import { serve, splitPath, fetchPublished } from "../viewer/api/serve.js";

function memStore() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function fakeFetch(routes) {
  const calls = [];
  const fn = async (url, opts = {}) => {
    calls.push({ url, ...opts, body: opts.body ? JSON.parse(opts.body) : undefined });
    for (const [re, reply] of routes) {
      if (re.test(url)) {
        const [status, data] = typeof reply === "function" ? reply(url, opts) : reply;
        return { ok: status < 400, status, text: async () => (data == null ? "" : JSON.stringify(data)), json: async () => data };
      }
    }
    return { ok: false, status: 404, text: async () => '{"message":"no route"}' };
  };
  fn.calls = calls;
  return fn;
}

test("no settings means no account features", () => {
  assert.equal(makeCloud({ url: "", key: "" }), null);
});

test("sign-in link comes back with tokens; saving and publishing send the right requests", async () => {
  let t = 1_000_000;
  const f = fakeFetch([
    [/\/auth\/v1\/otp/, [200, {}]],
    [/\/auth\/v1\/user/, [200, { id: "u1", email: "a@b.co" }]],
    [/\/auth\/v1\/token\?grant_type=refresh_token/, [200, { access_token: "A2", refresh_token: "R2", expires_in: 3600 }]],
    [/\/rest\/v1\/sites\?on_conflict=id/, [201, null]],
    [/\/rest\/v1\/site_versions\?site_id/, [200, [{ id: 7, label: "First version", created_at: "2026-12-13T20:00:00Z" }]]],
    [/\/rest\/v1\/site_versions$/, [201, null]],
    [/\/rest\/v1\/published_sites/, [201, null]],
  ]);
  const storage = memStore();
  const c = makeCloud({ url: "https://x.supabase.co/", key: "pub", fetchImpl: f, storage, now: () => t });
  assert.equal(c.user(), null);
  await c.signInEmail(" a@b.co ", "https://builder.example/");
  assert.match(f.calls[0].url, /otp\?redirect_to=https%3A%2F%2Fbuilder\.example%2F/);
  assert.deepEqual(f.calls[0].body, { email: "a@b.co", create_user: true });
  assert.equal(await c.fromHash("#nothing=here"), null);
  const user = await c.fromHash("#access_token=A1&refresh_token=R1&expires_in=3600&token_type=bearer");
  assert.equal(user.email, "a@b.co");
  assert.equal(JSON.parse(storage.getItem("okike.auth")).user.id, "u1", "session kept in the browser");

  await c.saveSite({ id: "s1", name: "Shop", data: { site: {} } });
  const save = f.calls.at(-1);
  assert.equal(save.headers.Authorization, "Bearer A1");
  assert.equal(save.headers.apikey, "pub");
  assert.match(save.headers.Prefer, /merge-duplicates/);

  t += 3_600_000; // an hour later the token is refreshed first
  await c.addVersion("s1", "First version", { site: {} });
  assert.match(f.calls.at(-2).url, /grant_type=refresh_token/);
  assert.equal(f.calls.at(-1).headers.Authorization, "Bearer A2");
  assert.equal((await c.listVersions("s1"))[0].id, 7);

  await c.publish({ slug: "shop-ab12", siteId: "s1", name: "Shop", files: { "index.html": "<p>x</p>" } });
  assert.deepEqual(f.calls.at(-1).body.files, { "index.html": "<p>x</p>" });
  assert.match(c.googleUrl("https://b.example/"), /authorize\?provider=google&redirect_to=https%3A%2F%2Fb\.example%2F/);
});

test("a failed refresh signs out cleanly", async () => {
  const storage = memStore();
  storage.setItem("okike.auth", JSON.stringify({ access_token: "old", refresh_token: "bad", expires_at: 0, user: { id: "u", email: "e" } }));
  const f = fakeFetch([[/token/, [400, { error_description: "Invalid Refresh Token" }]]]);
  const c = makeCloud({ url: "https://x.supabase.co", key: "k", fetchImpl: f, storage });
  await assert.rejects(c.listSites(), /sign in again/);
  assert.equal(c.user(), null);
  assert.equal(storage.getItem("okike.auth"), null);
});

test("link names are short, readable and safe", () => {
  const s = makeSlug("Mama Ekaette's Kitchen!", () => 0.1);
  assert.match(s, /^mama-ekaette-s-kitchen-[a-z0-9]{4}$/);
  assert.match(makeSlug("", Math.random), /^site-[a-z0-9]{4}$/);
  assert.match(makeSlug("🍲🍲", Math.random), /^site-[a-z0-9]{4}$/);
});

function fakeRes() {
  return { headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(b) { this.body = b; } };
}
const env = { SUPABASE_URL: "https://x.supabase.co", SUPABASE_PUBLISHABLE_KEY: "pub" };
const published = { name: "Shop", files: { "index.html": "<!DOCTYPE html><html><head><title>Shop</title></head><body><a href=\"menu.html\">Menu</a></body></html>", "menu.html": "<html><head></head><body>Menu</body></html>", "styles.css": "body{}" }, assets: { "images/photo-1.jpg": "data:image/jpeg;base64,/9j/AA==" } };

test("viewer serves a published site's pages, styles and photos", async () => {
  const f = fakeFetch([[/rpc\/get_published/, (u, o) => [200, JSON.parse(o.body).p_slug === "shop-ab12" ? [published] : []]]]);
  const deps = { fetchImpl: f, env };
  let res = fakeRes();
  await serve({ url: "/api/serve?p=/shop-ab12" }, res, deps);
  assert.equal(res.statusCode, 200);
  assert.match(res.body, /<head>\n  <base href="\/shop-ab12\/">/);
  assert.equal(f.calls[0].headers.apikey, "pub");
  res = fakeRes();
  await serve({ url: "/shop-ab12/menu" }, res, deps);
  assert.match(res.body, /<base href="\/shop-ab12\/menu\.html">/);
  res = fakeRes();
  await serve({ url: "/api/serve?p=/shop-ab12/styles.css" }, res, deps);
  assert.match(res.headers["content-type"], /text\/css/);
  res = fakeRes();
  await serve({ url: "/api/serve?p=/shop-ab12/images/photo-1.jpg" }, res, deps);
  assert.equal(res.headers["content-type"], "image/jpeg");
  assert.ok(Buffer.isBuffer(res.body));
  res = fakeRes();
  await serve({ url: "/api/serve?p=/nobody-here" }, res, deps);
  assert.equal(res.statusCode, 404);
  res = fakeRes();
  await serve({ url: "/api/serve?p=/" }, res, deps);
  assert.match(res.body, /OKIKE sites/);
  res = fakeRes();
  await serve({ url: "/api/serve?p=/shop-ab12/../../etc" }, res, deps);
  assert.notEqual(res.statusCode, 200);
  assert.deepEqual(splitPath("/api/serve?p=/A-Site/About.HTML"), { slug: "a-site", file: "about.html" });
});

test("viewer says plainly when it isn't set up", async () => {
  await assert.rejects(fetchPublished("abc", { env: {}, fetchImpl: async () => ({}) }), /isn't set up/);
});
