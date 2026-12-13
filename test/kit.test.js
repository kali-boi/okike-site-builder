// The design kit, the clean-up of AI JSON, and the auto-check.
import { test } from "node:test";
import assert from "node:assert/strict";
import { renderSite, PRESET_IDS, SECTION_TYPES, LAYOUTS, layoutFor, safeLink, contrast, catalogueText } from "../public/shared/kit.js";
import { extractJson, normalizeSite, normalizePlan, textToPages, pagesToText } from "../public/shared/site.js";
import { autoFixSite, fixPhotoRefs, usePhotos } from "../public/shared/check.js";
import { buildPreview } from "../public/shared/preview.js";
import { mockPlan, mockBuild } from "../lib/providers/mock-site.js";

const sample = (type) => mockBuild({ name: "x", pages: [{ sections: [type] }], contact: { whatsapp: "1" } }).pages[0].sections[0];
const everySection = () => ({
  name: "Test <Shop>",
  preset: "modern",
  contact: { phone: "0803 123 4567", whatsapp: "2348031234567", email: "hi@example.com" },
  // Pages hold at most 14 sections, so spread them over two.
  pages: [
    { title: "Home", file: "index.html", sections: SECTION_TYPES.slice(0, 11).map(sample) },
    { title: "More", file: "more.html", sections: SECTION_TYPES.slice(11).map(sample) },
  ],
});

test("renders every section type in every preset, escaping text", () => {
  for (const preset of PRESET_IDS) {
    const files = renderSite(normalizeSite({ ...everySection(), preset }));
    assert.deepEqual(Object.keys(files).sort(), ["index.html", "more.html", "script.js", "styles.css"]);
    const html = files["index.html"] + files["more.html"];
    for (const type of SECTION_TYPES) assert.ok(html.includes(`s-${type}`), `${preset} is missing ${type}`);
    assert.ok(html.includes("Test &lt;Shop&gt;"));
    assert.ok(!html.includes("<Shop>"));
    assert.match(html, /<meta name="viewport"/);
  }
});

test("cleans junk from the AI into a safe site", () => {
  const site = normalizeSite({
    name: "<script>alert(1)</script>",
    preset: "nope",
    colors: { brand: "red; background:url(x)" },
    pages: [
      { title: "Start", file: "../../etc/passwd", sections: [{ type: "weird", heading: "Hi" }, "junk", { type: "hero", button: { label: "Go", link: "javascript:alert(1)" } }] },
      { title: "About us", file: "index.html", sections: [] },
    ],
  });
  assert.equal(site.pages[0].file, "index.html");
  assert.equal(site.pages[1].file, "about-us.html");
  assert.equal(site.preset, "modern");
  assert.equal(site.colors.brand, "");
  assert.equal(site.pages[0].sections[0].type, "text");
  const html = renderSite(site)["index.html"];
  assert.ok(!html.includes("<script>alert"));
  assert.ok(!html.includes("javascript:"));
  assert.equal(safeLink("javascript:alert(1)", site), "#");
});

test("finds JSON in chatty or fenced replies", () => {
  assert.deepEqual(extractJson('Sure! ```json\n{"a": 1}\n``` hope that helps'), { a: 1 });
  assert.equal(extractJson("no json here"), null);
  assert.equal(extractJson('{"cut": "off'), null);
});

test("plan pages round-trip through the editable text", () => {
  const plan = normalizePlan({ pages: [{ title: "Home", sections: ["hero", "menu"] }, { title: "Contact", sections: ["contact", "made-up"] }] });
  assert.deepEqual(plan.pages[1].sections, ["contact"]);
  const text = pagesToText(plan.pages);
  assert.equal(text, "Home: hero, menu\nContact: contact");
  const back = textToPages(text + "\nOur Prices: pricing, faq");
  assert.deepEqual(back.map((p) => p.file), ["index.html", "contact.html", "our-prices.html"]);
});

test("auto-check fixes broken links, missing hero, empty pages and faint colours", () => {
  const site = normalizeSite({
    name: "Fix Me",
    preset: "modern",
    colors: { brand: "#fefefe" },
    pages: [
      { title: "Home", file: "index.html", sections: [{ type: "about", heading: "Hi", text: "x" }, { type: "cta", heading: "Go", button: { label: "Prices", link: "prices.html" } }] },
      { title: "Contact", file: "contact.html", sections: [{ type: "contact", heading: "Talk" }] },
      { title: "Empty", file: "empty.html", sections: [] },
    ],
  });
  const { site: fixed, fixed: fixes, notes } = autoFixSite(site);
  assert.equal(fixed.pages[0].sections[0].type, "hero");
  assert.notEqual(fixed.pages[0].sections.find((s) => s.type === "cta").button.link, "prices.html");
  assert.ok(fixed.pages[2].sections.length > 0);
  assert.ok(contrast(fixed.colors.brand, "#ffffff") >= 3);
  assert.ok(fixes.length >= 4, fixes.join(" | "));
  assert.ok(notes.some((n) => /contact/i.test(n)));
  // Original is untouched.
  assert.equal(site.pages[0].sections[0].type, "about");
});

test("anchor links to a section on another page point at that page", () => {
  const site = normalizeSite({
    pages: [
      { title: "Home", file: "index.html", sections: [{ type: "hero", heading: "Hi", button: { label: "Contact", link: "#contact" } }] },
      { title: "Contact", file: "contact.html", sections: [{ type: "contact" }] },
    ],
    contact: { email: "a@b.co" },
  });
  const { site: fixed } = autoFixSite(site);
  assert.equal(fixed.pages[0].sections[0].button.link, "contact.html");
});

