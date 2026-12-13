// End-to-end: start the real server with the practice model and build + edit a site over HTTP.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { parseReply, mergeFiles } from "../lib/parse.js";

let server, base;
before(async () => {
  process.env.AI_PROVIDER_MOCK = "1";
  process.env.MOCK_DELAY_MS = "0";
  process.env.FREE_RUNS_PER_DAY = "3";
  process.env.PORT = "0";
  server = (await import("../server.js")).default;
  await new Promise((r) => (server.listening ? r() : server.once("listening", r)));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

async function generate(body) {
  const res = await fetch(`${base}/api/generate`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) return { status: res.status, ...(await res.json()) };
  const events = (await res.text()).split("\n\n").filter(Boolean).map((l) => JSON.parse(l.replace(/^data: /, "")));
  return { status: res.status, events, reply: events.filter((e) => e.type === "delta").map((e) => e.text).join("") };
}

test("serves the app and lists models without keys", async () => {
  const html = await (await fetch(base)).text();
  assert.match(html, /OKIKE Site Builder/);
  const models = await (await fetch(`${base}/api/models`)).json();
  assert.deepEqual(models.models.map((m) => m.id), ["mock"]);
  assert.equal(models.default, "mock");
  assert.ok(!JSON.stringify(models).includes("KEY"));
  assert.equal((await fetch(`${base}/../server.js`)).status, 404);
});

test("builds, edits, then hits the daily free limit", async () => {
  const first = await generate({ mode: "create", prompt: 'A site for "Uyo Bakes", a bakery. Purple colours.' });
  assert.equal(first.status, 200);
  const site = parseReply(first.reply);
  assert.ok(site.complete);
  assert.ok(site.files["index.html"].includes("Uyo Bakes"));
  assert.ok(site.files["styles.css"].includes("#6c3fb5"));
  assert.equal(first.events.at(-1).type, "done");
  assert.equal(first.events.at(-1).remaining, 2);

  const edit = await generate({ mode: "edit", prompt: "Make it green", files: site.files });
  const changed = mergeFiles(site.files, parseReply(edit.reply));
  assert.ok(changed["styles.css"].includes("#1f8a4c"));
  assert.equal(changed["index.html"], site.files["index.html"]);

  await generate({ mode: "create", prompt: "third run" });
  const blocked = await generate({ mode: "create", prompt: "fourth run" });
  assert.equal(blocked.status, 429);
});

test("rejects bad input and unknown or paid models", async () => {
  assert.equal((await generate({ mode: "create", prompt: "" })).status, 400);
  assert.equal((await generate({ mode: "edit", prompt: "x", files: {} })).status, 400);
  assert.equal((await generate({ mode: "create", prompt: "x", model: "claude" })).status, 400);
  assert.equal((await generate({ mode: "create", prompt: "x", model: "nope" })).status, 400);
});
