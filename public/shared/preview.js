// Builds one self-contained HTML document for the preview frame:
// local CSS/JS files are inlined, uploaded photos are swapped in, clicks on links to other pages
// are sent to the app, and in edit mode clicking a section selects it.

function escapeClosing(text, tag) {
  return text.replace(new RegExp(`</${tag}`, "gi"), `<\\/${tag}`);
}

const NAV_SCRIPT = `<script>
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("a[href]");
  if (!a) return;
  var href = a.getAttribute("href");
  if (/^(https?:|mailto:|tel:|\\/\\/)/i.test(href)) { a.target = "_blank"; return; }
  if (href.charAt(0) === "#") return;
  e.preventDefault();
  parent.postMessage({ type: "okike-nav", href: href }, "*");
});
<\/script>`;

const EDIT_SCRIPT = (selected) => `<style>
[data-section] { cursor: pointer; position: relative; }
[data-section]:hover { outline: 3px dashed #b5532a; outline-offset: -3px; }
[data-section="${Number(selected)}"] { outline: 3px solid #b5532a !important; outline-offset: -3px; }
[data-section]:hover::after { content: "Click to edit this section"; position: absolute; top: 8px; right: 8px; background: #b5532a; color: #fff; font: 600 12px system-ui, sans-serif; padding: 4px 8px; border-radius: 6px; z-index: 50; }
</style>
<script>
document.addEventListener("click", function (e) {
  var s = e.target.closest && e.target.closest("[data-section]");
  if (!s) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  parent.postMessage({ type: "okike-section", index: Number(s.getAttribute("data-section")) }, "*");
}, true);
<\/script>`;

export function buildPreview(files, page, opts = {}) {
  let html = files[page];
  if (html == null) return "<p style='font-family:sans-serif;padding:2rem'>Page not found.</p>";
  html = html.replace(/<link\b[^>]*href=["']([^"']+)["'][^>]*>/gi, (tag, href) => {
    if (!/stylesheet/i.test(tag)) return tag;
    const css = files[href.replace(/^\.\//, "").toLowerCase()];
    return css == null ? tag : `<style>${escapeClosing(css, "style")}</style>`;
  });
  html = html.replace(/<script\b([^>]*)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/gi, (tag, a, src, b) => {
    const js = files[src.replace(/^\.\//, "").toLowerCase()];
    return js == null ? tag : `<script${a}${b}>${escapeClosing(js, "script")}</script>`;
  });
  const assets = opts.assets || {};
  if (Object.keys(assets).length) {
    html = html.replace(/(["'(])(images\/[a-z0-9-]+\.(?:jpg|png))(?=["')])/gi, (m, q, path) => (assets[path] ? q + assets[path] : m));
  }
  const follow = opts.follow
    ? `<script>(function(){document.documentElement.classList.remove("js");var s=document.querySelectorAll("[data-section]");var l=s[s.length-1];if(l){l.classList.add("okike-new");l.scrollIntoView({block:"center"});}})();</script><style>.okike-new{animation:okikeIn .6s ease both}@keyframes okikeIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}html{scroll-behavior:auto!important}</style>`
    : "";
  const extra = NAV_SCRIPT + follow + (opts.editMode ? EDIT_SCRIPT(opts.selected ?? -1) : "");
  return /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `${extra}</body>`) : html + extra;
}

// Resolve a link like "about.html", "./menu.html#top" or "/contact.html" to a file name.
export function resolvePage(files, href) {
  const clean = href.split("#")[0].split("?")[0].replace(/^\.?\//, "").toLowerCase();
  if (!clean) return null;
  const base = clean.replace(/\/$/, "");
  for (const candidate of [clean, `${base}.html`, `${base}/index.html`]) {
    if (typeof files[candidate] === "string") return candidate;
  }
  return null;
}

// A stand-alone page that shows the whole site full screen, in its own tab, with links between
// pages working. Each page is a ready preview document; the frame inside swaps pages on click.
export function fullSiteDocument(files, start, opts = {}) {
  const pages = {};
  for (const name of Object.keys(files)) if (/\.html$/i.test(name)) pages[name] = buildPreview(files, name, { assets: opts.assets });
  const first = pages[start] ? start : pages["index.html"] ? "index.html" : Object.keys(pages)[0];
  const data = JSON.stringify(pages).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const title = String(opts.title || "Site preview").replace(/[<>&"]/g, "");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>html,body{margin:0;height:100%;background:#fff}iframe{display:block;border:0;width:100%;height:100%}</style>
</head>
<body>
<iframe id="site" title="${title}"></iframe>
<script>
var pages = ${data};
var frame = document.getElementById("site");
var want = "";
function go(href) {
  var parts = String(href || "").split("#");
  var name = parts[0].split("?")[0].replace(/^\\.?\\//, "").toLowerCase() || "index.html";
  if (!pages[name] && pages[name + ".html"]) name += ".html";
  if (!pages[name]) return;
  want = parts[1] || "";
  frame.srcdoc = pages[name];
}
frame.addEventListener("load", function () {
  if (!want) return;
  try { var el = frame.contentDocument.getElementById(want); if (el) el.scrollIntoView(); } catch (e) {}
});
addEventListener("message", function (e) {
  if (e.source === frame.contentWindow && e.data && e.data.type === "okike-nav") go(e.data.href);
});
go(${JSON.stringify(first)});
</script>
</body>
</html>
`;
}