test("photos: missing ones fall back, uploaded ones fill image slots", () => {
  const site = mockBuild(mockPlan('A salon called "Glow" in Lagos'), 0);
  const withRefs = JSON.parse(JSON.stringify(site).replace(/"image":"[^"]*"/, '"image":"photo:5"'));
  assert.ok(!JSON.stringify(fixPhotoRefs(withRefs, 2)).includes("photo:5"));
  const filled = usePhotos(normalizeSite(site), 3);
  assert.ok(JSON.stringify(filled).includes("photo:3"));
  assert.ok(!JSON.stringify(filled).includes("photo:4"));
});

test("preview inlines uploaded photos and adds click-to-edit", () => {
  const site = normalizeSite({ name: "P", logo: true, pages: [{ title: "Home", file: "index.html", sections: [{ type: "hero", heading: "Hi", image: "photo:1" }] }] });
  const files = renderSite(site);
  assert.ok(files["index.html"].includes("images/photo-1.jpg"));
  assert.ok(files["index.html"].includes("images/logo.png"));
  const assets = { "images/photo-1.jpg": "data:image/jpeg;base64,AAAA", "images/logo.png": "data:image/png;base64,BBBB" };
  const doc = buildPreview(files, "index.html", { assets, editMode: true, selected: 0 });
  assert.ok(doc.includes("data:image/jpeg;base64,AAAA"));
  assert.ok(doc.includes("data:image/png;base64,BBBB"));
  assert.ok(doc.includes("okike-section"));
  assert.ok(!buildPreview(files, "index.html", { assets }).includes("okike-section"));
});

test("the AI is told about every section and preset", () => {
  const text = catalogueText();
  for (const t of SECTION_TYPES) assert.ok(text.includes(`- ${t}:`));
  for (const p of PRESET_IDS) assert.ok(text.includes(p));
});

test("practice plan understands the kind of business and its details", () => {
  const plan = normalizePlan(mockPlan('A one-page site for "Glow Hair Studio" in Lagos, pink, WhatsApp 0803 123 4567'));
  assert.equal(plan.name, "Glow Hair Studio");
  assert.equal(plan.pages.length, 1);
  assert.ok(plan.pages[0].sections.includes("services"));
  assert.equal(plan.colors.brand, "#c2185b");
  assert.equal(plan.contact.whatsapp, "08031234567");
  assert.equal(plan.question, "");
  assert.ok(normalizePlan(mockPlan("a bakery website")).question);
});

test("download zip carries uploaded photos as real image bytes", async () => {
  const { makeZip, dataUrlToBytes } = await import("../public/shared/zip.js");
  const bytes = dataUrlToBytes("data:image/png;base64,iVBORw0KGgo=");
  assert.deepEqual([...bytes.slice(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
  const zip = makeZip({ "index.html": "<p>hi</p>", "images/logo.png": bytes });
  const text = new TextDecoder("latin1").decode(zip);
  assert.ok(text.includes("images/logo.png"));
  const at = [...zip].findIndex((b, i) => b === 0x89 && zip[i + 1] === 0x50 && zip[i + 2] === 0x4e && zip[i + 3] === 0x47);
  assert.ok(at > 0, "PNG bytes are stored unchanged");
});

test("every layout of every section renders, and a chosen layout survives clean-up", () => {
  for (const [type, layouts] of Object.entries(LAYOUTS)) {
    for (const layout of layouts) {
      const sec = { ...sample(type), layout };
      const site = normalizeSite({ name: "L", preset: "night", contact: { whatsapp: "1", address: "12 Allen Avenue, Ikeja" }, pages: [{ title: "Home", file: "index.html", sections: [sec] }] });
      assert.equal(site.pages[0].sections[0].layout, layout);
      const html = renderSite(site)["index.html"];
      assert.match(html, new RegExp(`class="s s-${type} l-${layout} `), `${type} ${layout}`);
      assert.ok(!/undefined|\[object Object\]/.test(html), `${type} ${layout} printed junk`);
    }
  }
  const bad = normalizeSite({ name: "L", pages: [{ title: "Home", file: "index.html", sections: [{ type: "faq", layout: "<script>" }] }] });
  assert.equal(bad.pages[0].sections[0].layout, undefined);
});

test("different sites get different layouts, and the same site keeps its own", () => {
  const pick = (name) => ["features", "services", "testimonials", "gallery", "cta"].map((type) => layoutFor({ type }, { name, preset: "modern" })).join(",");
  const names = ["Mama Put", "Glow Hair Studio", "Ikot Tech Hub", "Ada's Bakery", "Lagos Law Chambers", "Kano Cars"];
  assert.ok(new Set(names.map(pick)).size >= 4, "layouts should vary between sites");
  assert.equal(pick("Mama Put"), pick("Mama Put"));
  assert.match(catalogueText(), /layout/);
});

test("full-screen view holds every page and opens on the one being looked at", async () => {
  const { fullSiteDocument } = await import("../public/shared/preview.js");
  const { renderSite } = await import("../public/shared/kit.js");
  const { normalizeSite } = await import("../public/shared/site.js");
  const { TEMPLATES } = await import("../public/shared/templates.js");
  const files = renderSite(normalizeSite(TEMPLATES[0].site));
  const names = Object.keys(files).filter((n) => n.endsWith(".html"));
  const doc = fullSiteDocument(files, names[1] || names[0], { title: "Test <site>" });
  assert.equal((doc.match(/<script>/g) || []).length, 1, "only the viewer's own script is a real tag");
  assert.match(doc, /<title>Test site<\/title>/);
  assert.ok(doc.includes(`go(${JSON.stringify(names[1] || names[0])})`));
  for (const n of names) assert.ok(doc.includes(JSON.stringify(n)), n);
});
