import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeZip, crc32 } from "../public/shared/zip.js";
import { buildPreview, resolvePage } from "../public/shared/preview.js";

test("crc32 matches known value", () => {
  assert.equal(crc32(new TextEncoder().encode("hello")), 0x3610a686);
});

test("zip opens with a standard unzip tool", { skip: !hasPython() }, () => {
  const dir = mkdtempSync(join(tmpdir(), "zip-"));
  const zipPath = join(dir, "site.zip");
  writeFileSync(zipPath, makeZip({ "index.html": "<h1>Ọ̀kíkẹ́</h1>", "css/styles.css": "body{}" }));
  const out = execFileSync("python3", ["-I", "-c",
    "import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print(sorted(z.namelist()));print(z.read('index.html').decode())", zipPath]).toString();
  assert.match(out, /'css\/styles.css', 'index.html'/);
  assert.match(out, /Ọ̀kíkẹ́/);
});

test("preview inlines css/js and adds navigation", () => {
  const html = buildPreview({
    "index.html": '<html><head><link rel="stylesheet" href="styles.css"></head><body><a href="about.html">A</a><script src="script.js"></script></body></html>',
    "styles.css": "h1{color:red}",
    "script.js": "console.log('</script>')",
  }, "index.html");
  assert.match(html, /<style>h1\{color:red\}<\/style>/);
  assert.match(html, /console\.log\('<\\\/script>'\)/);
  assert.match(html, /okike-nav/);
});

test("resolves page links", () => {
  const files = { "index.html": "", "about.html": "", "blog/index.html": "" };
  assert.equal(resolvePage(files, "./about.html#team"), "about.html");
  assert.equal(resolvePage(files, "/about"), "about.html");
  assert.equal(resolvePage(files, "blog/"), "blog/index.html");
  assert.equal(resolvePage(files, "missing.html"), null);
});

function hasPython() {
  try { execFileSync("python3", ["--version"]); return true; } catch { return false; }
}
