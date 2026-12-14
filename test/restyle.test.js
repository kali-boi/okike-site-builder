import { test } from "node:test";
import assert from "node:assert/strict";
import { styleIntent, sectionNamed, describeChange, asksForWords } from "../public/shared/restyle.js";
import { normalizeSection } from "../public/shared/site.js";
import { renderSite, hasPhoto, markFillIns } from "../public/shared/kit.js";
import { mockSection } from "../lib/providers/mock-site.js";

const reviews = { type: "testimonials", heading: "What guests say", items: [{ text: "Lovely", name: "Ada" }] };

test("look requests become style settings, not new words", () => {
  assert.deepEqual(styleIntent("make this section darker", reviews), { tone: "dark" });
  assert.deepEqual(styleIntent("style it", reviews), { tone: "gradient", spacing: "roomy" });
  assert.deepEqual(styleIntent("style the reviews section", reviews), { tone: "gradient", spacing: "roomy" });
  assert.equal(styleIntent("make the photo gallery darker", reviews).tone, "dark");
  assert.deepEqual(styleIntent("give it more space and centre it", reviews), { spacing: "roomy", align: "center" });
  assert.equal(styleIntent("make it soft", reviews).tone, "soft");
  assert.ok(styleIntent("try another layout", reviews).layout);
  assert.equal(styleIntent("add a review from Tunde", reviews), null);
  assert.equal(styleIntent("change the heading to Welcome", reviews), null);
  assert.equal(styleIntent("what time is it", reviews), null);
  assert.equal(asksForWords("make it darker"), false);
  assert.equal(asksForWords("rewrite the text"), true);
});

test("a section named in the chat is found on the page", () => {
  const sections = [{ type: "hero" }, { type: "about" }, reviews, { type: "contact" }];
  assert.equal(sectionNamed("make the reviews section dark", sections), 2);
  assert.equal(sectionNamed("make the top darker", sections), 0);
  assert.equal(sectionNamed("make it nice", sections), -1);
});

test("the chat says what changed in plain words", () => {
  assert.equal(describeChange(reviews, { ...reviews, tone: "dark", spacing: "roomy" }), "gave it a dark background and more space around it");
  assert.match(describeChange(reviews, { ...reviews, heading: "New" }), /changed the heading/);
  assert.equal(describeChange(reviews, reviews), "");
});

test("style settings survive cleaning and show in the page", () => {
  const s = normalizeSection({ ...reviews, tone: "brand", spacing: "compact", align: "center", bogus: 1 });
  assert.equal(s.tone, "brand");
  assert.equal(normalizeSection({ ...reviews, tone: "neon" }).tone, undefined);
  const site = { name: "Test", preset: "modern", pages: [{ title: "Home", file: "index.html", sections: [{ type: "hero", heading: "Hi" }, s] }] };
  const html = renderSite(site)["index.html"];
  assert.match(html, /tone-brand/);
  assert.match(html, /sp-compact/);
});

test("the practice model restyles instead of writing the request into the text", () => {
  const r = mockSection(reviews, "make this section darker");
  assert.equal(r.section.tone, "dark");
  assert.equal(r.section.heading, reviews.heading);
  assert.ok(r.say);
});

test("photo words become designed artwork, fill-ins become chips", () => {
  assert.equal(hasPhoto("photo:2"), true);
  assert.equal(hasPhoto("https://images.unsplash.com/x"), true);
  assert.equal(hasPhoto("jollof rice"), false);
  const site = { name: "Test", preset: "modern", pages: [{ title: "Home", file: "index.html", sections: [{ type: "hero-split", heading: "Hi", text: "Call [your phone]", image: "jollof rice" }] }] };
  const html = renderSite(site)["index.html"];
  assert.doesNotMatch(html, /picsum/);
  assert.match(html, /class="art/);
  assert.match(html, /<span class="fill">your phone<\/span>/);
  assert.equal(markFillIns("<script>a[0]</script><p>[x y]</p>"), '<script>a[0]</script><p><span class="fill">x y</span></p>');
});
