import { test } from "node:test";
import assert from "node:assert/strict";
import { parseReply, mergeFiles, safePath } from "../lib/parse.js";

test("parses files, summary and deletes", () => {
  const r = parseReply(`Built a bakery site.
<<<FILE index.html>>>
<h1>Hi</h1>
<<<END FILE>>>
<<<FILE styles.css>>>
\`\`\`css
body{}
\`\`\`
<<<END FILE>>>
<<<DELETE old.html>>>`);
  assert.equal(r.summary, "Built a bakery site.");
  assert.equal(r.files["index.html"], "<h1>Hi</h1>\n");
  assert.equal(r.files["styles.css"], "body{}\n");
  assert.deepEqual(r.deleted, ["old.html"]);
  assert.equal(r.complete, true);
});

test("flags a cut-off reply", () => {
  const r = parseReply("x\n<<<FILE index.html>>>\n<h1>Hi");
  assert.equal(r.complete, false);
  assert.ok(r.files["index.html"].includes("<h1>Hi"));
});

test("rejects unsafe paths", () => {
  for (const p of ["../x.html", "/etc/passwd", ".env", "a/../../b.html", "x.php", "a b.html"]) assert.equal(safePath(p), null, p);
  assert.equal(safePath("./About.HTML"), "about.html");
  assert.equal(safePath("blog/post-1.html"), "blog/post-1.html");
});

test("never deletes index.html and merges edits", () => {
  const r = parseReply("<<<FILE about.html>>>\nA\n<<<END FILE>>>\n<<<DELETE index.html>>>");
  const merged = mergeFiles({ "index.html": "I", "styles.css": "S" }, r);
  assert.deepEqual(Object.keys(merged).sort(), ["about.html", "index.html", "styles.css"]);
});
