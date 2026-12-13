// Turns the AI's reply into files. Used by both the server (tests) and the browser.
//
// Reply format the AI is asked to use:
//   one short summary line
//   <<<FILE index.html>>>
//   ...full file...
//   <<<END FILE>>>
//   <<<DELETE old-page.html>>>

const ALLOWED_EXT = /\.(html|css|js|svg|json|txt|xml|webmanifest)$/i;
export const MAX_FILES = 30;

export function safePath(p) {
  if (typeof p !== "string") return null;
  let path = p.trim().replace(/^["'`]+|["'`]+$/g, "").replace(/\\/g, "/").replace(/^\.?\/+/, "");
  if (!path || path.length > 100) return null;
  if (path.split("/").some((seg) => seg === ".." || seg === "" || seg.startsWith("."))) return null;
  if (!/^[A-Za-z0-9._\-/]+$/.test(path)) return null;
  if (!ALLOWED_EXT.test(path)) return null;
  return path.toLowerCase();
}

// Some models wrap a file in ``` fences even when told not to.
function stripFences(text) {
  const t = text.replace(/^\s*\n/, "").replace(/\s+$/, "");
  const m = t.match(/^```[\w-]*\n([\s\S]*?)\n```$/);
  return (m ? m[1] : t) + "\n";
}

export function parseReply(reply) {
  const files = {};
  const deleted = [];
  const text = String(reply || "");
  const firstMarker = text.search(/<<<(FILE|DELETE)\s/);
  const summary = (firstMarker === -1 ? text : text.slice(0, firstMarker)).trim().split("\n")[0].slice(0, 300);

  const re = /<<<FILE\s+([^>\n]+?)\s*>>>\n?([\s\S]*?)(?:<<<END FILE>>>|(?=<<<FILE\s)|$)/g;
  let m;
  while ((m = re.exec(text)) && Object.keys(files).length < MAX_FILES) {
    const path = safePath(m[1]);
    if (!path) continue;
    files[path] = stripFences(m[2]);
  }
  const delRe = /<<<DELETE\s+([^>\n]+?)\s*>>>/g;
  while ((m = delRe.exec(text))) {
    const path = safePath(m[1]);
    if (path && path !== "index.html") deleted.push(path);
  }
  const opened = (text.match(/<<<FILE\s/g) || []).length;
  const closed = (text.match(/<<<END FILE>>>/g) || []).length;
  const complete = opened > 0 && opened === closed;
  return { summary, files, deleted, complete };
}

// Apply an edit reply on top of the current project.
export function mergeFiles(current, parsed) {
  const next = { ...current, ...parsed.files };
  for (const p of parsed.deleted) delete next[p];
  return next;
}
