// Better-looking sites: new looks, new sections, scroll animations and stock photos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PRESET_IDS, SECTION_TYPES, renderSite, imageSrc, youtubeEmbed, catalogueText } from "../public/shared/kit.js";
import { normalizeSite } from "../public/shared/site.js";
import { photoQueries, applyPhotos } from "../public/shared/photos.js";
import { findPhotos, photosHandler, baseUrl, cleanQuery, unsplashUrl } from "../lib/photos.js";
import { buildJsonMessages } from "../lib/prompt.js";

const site = normalizeSite({
  name: "Mama Put",
  preset: "vibrant",
  contact: { whatsapp: "2348012345678" },
  pages: [
    { title: "Home", sections: [
      { type: "hero", kicker: "Lagos kitchen", heading: "Hot food daily", image: "jollof rice plate" },
      { type: "showcase", heading: "Our food", items: [{ title: "Jollof", text: "Smoky.", image: "jollof rice plate" }, { title: "Suya", text: "Spicy.", image: "suya grill" }] },
      { type: "products", heading: "Order", items: [{ name: "Party pack", price: "₦15,000", image: "party food tray" }] },
      { type: "highlight", heading: "Cooked fresh every morning." },
      { type: "video", heading: "Watch", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    ] },
    { title: "About", sections: [{ type: "about", heading: "Us", image: "nigerian chef" }] },
  ],
});

test("nine looks and the new sections are in the kit and the AI's list", () => {
  for (const id of ["vibrant", "fresh", "night"]) assert.ok(PRESET_IDS.includes(id));
  for (const t of ["showcase", "products", "highlight", "video"]) {
    assert.ok(SECTION_TYPES.includes(t));
    assert.match(catalogueText(), new RegExp(`- ${t}:`));
  }
  assert.match(catalogueText(), /kicker/);
  const plan = JSON.stringify(buildJsonMessages({ mode: "plan", prompt: "A bakery" }));
  assert.match(plan, /vibrant/);
  assert.match(plan, /night/);
});

test("new sections render, with kicker, WhatsApp order button and a safe video embed", () => {
  const html = renderSite(site)["index.html"];
  assert.match(html, /class="kicker">Lagos kitchen/);
  assert.match(html, /showcase-row flip|l-cards/);
  assert.match(html, /Party pack[\s\S]*₦15,000[\s\S]*wa\.me\/2348012345678/);
  assert.match(html, /class="big-line">Cooked fresh/);
  assert.match(html, /youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/);
  assert.match(html, /Sora/);
  assert.match(html, /classList\.add\("js"\)/);
  assert.equal(youtubeEmbed("https://evil.example/watch?v=dQw4w9WgXcQ"), null);
  assert.equal(youtubeEmbed("javascript:alert(1)"), null);
});

test("scroll animations respect reduced motion and the footer links every page", () => {
  const files = renderSite(site);
  assert.match(files["styles.css"], /\.js \.reveal/);
  assert.match(files["styles.css"], /prefers-reduced-motion: reduce/);
  assert.match(files["script.js"], /IntersectionObserver/);
  assert.match(files["index.html"], /footer-nav[\s\S]*about\.html/);
});

test("photo topics become one search each, repeats get different photos", () => {
  const q = photoQueries(site);
  assert.deepEqual(q.filter((x) => x.q === "jollof rice plate"), [{ q: "jollof rice plate", n: 0 }, { q: "jollof rice plate", n: 1 }]);
  const copy = structuredClone(site);
  const set = applyPhotos(copy, {
    "jollof rice plate#0": "https://images.pexels.com/photos/1/pexels-photo-1.jpeg",
    "jollof rice plate#1": "https://images.pexels.com/photos/2/pexels-photo-2.jpeg",
  });
  assert.equal(set, 2);
  const html = renderSite(copy)["index.html"];
  assert.match(html, /pexels-photo-1\.jpeg\?auto=compress&amp;cs=tinysrgb&amp;w=\d+&amp;h=\d+&amp;fit=crop|pexels-photo-1\.jpeg\?auto=compress&cs=tinysrgb/);
  assert.match(html, /Photos from <a href="https:\/\/www\.pexels\.com"/);
  assert.match(html, /class="art[^"]*" role="img" aria-label="[^"]*"/, "unmatched topics get designed artwork, not a random photo");
  assert.doesNotMatch(html, /picsum/);
  assert.equal(imageSrc("photo:2"), "images/photo-2.jpg");
});

test("Pexels results are trimmed to plain photo addresses and cached", async () => {
  process.env.PEXELS_API_KEY = "test-key";
  let calls = 0, sentKey;
  const fake = async (url, opts) => {
    calls++;
    sentKey = opts.headers.Authorization;
    assert.match(url, /api\.pexels\.com\/v1\/search\?query=hair%20salon/);
    return { ok: true, json: async () => ({ photos: [
      { src: { original: "https://images.pexels.com/photos/11/pexels-photo-11.jpeg" } },
      { src: { original: "https://evil.example/x.jpg" } },
      { src: { original: "https://images.pexels.com/photos/12/pexels-photo-12.jpeg" } },
    ] }) };
  };
  const a = await findPhotos([{ q: "Hair Salon!", n: 0 }, { q: "hair salon", n: 1 }], fake);
  assert.equal(a["hair salon#0"], "https://images.pexels.com/photos/11/pexels-photo-11.jpeg");
  assert.equal(a["hair salon#1"], "https://images.pexels.com/photos/12/pexels-photo-12.jpeg");
  assert.equal(calls, 1);
  assert.equal(sentKey, "test-key");
  assert.equal(baseUrl("https://images.pexels.com/photos/5/pexels-photo-5.jpeg?w=10"), "https://images.pexels.com/photos/5/pexels-photo-5.jpeg");
  assert.equal(cleanQuery("<b>Rice</b>"), "b rice b");
  delete process.env.PEXELS_API_KEY;
});

test("Unsplash comes first: photos keep their ixid, credit the photographer and are counted once", async () => {
  process.env.UNSPLASH_ACCESS_KEY = "u-key";
  process.env.PEXELS_API_KEY = "p-key";
  const calls = [];
  const fake = async (url, opts) => {
    calls.push([url, opts.headers.Authorization]);
    if (url.includes("/download")) return { ok: true, json: async () => ({}) };
    assert.match(url, /^https:\/\/api\.unsplash\.com\/search\/photos\?query=church%20choir&per_page=8&orientation=landscape&content_filter=high$/);
    return { ok: true, json: async () => ({ results: [
      { urls: { raw: "https://images.unsplash.com/photo-111-aaa?ixid=M3w1&ixlib=rb-4.0.3" }, user: { name: "Ada Obi", username: "adaobi" }, links: { download_location: "https://api.unsplash.com/photos/abc/download?ixid=M3w1" } },
      { urls: { raw: "https://evil.example/photo.jpg" }, user: { name: "X", username: "x" }, links: {} },
      { urls: { raw: "https://images.unsplash.com/photo-222-bbb?ixid=M3w2" }, user: { name: "Tunde <b>Lee</b>", username: "tunde_lee" }, links: { download_location: "https://evil.example/track" } },
    ] }) };
  };
  const found = await findPhotos([{ q: "church choir", n: 0 }, { q: "church choir", n: 1 }, { q: "church choir", n: 0 }], fake);
  assert.equal(found["church choir#0"], "https://images.unsplash.com/photo-111-aaa?ixid=M3w1#by=Ada%20Obi|adaobi");
  assert.equal(found["church choir#1"], "https://images.unsplash.com/photo-222-bbb?ixid=M3w2#by=Tunde%20bLeeb|tunde_lee");
  const searches = calls.filter(([u]) => u.includes("/search/"));
  const tracks = calls.filter(([u]) => u.includes("/download"));
  assert.equal(searches.length, 1, "one search per phrase");
  assert.deepEqual(tracks.map((c) => c[0]), ["https://api.unsplash.com/photos/abc/download?ixid=M3w1"], "only real Unsplash counters, once each");
  assert.ok(calls.every(([, k]) => k === "Client-ID u-key"));
  assert.equal(unsplashUrl("https://images.unsplash.com.evil.example/photo-1"), null);

  const site = normalizeSite({ name: "Grace Chapel", pages: [{ title: "Home", sections: [
    { type: "hero", heading: "Welcome", image: found["church choir#0"] },
    { type: "gallery", heading: "Moments", images: [found["church choir#1"], found["church choir#0"]] },
  ] }] });
  const html = renderSite(site)["index.html"];
  assert.match(html, /src="https:\/\/images\.unsplash\.com\/photo-111-aaa\?ixid=M3w1&amp;w=\d+&amp;h=\d+&amp;fit=crop&amp;auto=format&amp;q=75"/);
  assert.ok(!/#by=/.test(html), "credit part never reaches an image address");
  assert.match(html, /Photos by <a href="https:\/\/unsplash\.com\/@adaobi\?utm_source=okike_studio&amp;utm_medium=referral"[^>]*>Ada Obi<\/a> and <a href="https:\/\/unsplash\.com\/@tunde_lee[^"]*"[^>]*>Tunde bLeeb<\/a> on <a href="https:\/\/unsplash\.com\/\?utm_source=okike_studio/);
  delete process.env.UNSPLASH_ACCESS_KEY;
  delete process.env.PEXELS_API_KEY;
});

test("without a Pexels key the photo route says it's off and calls nobody", async () => {
  delete process.env.PEXELS_API_KEY;
  delete process.env.UNSPLASH_ACCESS_KEY;
  let body, status;
  const res = { setHeader() {}, end(b) { body = JSON.parse(b); status = this.statusCode; } };
  await photosHandler({ method: "POST", headers: {}, body: { queries: [{ q: "cake" }] } }, res, async () => { throw new Error("should not fetch"); });
  assert.equal(status, 200);
  assert.deepEqual(body, { enabled: false, photos: {} });
});

test("watch it build: finished sections are read from a half-written page", async () => {
  const { partialSections } = await import("../public/shared/site.js");
  const { buildPreview } = await import("../public/shared/preview.js");
  const half = '{"tagline":"x","sections":[{"type":"hero","heading":"Hi {there}","text":"a \\"quote\\" ]"},{"type":"about","heading":"Us"},{"type":"fa';
  const secs = partialSections(half);
  assert.equal(secs.length, 2);
  assert.equal(secs[0].heading, "Hi {there}");
  assert.equal(secs[1].type, "about");
  assert.deepEqual(partialSections('{"reply":"no sections yet"'), []);
  const files = renderSite(normalizeSite({ name: "A", pages: [{ title: "Home", sections: secs }] }));
  const doc = buildPreview(files, "index.html", { follow: true });
  assert.match(doc, /okike-new/);
  assert.match(doc, /scrollIntoView/);
  assert.doesNotMatch(buildPreview(files, "index.html"), /okike-new/);
});

test("every ready site renders cleanly and uses the kit's own sections and looks", async () => {
  const { TEMPLATES } = await import("../public/shared/templates.js");
  const { autoFixSite } = await import("../public/shared/check.js");
  assert.ok(TEMPLATES.length >= 6);
  for (const t of TEMPLATES) {
    assert.ok(PRESET_IDS.includes(t.site.preset), t.id);
    for (const p of t.site.pages) for (const s of p.sections) assert.ok(SECTION_TYPES.includes(s.type), `${t.id}: ${s.type}`);
    const files = renderSite(autoFixSite(normalizeSite(t.site)).site);
    assert.match(files["index.html"], new RegExp(t.site.name));
    assert.doesNotMatch(files["index.html"], /undefined|\[object Object\]/, t.id);
  }
});
