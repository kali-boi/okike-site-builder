// End-to-end over HTTP with the practice model: plan -> build -> edit site -> edit one section.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { extractJson, normalizePlan, normalizeSite, normalizeSection } from "../public/shared/site.js";
import { autoFixSite } from "../public/shared/check.js";
import { renderSite } from "../public/shared/kit.js";

let server, base;
before(async () => {
  process.env.AI_PROVIDER_MOCK = "1";
  process.env.MOCK_DELAY_MS = "0";
  process.env.FREE_RUNS_PER_DAY = "4";
  process.env.PORT = "0";
  server = (await import("../server.js")).default;
  await new Promise((r) => (server.listening ? r() : server.once("listening", r)));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

async function call(body) {
  const res = await fetch(`${base}/api/generate`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) return { status: res.status, ...(await res.json()) };
  const events = (await res.text()).split("\n\n").filter(Boolean).map((l) => JSON.parse(l.replace(/^data: /, "")));
  const reply = events.filter((e) => e.type === "delta").map((e) => e.text).join("");
  return { status: res.status, events, json: extractJson(reply) };
}

test("plan, build, change the site, change one section", async () => {
  const p = await call({ mode: "plan", prompt: 'A restaurant called "Mama Put Kitchen" in Lagos. Green colours. WhatsApp 0803 123 4567.' });
  assert.equal(p.status, 200);
  const plan = normalizePlan(p.json);
  assert.equal(plan.name, "Mama Put Kitchen");
  assert.ok(plan.pages[0].sections.includes("menu"));
  assert.equal(plan.colors.brand, "#1f8a4c");
  assert.equal(p.events.at(-1).remaining, 11); // plans get 3x the daily allowance

  const b = await call({ mode: "build", prompt: "same", plan, photos: 2 });
  assert.equal(b.status, 200);
  const site = autoFixSite(normalizeSite(b.json)).site;
  assert.equal(site.pages.length, plan.pages.length);
  assert.ok(JSON.stringify(site).includes("photo:1"));
  const files = renderSite(site);
  assert.ok(files["index.html"].includes("Mama Put Kitchen"));
  assert.ok(files["index.html"].includes("wa.me/"));
  assert.equal(b.events.at(-1).remaining, 3);

  const e = await call({ mode: "edit-site", prompt: "Make it blue and add a faq section", site });
  const edited = normalizeSite(e.json);
  assert.equal(edited.colors.brand, "#1f5fbf");
  assert.ok(edited.pages[0].sections.some((s) => s.type === "faq"));
  assert.equal(edited.pages.length, site.pages.length);

  const s = await call({ mode: "section", prompt: 'Change the heading to "Best food in Lagos"', site, section: site.pages[0].sections[0] });
  const section = normalizeSection(s.json.section || s.json);
  assert.equal(section.heading, "Best food in Lagos");
  assert.equal(section.type, site.pages[0].sections[0].type);
});

test("rejects bad requests for the new modes", async () => {
  assert.equal((await call({ mode: "build", prompt: "x" })).status, 400);
  assert.equal((await call({ mode: "edit-site", prompt: "x" })).status, 400);
  assert.equal((await call({ mode: "section", prompt: "x", site: { pages: [] } })).status, 400);
  assert.equal((await call({ mode: "plan", prompt: "" })).status, 400);
  const huge = { pages: [{ sections: [{ type: "text", text: "x".repeat(90000) }] }] };
  assert.equal((await call({ mode: "edit-site", prompt: "x", site: huge })).status, 400);
});

test("builds run out but planning still works", async () => {
  // 2 builds/edits used above + 1 section = 3 of 4. One more, then the limit.
  const site = { name: "x", pages: [{ title: "Home", file: "index.html", sections: [{ type: "hero", heading: "Hi" }] }] };
  assert.equal((await call({ mode: "edit-site", prompt: "red", site })).status, 200);
  const blocked = await call({ mode: "edit-site", prompt: "red", site });
  assert.equal(blocked.status, 429);
  assert.match(blocked.error, /free runs/);
  assert.equal((await call({ mode: "plan", prompt: "a bakery" })).status, 200);
});

test("chat: asks when unclear, plans, builds, then edits or restyles", async () => {
  const ask = await call({ mode: "chat", prompt: "hi", stage: "describe" });
  assert.equal(ask.status, 200);
  assert.equal(ask.json.action, "ask");
  assert.ok(ask.json.reply.length > 5);
  assert.equal(ask.events.at(-1).remaining, 23); // chat gets 6x the daily allowance

  const plan = await call({ mode: "chat", prompt: "a website for my bakery in Enugu", stage: "describe", history: [{ role: "user", text: "hi" }, { role: "assistant", text: ask.json.reply }] });
  assert.equal(plan.json.action, "plan");
  assert.match(plan.json.brief, /bakery/);

  const build = await call({ mode: "chat", prompt: "looks good, build it", stage: "plan" });
  assert.equal(build.json.action, "build");

  const edit = await call({ mode: "chat", prompt: "add a page for our cakes", stage: "site", site: { name: "Bakery", pages: [{ title: "Home", file: "index.html", sections: [{ type: "hero", heading: "Fresh bread" }] }] } });
  assert.equal(edit.json.action, "edit");
  assert.match(edit.json.instruction, /cakes/);

  const style = await call({ mode: "chat", prompt: "make the colours warmer", stage: "site" });
  assert.equal(style.json.action, "style");
});

test("chat: bad requests are turned away", async () => {
  assert.equal((await call({ mode: "chat", prompt: "" })).status, 400);
  const odd = await call({ mode: "chat", prompt: "hello there friend", stage: "nonsense", history: "not a list" });
  assert.equal(odd.status, 200); // unknown stage falls back to describe, bad history is ignored
});

test("build page by page, then change the site in small parts", async () => {
  const p = await call({ mode: "plan", prompt: 'A salon called "Glow Studio" in Abuja with prices and a gallery. WhatsApp 0803 000 1111.' });
  const plan = normalizePlan(p.json);
  assert.ok(plan.pages.length >= 2);
  const pages = [];
  for (const [i, pg] of plan.pages.entries()) {
    const r = await call({ mode: "page", prompt: "same", plan, page: pg, spread: i, photos: 1 });
    assert.equal(r.status, 200);
    assert.equal(r.json.file, pg.file);
    assert.equal(r.json.sections.length, pg.sections.length);
    pages.push(r.json);
  }
  assert.ok(pages[0].tagline !== undefined);
  const site = autoFixSite(normalizeSite({ name: plan.name, preset: plan.preset, colors: plan.colors, contact: plan.contact, pages })).site;
  assert.ok(renderSite(site)["index.html"].includes("Glow Studio"));

  const addPlan = await call({ mode: "edit-plan", prompt: "add a team page", site });
  assert.equal(addPlan.json.changes[0].action, "add");
  assert.equal(addPlan.json.changes[0].file, "team.html");
  const added = await call({ mode: "page", prompt: "add a team page", plan: { ...plan, pages: [...plan.pages, addPlan.json.changes[0]] }, page: addPlan.json.changes[0] });
  assert.ok(added.json.sections.some((s) => s.type === "team"));

  const editPlan = await call({ mode: "edit-plan", prompt: "add a faq section", site });
  const change = editPlan.json.changes[0];
  assert.equal(change.action, "edit");
  const page = site.pages.find((x) => x.file === change.file);
  const edited = await call({ mode: "edit-page", prompt: change.note, site, page });
  assert.ok(edited.json.sections.some((s) => s.type === "faq"));
  assert.equal(edited.events.at(-1).remaining, 4 * 10 - plan.pages.length - 4); // parts share a larger allowance

  const look = await call({ mode: "edit-plan", prompt: "make it blue", site });
  assert.equal(look.json.colors.brand, "#1f5fbf");
  assert.equal(look.json.changes.length, 0);

  assert.equal((await call({ mode: "page", prompt: "x", plan })).status, 400);
  assert.equal((await call({ mode: "edit-page", prompt: "x", site })).status, 400);
});

test("chat sends the whole conversation as real turns", async () => {
  const { buildJsonMessages } = await import("../lib/prompt.js");
  const history = [
    { role: "assistant", text: "Hi! What's the site for?" },
    { role: "user", text: "My bakery, Sweet Crumbs" },
    { role: "assistant", text: "Lovely. Where are you based?" },
    { role: "user", text: "Enugu" },
  ];
  const { messages, maxTokens } = buildJsonMessages({ mode: "chat", prompt: "what did I call it?", history, stage: "describe" });
  assert.deepEqual(messages.map((m) => m.role), ["user", "assistant", "user", "user"]);
  assert.equal(messages[0].content, "My bakery, Sweet Crumbs");
  assert.equal(JSON.parse(messages[1].content).reply, "Lovely. Where are you based?");
  assert.match(messages.at(-1).content, /Latest message:\nwhat did I call it\?/);
  assert.ok(maxTokens <= 1500);
});
