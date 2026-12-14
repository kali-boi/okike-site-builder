import { parseReply, mergeFiles } from "./shared/parse.js";
import { buildPreview, resolvePage, fullSiteDocument } from "./shared/preview.js";
import { makeZip, dataUrlToBytes } from "./shared/zip.js";
import { PRESETS, PRESET_IDS, SECTIONS, SECTION_TYPES, LAYOUTS, layoutFor, renderSite } from "./shared/kit.js";
import { extractJson, normalizePlan, normalizeSite, normalizeSection, pagesToText, textToPages, partialSections } from "./shared/site.js";
import { autoFixSite, checkFiles, fixPhotoRefs, usePhotos } from "./shared/check.js";
import { photoQueries, applyPhotos } from "./shared/photos.js";
import { TEMPLATES } from "./shared/templates.js";
import { makeCloud, makeSlug } from "./shared/cloud.js";
import { styleIntent, sectionNamed, describeChange, asksForWords, STYLE_KEYS } from "./shared/restyle.js";

const $ = (id) => document.getElementById(id);
const STORE = "okike.sites.v1";
const DRAFT_STORE = "okike.draft.v1";
const ASSET_STORE = (id) => `okike.assets.${id}`;
const MAX_HISTORY = 15;
const MAX_PHOTOS = 8;
const MAX_CHAT = 60;

// [label, prompt, card colours]
const EXAMPLES = [
  ["Restaurant", 'A website for "Mama Ekaette Kitchen", a restaurant in Uyo serving afang soup, edikang ikong and jollof rice. Home, menu and contact pages. Warm orange colours and a WhatsApp order button.', "#d9622b", "#f3b03d"],
  ["Portfolio", "A personal portfolio for a computer science graduate who does web design and motion graphics. Projects grid, about section, and contact. Elegant black and gold.", "#1c1c22", "#c9a14a"],
  ["Salon", 'A one-page site for "Glow Hair Studio" in Lagos: services with prices left as placeholders, booking by WhatsApp, opening hours, and photo gallery. Soft pink and cream.', "#d98aa0", "#f5e6da"],
  ["Church event", "A landing page for a youth tech conference hosted by a church. Schedule, speakers, register button and location map link. Modern purple design.", "#5b3fd1", "#9b7bff"],
];

let state = load();
let current = state.sites.find((s) => s.id === state.currentId) || null;
let page = "index.html";
let running = null; // AbortController while the AI is working
let busyKind = null; // "build" | "change" while the preview should show the busy screen
let cloud = null; // signed-in saving and publishing, when the server has Supabase settings
let cloudCfg = {};
let syncTimer = null;
let syncVersion = null;
let live = null; // { site, file, count } while a page is being written, so the preview fills in as it goes
let pending = ""; // what the typing bubble says
let editMode = false;
let selected = null; // index of the selected section on the current page
let panel = "chat"; // chat | design
let draft = loadDraft(); // a site that's still being talked about or planned

// ---------- storage ----------
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORE));
    if (data && Array.isArray(data.sites)) {
      // Redraw saved sites with the current design kit, so improvements reach sites made earlier.
      for (const s of data.sites) {
        if (!s.site) continue;
        try {
          s.files = renderSite(normalizeSite(s.site));
        } catch {}
      }
      return data;
    }
  } catch {}
  return { sites: [], currentId: null };
}
function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_STORE));
    if (d && Array.isArray(d.chat)) return { prompt: d.prompt || "", plan: d.plan ? normalizePlan(d.plan) : null, chat: d.chat, assets: {} };
  } catch {}
  return { prompt: "", plan: null, chat: [], assets: {} };
}
function save() {
  state.currentId = current?.id || null;
  try {
    // Photos are big, so they live under their own key per site.
    const slim = state.sites.map(({ assets, ...rest }) => ({ ...rest, chat: (rest.chat || []).slice(-MAX_CHAT) }));
    localStorage.setItem(STORE, JSON.stringify({ ...state, sites: slim }));
    if (current?.assets) localStorage.setItem(ASSET_STORE(current.id), JSON.stringify(current.assets));
    localStorage.setItem(DRAFT_STORE, JSON.stringify({ prompt: draft.prompt, plan: draft.plan, chat: draft.chat.slice(-MAX_CHAT) }));
  } catch {
    setStatus("Your browser storage is full. Download your site to keep it, or remove some photos.", true);
  }
}
function assetsFor(site) {
  if (!site) return {};
  if (!site.assets) {
    try {
      site.assets = JSON.parse(localStorage.getItem(ASSET_STORE(site.id))) || {};
    } catch {
      site.assets = {};
    }
  }
  return site.assets;
}
const photoKeys = (assets) => Object.keys(assets).filter((k) => k.startsWith("images/photo-")).sort((a, b) => parseInt(a.slice(13)) - parseInt(b.slice(13)));
const photoCount = (assets) => photoKeys(assets).length;
const photosNow = () => photoCount(current ? assetsFor(current) : draft.assets);

// ---------- UI helpers ----------
function setStatus(text, isError = false) {
  $("status").textContent = text;
  $("status").classList.toggle("error", isError);
  $("busy-text").textContent = text;
}
const isKit = () => Boolean(current?.site);
const hasSite = () => Boolean(current && current.files?.["index.html"]);

function pages() {
  if (!current) return [];
  if (isKit()) return current.site.pages.map((p) => p.file);
  return Object.keys(current.files)
    .filter((f) => f.endsWith(".html"))
    .sort((a, b) => (a === "index.html" ? -1 : b === "index.html" ? 1 : a.localeCompare(b)));
}
function pageTitle(file) {
  const p = isKit() && current.site.pages.find((x) => x.file === file);
  return p ? p.title : file === "index.html" ? "Home" : file.replace(/\.html$/, "").replace(/[-_/]/g, " ");
}
const currentPage = () => (isKit() ? current.site.pages.find((p) => p.file === page) : null);
const sectionLabel = (type) => (type === "hero-split" ? "Banner with photo" : type === "cta" ? "Call to action" : type === "faq" ? "Questions" : type[0].toUpperCase() + type.slice(1));
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function step() {
  if (current) return isKit() ? "site" : "legacy";
  return draft.plan ? "plan" : "describe";
}

// ---------- the conversation ----------
function convo() {
  if (!current) return draft.chat;
  if (!current.chat) current.chat = [];
  return current.chat;
}
function say(text, kind) {
  if (!text) return;
  convo().push(kind ? { role: "assistant", text, kind } : { role: "assistant", text });
  save();
  render();
}
// What the AI sees of the talk so far: plain lines, no notes or errors.
function talkSoFar(list) {
  return list
    .filter((m) => !m.kind || m.kind === "plan")
    .slice(-20)
    .map((m) => ({ role: m.role === "user" ? "user" : "assistant", text: String(m.text).slice(0, 1200) }));
}

function greeting() {
  if (current && isKit()) return `This is ${current.name}. Tell me what to change, like "make the colours warmer" or "add a page for our prices". You can also press Select and click any part of the page.`;
  if (current) return `This is ${current.name}. Tell me what to change and I'll update the pages.`;
  return "Hi, I'm here to build your website. Tell me about the business or project in your own words, and I'll plan the pages for you to check.";
}

// A plan card, drawn from the plan form so edits in Design show here too.
function planCard() {
  const box = document.createElement("div");
  box.className = "plan-card";
  const list = textToPages($("plan-pages").value);
  const name = $("plan-name").value.trim() || "Your site";
  const n = list.reduce((a, p) => a + p.sections.length, 0);
  box.style.setProperty("--brand", $("plan-brand").value || "#1f3a2e");
  box.innerHTML = `<div class="plan-card-head"><i></i><div><strong>${esc(name)}</strong><small>${list.length} page${list.length === 1 ? "" : "s"} · ${n} sections · ${esc(PRESETS[$("plan-preset").value]?.label || "")}</small></div></div>
    <ul>${list.map((p) => `<li><b>${esc(p.title)}</b><span>${p.sections.length ? esc(p.sections.map(sectionLabel).join(", ")) : "Sections picked by the AI"}</span></li>`).join("")}</ul>
    ${draft.plan?.question && !$("plan-answer").value.trim() ? `<p class="plan-q">${esc(draft.plan.question)}</p>` : ""}
    <div class="plan-actions"><button type="button" class="primary small" data-act="build">Build it</button><button type="button" class="ghost small" data-act="details">Edit details</button></div>`;
  box.querySelector('[data-act="build"]').onclick = () => run(() => buildFromPlan());
  box.querySelector('[data-act="details"]').onclick = () => setPanel("design");
  return box;
}

function bubble(m) {
  const row = document.createElement("div");
  if (m.kind === "note" || m.kind === "error") {
    row.className = `note${m.kind === "error" ? " error" : ""}`;
    row.textContent = m.text;
    return row;
  }
  row.className = `msg ${m.role === "user" ? "me" : "ai"}`;
  if (m.role !== "user") row.innerHTML = `<span class="avatar" aria-hidden="true">O</span>`;
  const b = document.createElement("div");
  b.className = "bubble";
  b.textContent = m.text;
  row.append(b);
  return row;
}

function renderThread() {
  const box = $("thread");
  const list = convo();
  box.innerHTML = "";
  box.append(bubble({ role: "assistant", text: greeting() }));
  if (!list.length && step() === "describe") {
    const chips = document.createElement("div");
    chips.className = "suggestions";
    for (const [label, text] of EXAMPLES) {
      const c = document.createElement("button");
      c.type = "button";
      c.className = "chip";
      c.textContent = label;
      c.onclick = () => fillComposer(text);
      chips.append(c);
    }
    box.append(chips);
    const strip = document.createElement("div");
    strip.className = "phone-gallery";
    strip.innerHTML = `<span class="label">Or start from a ready site</span>`;
    const row = document.createElement("div");
    row.className = "phone-gallery-row";
    for (const t of TEMPLATES) {
      const c = document.createElement("button");
      c.type = "button";
      c.className = "phone-tpl";
      c.dataset.template = t.id;
      const colors = t.site.colors || {};
      c.innerHTML = `<i style="background:linear-gradient(135deg,${esc(colors.brand || "#444")},${esc(colors.accent || "#999")})"></i><b>${esc(t.label)}</b><small>${esc(t.blurb)}</small>`;
      c.onclick = () => useTemplate(t);
      row.append(c);
    }
    strip.append(row);
    box.append(strip);
  }
  // The plan card follows the newest plan message while the site isn't built yet.
  const lastPlan = step() === "plan" ? list.map((m) => m.kind).lastIndexOf("plan") : -1;
  list.forEach((m, i) => {
    if (m.kind === "plan") {
      if (i === lastPlan) box.append(planCard());
      else box.append(bubble({ role: "assistant", text: m.text }));
    } else box.append(bubble(m));
  });
  if (running) {
    const row = document.createElement("div");
    row.className = "msg ai typing";
    row.innerHTML = `<span class="avatar" aria-hidden="true">O</span><div class="bubble"><span class="dots"><i></i><i></i><i></i></span><span class="typing-text"></span></div>`;
    row.querySelector(".typing-text").textContent = pending;
    box.append(row);
  }
  box.scrollTop = box.scrollHeight;
}

function fillComposer(text) {
  const c = $("composer");
  c.value = text;
  grow();
  c.focus();
}
function grow() {
  const c = $("composer");
  c.style.height = "auto";
  c.style.height = Math.min(c.scrollHeight, 200) + "px";
}

// Step 2 on the right: a live sketch of the plan.
function renderOutline() {
  const box = $("plan-outline");
  const list = textToPages($("plan-pages").value);
  const name = $("plan-name").value.trim() || "Your site";
  box.style.setProperty("--brand", $("plan-brand").value || "#1f3a2e");
  box.innerHTML = `<p class="eyebrow">The plan</p><h3>${esc(name)}</h3><p class="lead">${list.length} page${list.length === 1 ? "" : "s"}. Ask for changes in the chat, or say "build it".</p>
    <div class="outline-grid">${list
      .map(
        (p) => `<div class="outline-page"><header><i></i>${esc(p.title)}</header><ol>${
          p.sections.length
            ? p.sections.map((t) => `<li class="${t.startsWith("hero") ? "hero" : ""}">${esc(sectionLabel(t))}</li>`).join("")
            : `<li class="empty-sec">The AI will pick sections</li>`
        }</ol></div>`
      )
      .join("")}</div>`;
}

function setPanel(p) {
  panel = p;
  render();
}

function render() {
  const st = step();
  const busy = Boolean(running);
  $("go").disabled = busy;
  $("stop").hidden = !busy;
  $("download").disabled = !hasSite() || busy;
  $("code").disabled = !hasSite();
  $("fullview").disabled = !hasSite();
  $("undo").disabled = !hasSite() || !current.history?.length || busy;
  $("edit-mode").disabled = st !== "site" || busy;
  if (st !== "site") editMode = false;
  $("edit-mode").setAttribute("aria-pressed", String(editMode));
  if (!editMode) selected = null;

  // panels
  $("tab-chat").setAttribute("aria-selected", String(panel === "chat"));
  $("tab-design").setAttribute("aria-selected", String(panel === "design"));
  $("chat-pane").hidden = panel !== "chat";
  $("design-pane").hidden = panel !== "design";
  $("plan-box").hidden = st !== "plan";
  $("style-box").hidden = st !== "site";
  $("design-empty").hidden = st === "plan" || st === "site";
  $("site-title").textContent = current?.name || (draft.plan && $("plan-name").value.trim()) || "New site";
  $("sites-count").textContent = state.sites.length ? `Your sites (${state.sites.length})` : "Your sites";
  $("mobile-preview").textContent = $("app").classList.contains("show-preview") ? "Chat" : "Preview";

  // composer
  const sec = editMode && selected != null && currentPage()?.sections[selected];
  $("composer").placeholder = sec
    ? `What should change in the ${sectionLabel(sec.type).toLowerCase()} section?`
    : { describe: "Describe the website you want…", plan: 'Ask for changes, or say "build it"…', site: "Ask for a change…", legacy: "Ask for a change…" }[st];
  const n = photoCount(draft.assets);
  $("attach-note").hidden = Boolean(current) || !n;
  $("attach-note").textContent = n ? `${n} photo${n > 1 ? "s" : ""} attached. I'll use them in the site.` : "";

  // page tabs
  const tabs = $("tabs");
  tabs.innerHTML = "";
  if (hasSite() && !current.files[page]) page = "index.html";
  for (const p of hasSite() ? pages() : []) {
    const b = document.createElement("button");
    b.className = "tab";
    b.role = "tab";
    b.textContent = pageTitle(p);
    b.setAttribute("aria-selected", String(p === page));
    b.onclick = () => {
      page = p;
      selected = null;
      render();
    };
    tabs.appendChild(b);
  }

  // preview
  const showLive = Boolean(busy && live && live.count > 0);
  $("busy").hidden = !(busy && busyKind) || showLive;
  $("busy-title").textContent = busyKind === "build" ? "Building your pages" : "Making your change";
  $("empty").hidden = hasSite();
  $("welcome").hidden = st !== "describe";
  $("plan-outline").hidden = st !== "plan";
  if (st === "plan") renderOutline();
  $("browser").hidden = !hasSite() && !showLive;
  $("edit-banner").hidden = !(editMode && selected == null);
  $("preview").hidden = !hasSite() && !showLive;
  if (showLive) {
    if (live.doc && $("preview").srcdoc !== live.doc) $("preview").srcdoc = live.doc;
  } else if (hasSite()) {
    const doc = buildPreview(current.files, page, { assets: assetsFor(current), editMode, selected });
    if ($("preview").srcdoc !== doc) $("preview").srcdoc = doc;
  }

  renderThread();
  renderSectionBox();
  if (cloud) renderAccount();
  if (st === "site") renderStyleBox();
  renderChecks();

  // code view
  if (hasSite() && !$("code-view").hidden) {
    const sel = $("code-file");
    const files = Object.keys(current.files).sort();
    const keep = files.includes(sel.value) ? sel.value : page;
    sel.innerHTML = files.map((f) => `<option>${f}</option>`).join("");
    sel.value = keep;
    $("code-text").textContent = current.files[keep] || "";
  }

  // your sites
  const list = $("project-list");
  list.innerHTML = "";
  for (const s of [...state.sites].sort((a, b) => b.updatedAt - a.updatedAt)) {
    const li = document.createElement("li");
    if (current && s.id === current.id) li.className = "active";
    const open = document.createElement("button");
    open.className = "open";
    open.textContent = s.name;
    open.onclick = () => {
      if (running) return;
      current = s;
      page = "index.html";
      editMode = false;
      save();
      render();
      setStatus("");
    };
    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "×";
    del.title = `Delete ${s.name}`;
    del.onclick = () => {
      if (running || !confirm(`Delete "${s.name}" from this browser?`)) return;
      state.sites = state.sites.filter((x) => x.id !== s.id);
      localStorage.removeItem(ASSET_STORE(s.id));
      if (current?.id === s.id) current = null;
      save();
      render();
    };
    li.append(open, del);
    list.appendChild(li);
  }
}

function renderSectionBox() {
  const pg = currentPage();
  const sec = editMode && pg && selected != null ? pg.sections[selected] : null;
  $("section-box").hidden = !sec;
  if (!sec) return;
  $("section-title").textContent = `${sectionLabel(sec.type)} (${selected + 1} of ${pg.sections.length})`;
  $("section-up").disabled = selected === 0 || Boolean(running);
  $("section-down").disabled = selected === pg.sections.length - 1 || Boolean(running);
  $("section-remove").disabled = pg.sections.length <= 1 || Boolean(running);
  $("section-add").disabled = Boolean(running);
  const options = LAYOUTS[sec.type] || [];
  const box = $("section-layout");
  box.hidden = options.length < 2;
  if (options.length > 1) {
    const nth = pg.sections.slice(0, selected).filter((x) => x.type === sec.type).length;
    const now = layoutFor(sec, current.site, nth);
    box.innerHTML = options.map((o) => `<option value="${o}"${o === now ? " selected" : ""}>Layout: ${o}</option>`).join("");
    box.disabled = Boolean(running);
  }
}

function renderStyleBox() {
  const s = current.site;
  const theme = PRESETS[s.preset] || PRESETS.modern;
  const set = (id, v) => {
    if (document.activeElement !== $(id)) $(id).value = v ?? "";
  };
  set("st-name", s.name);
  set("st-preset", s.preset);
  set("st-brand", s.colors?.brand || theme.brand);
  set("st-accent", s.colors?.accent || theme.accent);
  for (const k of ["phone", "whatsapp", "email", "address", "hours"]) set(`st-${k}`, s.contact?.[k]);
  const assets = assetsFor(current);
  $("logo-slot").innerHTML = "";
  if (assets["images/logo.png"]) $("logo-slot").append(thumb(assets["images/logo.png"], "", () => removeAsset("images/logo.png")));
  $("photo-slot").innerHTML = "";
  photoKeys(assets).forEach((k, i) => $("photo-slot").append(thumb(assets[k], String(i + 1), () => removeAsset(k))));
  $("use-photos").hidden = !photoCount(assets);
}

function thumb(src, label, onRemove) {
  const d = document.createElement("div");
  d.className = "thumb";
  d.innerHTML = `<img alt=""><button type="button" title="Remove">×</button>${label ? `<small>${label}</small>` : ""}`;
  d.querySelector("img").src = src;
  d.querySelector("button").onclick = onRemove;
  return d;
}

function renderChecks() {
  const c = isKit() ? current.checks : null;
  const items = c ? [...c.fixed.map((t) => ["fixed", `Fixed: ${t}`]), ...c.notes.map((t) => ["note", t])] : [];
  $("checks-box").hidden = !items.length;
  $("checks-count").textContent = items.length ? `(${c.fixed.length} fixed, ${c.notes.length} to look at)` : "";
  $("checks-list").innerHTML = "";
  for (const [cls, text] of items) {
    const li = document.createElement("li");
    li.className = cls;
    li.textContent = text;
    $("checks-list").append(li);
  }
}

// ---------- the site pipeline: JSON -> checked -> pages ----------
function applySite(rawSite, { record = true, label = "" } = {}) {
  const assets = assetsFor(current);
  let site = normalizeSite(rawSite);
  site.logo = Boolean(assets["images/logo.png"]);
  site = fixPhotoRefs(site, photoCount(assets));
  const { site: fixed, fixed: fixes, notes } = autoFixSite(site);
  if (record && current.site) current.history = [...(current.history || []), { site: current.site, files: current.files }].slice(-MAX_HISTORY);
  current.site = fixed;
  current.files = renderSite(fixed);
  current.checks = { fixed: fixes, notes };
  current.name = fixed.name || current.name || "My site";
  current.updatedAt = Date.now();
  if (!current.files[page]) page = "index.html";
  save();
  render();
  if (label) setStatus(label);
  fillPhotos(current);
  queueSync(record ? label || "Changed the site" : "First version");
}

// Real stock photos (Pexels) for the topics the AI wrote, when the server has a key.
let photosOn = false;
async function fillPhotos(site) {
  if (!photosOn || !site?.site) return;
  const queries = photoQueries(site.site);
  if (!queries.length) return;
  try {
    const res = await fetch("api/photos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ queries }) });
    if (!res.ok) return;
    const { photos } = await res.json();
    if (!photos || !Object.keys(photos).length || !site.site) return;
    const next = structuredClone(site.site);
    if (!applyPhotos(next, photos)) return;
    site.site = next;
    site.files = renderSite(next);
    save();
    if (site === current) render();
    queueSync(null, site);
  } catch {
    // Placeholder photos stay. Nothing else depends on this.
  }
}

// ---------- models ----------
async function loadModels() {
  const sel = $("model");
  try {
    const res = await fetch("api/models");
    const data = await res.json();
    sel.innerHTML = data.models
      .map((m) => `<option value="${m.id}">${m.label}${m.tier === "paid" ? ` (${m.credits} credits)` : ""}</option>`)
      .join("");
    sel.value = localStorage.getItem("okike.model") || data.default;
    if (!sel.value) sel.value = data.default;
    photosOn = Boolean(data.photos);
    startCloud(data.cloud);
    const onlyMock = data.models.every((m) => m.id === "mock");
    if (onlyMock) setStatus("No AI key is set yet, so the offline practice model is used.");
  } catch {
    sel.innerHTML = `<option value="">Default</option>`;
  }
  sel.onchange = () => localStorage.setItem("okike.model", sel.value);
}

// ---------- talking to the AI ----------
// Several requests can share one piece of work (a build writes one page per request),
// so Stop and the busy screen cover all of them.
async function session(kind, label, fn) {
  running = new AbortController();
  busyKind = kind;
  pending = label;
  setStatus(label);
  render();
  try {
    return await fn();
  } finally {
    running = null;
    busyKind = null;
    pending = "";
    live = null;
  }
}

// Show the page in the preview as its sections arrive. base is the site so far; file is the page being written.
function watchPage(base, file, pageSpec) {
  return (text) => {
    const secs = partialSections(text);
    if (!secs.length || (live && live.file === file && live.count === secs.length)) return;
    const site = structuredClone(base);
    const at = site.pages.findIndex((p) => p.file === file);
    const pg = { title: pageSpec.title, file, sections: secs };
    if (at === -1) site.pages.push(pg);
    else site.pages[at] = pg;
    try {
      const assets = draft.plan ? draft.assets || {} : assetsFor(current);
      const norm = fixPhotoRefs(normalizeSite(site), photoCount(assets));
      const files = renderSite(norm);
      const name = norm.pages.find((p) => p.title === pageSpec.title)?.file || "index.html";
      live = { file, count: secs.length, doc: buildPreview(files, files[name] ? name : "index.html", { assets, follow: true }) };
      render();
    } catch {
      // A half-written section can fail to draw; the next one will try again.
    }
  };
}

const BUSY = /free limit|rate limit|busy|high demand|429|try again shortly|no model could answer/i;
function pause(ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    running?.signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Stopped", "AbortError"));
    }, { once: true });
  });
}

async function callAI(body, { label = "Thinking…", progress, kind = null } = {}) {
  const own = !running;
  if (own) {
    running = new AbortController();
    busyKind = kind;
  }
  pending = label;
  setStatus(label);
  render();
  setPending(label);
  try {
    for (let attempt = 0; ; attempt++) {
      try {
        return await askOnce(body, progress);
      } catch (e) {
        // The free models allow only so much a minute. Wait once, then try again.
        if (e.name === "AbortError" || attempt > 0 || !BUSY.test(e.message)) throw e;
        setPending("The free models are busy for a moment. Trying again in 20 seconds…");
        await pause(20000);
        setPending(label);
      }
    }
  } finally {
    if (own) {
      running = null;
      busyKind = null;
      pending = "";
    }
  }
}

async function askOnce(body, progress) {
  let reply = "";
  let remaining;
  const res = await fetch("api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, model: $("model").value || undefined }),
    signal: running.signal,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Something went wrong (${res.status}).`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let failed = null;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n\n")) !== -1) {
      const line = buf.slice(0, i);
      buf = buf.slice(i + 2);
      if (!line.startsWith("data: ")) continue;
      const ev = JSON.parse(line.slice(6));
      if (ev.type === "delta") {
        reply += ev.text;
        if (progress) setPending(progress(reply));
      } else if (ev.type === "retry") {
        setPending("That model was busy, trying another free one…");
      } else if (ev.type === "error") {
        failed = ev.message;
      } else if (ev.type === "done") {
        remaining = ev.remaining;
      }
    }
  }
  if (failed) throw new Error(failed);
  return { reply, remaining };
}
function setPending(text) {
  pending = text;
  setStatus(text);
  const t = document.querySelector("#thread .typing-text");
  if (t) t.textContent = text;
}

function jsonFrom(reply) {
  const data = extractJson(reply);
  if (!data) throw new Error("The AI's answer came back incomplete. Please try again, or pick another model.");
  return data;
}
const left = (n, what = "free runs") => (n != null ? ` ${n} ${what} left today.` : "");
const countSections = (text) => (text.match(/"type"\s*:/g) || []).length;

// Describe -> plan.
async function makePlan(prompt, extra = "") {
  const { remaining } = await planFor(prompt, extra);
  const p = draft.plan;
  const pagesText = p.pages.map((x) => x.title).join(", ");
  convo().push({ role: "assistant", kind: "plan", text: `Plan for ${p.name}: ${pagesText}.${p.summary ? ` ${p.summary}` : ""}` });
  save();
  render();
  setStatus(`Plan ready.${left(remaining, "free plans")}`);
}
async function planFor(prompt, extra = "") {
  const { reply, remaining } = await callAI({ mode: "plan", prompt: extra ? `${prompt}\n${extra}` : prompt, photos: photosNow() }, { label: "Planning your pages…" });
  draft.prompt = prompt;
  draft.plan = normalizePlan(jsonFrom(reply));
  fillPlanForm(draft.plan);
  return { remaining };
}

function fillPlanForm(plan) {
  const theme = PRESETS[plan.preset] || PRESETS.modern;
  $("plan-question").hidden = !plan.question;
  $("plan-question-text").textContent = plan.question;
  $("plan-answer").value = "";
  $("plan-name").value = plan.name;
  $("plan-preset").value = plan.preset;
  $("plan-brand").value = plan.colors.brand || theme.brand;
  $("plan-accent").value = plan.colors.accent || theme.accent;
  $("plan-tone").value = plan.tone;
  $("plan-pages").value = pagesToText(plan.pages);
  for (const k of ["phone", "whatsapp", "email", "address"]) $(`plan-${k}`).value = plan.contact[k] || "";
  $("plan-notes").value = plan.notes || "";
}

function readPlanForm() {
  const answer = $("plan-answer").value.trim();
  const contact = { ...draft.plan.contact };
  for (const k of ["phone", "whatsapp", "email", "address"]) {
    const v = $(`plan-${k}`).value.trim();
    if (v) contact[k] = v;
    else delete contact[k];
  }
  const notes = [$("plan-notes").value.trim(), answer && draft.plan.question ? `${draft.plan.question} ${answer}` : ""].filter(Boolean).join("\n");
  let name = $("plan-name").value.trim();
  if (answer && /name/i.test(draft.plan.question) && (!name || name === "My Business")) name = answer;
  return normalizePlan({
    ...draft.plan,
    name,
    preset: $("plan-preset").value,
    colors: { brand: $("plan-brand").value, accent: $("plan-accent").value },
    tone: $("plan-tone").value.trim(),
    pages: textToPages($("plan-pages").value),
    contact,
    notes,
    question: "",
  });
}

// Plan -> site, one page per request so each fits the free models' limits.
// Finished pages are kept, so if one fails, building again only writes the rest.
async function buildFromPlan() {
  if (!draft.plan) return;
  const plan = readPlanForm();
  const total = plan.pages.length;
  const key = JSON.stringify([plan.name, plan.pages, plan.contact, plan.tone]);
  if (draft.built?.key !== key) draft.built = { key, pages: {}, tagline: "", description: "" };
  const built = draft.built;
  const photos = photoCount(draft.assets);
  setPanel("chat");
  showPreviewOnPhone();
  let remaining;
  try {
    await session("build", `Writing ${total} page${total > 1 ? "s" : ""}…`, async () => {
      for (const [i, pg] of plan.pages.entries()) {
        if (built.pages[pg.file]) continue;
        const name = `page ${i + 1} of ${total}: ${pg.title}`;
        const soFar = { name: plan.name, tagline: built.tagline, description: plan.summary, preset: plan.preset, colors: plan.colors, contact: plan.contact, pages: plan.pages.filter((p) => built.pages[p.file]).map((p) => built.pages[p.file]) };
        const show = watchPage(soFar, pg.file, pg);
        const r = await callAI(
          { mode: "page", prompt: draft.prompt, plan, page: pg, spread: i, photos },
          { label: total > 1 ? `Writing ${name}…` : `Writing your ${pg.title} page…`, progress: (text) => (show(text), `Writing ${total > 1 ? name : pg.title} (${Math.min(countSections(text), pg.sections.length)} of ${pg.sections.length} sections)…`) },
        );
        const raw = jsonFrom(r.reply);
        const sections = Array.isArray(raw.sections) ? raw.sections : raw.page?.sections;
        if (!Array.isArray(sections) || !sections.length) throw new Error(`The ${pg.title} page came back incomplete.`);
        built.pages[pg.file] = { title: pg.title, file: pg.file, sections };
        if (pg.file === "index.html" || i === 0) {
          built.tagline = String(raw.tagline || built.tagline || "");
          built.description = String(raw.description || built.description || "");
        }
        remaining = r.remaining;
        save();
      }
    });
  } catch (e) {
    const done = Object.keys(built.pages).length;
    if (e.name !== "AbortError" && done) e.message = `${e.message} I've kept the ${done} page${done > 1 ? "s" : ""} already written, so saying "build" again only writes the rest.`;
    throw e;
  }
  current = { id: crypto.randomUUID(), name: plan.name, prompt: draft.prompt, plan, site: null, files: {}, assets: draft.assets, chat: draft.chat, history: [], updatedAt: 0 };
  state.sites.push(current);
  page = "index.html";
  applySite(
    { name: plan.name, tagline: built.tagline, description: built.description || plan.summary, preset: plan.preset, colors: plan.colors, contact: plan.contact, pages: plan.pages.map((p) => built.pages[p.file]) },
    { record: false },
  );
  draft = { prompt: "", plan: null, chat: [], assets: {} };
  const c = current.checks;
  say(
    `Built ${current.site.pages.length} page${current.site.pages.length > 1 ? "s" : ""}.${c.fixed.length ? ` The auto-check fixed ${c.fixed.length} thing${c.fixed.length > 1 ? "s" : ""}.` : ""}${c.notes.length ? ` ${c.notes.length} detail${c.notes.length > 1 ? "s" : ""} to fill in under Design.` : ""}`,
    "note",
  );
  say("Your site is ready. Tell me anything you'd like changed, or press Select and click a part of the page.");
  setStatus(left(remaining, "page builds").trim());
}

// Whole-site change, in small parts: first decide which pages change, then redo only those.
const fileName = (title, taken) => {
  const base = String(title || "page").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "page";
  let f = `${base}.html`;
  for (let n = 2; taken.includes(f); n++) f = `${base}-${n}.html`;
  return f;
};
const shortSite = (site) => ({ name: site.name, tagline: site.tagline, contact: site.contact, pages: site.pages.map((p) => ({ title: p.title, file: p.file, sections: [] })) });

async function changeSite(instruction) {
  const site = structuredClone(current.site);
  const photos = photoCount(assetsFor(current));
  const hex = (v) => (/^#[0-9a-f]{6}$/i.test(String(v || "")) ? v : null);
  const did = [];
  let remaining;
  await session("change", "Working out what to change…", async () => {
    const r = await callAI({ mode: "edit-plan", prompt: instruction, site, photos }, { label: "Working out what to change…" });
    remaining = r.remaining;
    const p = jsonFrom(r.reply);
    if (typeof p.name === "string" && p.name.trim() && p.name.trim() !== site.name) {
      site.name = p.name.trim().slice(0, 60);
      did.push("the name");
    }
    if (PRESET_IDS.includes(p.preset) && p.preset !== site.preset) {
      site.preset = p.preset;
      site.colors = { brand: PRESETS[p.preset].brand, accent: PRESETS[p.preset].accent };
      did.push("the look");
    }
    const brand = hex(p.colors?.brand), accent = hex(p.colors?.accent);
    if (brand || accent) {
      site.colors = { ...site.colors, ...(brand ? { brand } : {}), ...(accent ? { accent } : {}) };
      if (!did.includes("the look")) did.push("the colours");
    }
    for (const [k, v] of Object.entries(p.contact || {})) if (typeof v === "string" && v.trim()) site.contact = { ...site.contact, [k]: v.trim() };
    let changes = (Array.isArray(p.changes) ? p.changes : []).filter((c) => c && ["edit", "add", "remove"].includes(c.action)).slice(0, 6);
    if (!changes.length && !did.length) changes = [{ action: "edit", file: page, note: instruction }];
    for (const [i, ch] of changes.entries()) {
      if (ch.action === "remove") {
        const at = site.pages.findIndex((x) => x.file === ch.file && x.file !== "index.html");
        if (at > 0) did.push(`removed the ${site.pages.splice(at, 1)[0].title} page`);
        continue;
      }
      if (ch.action === "add") {
        const title = String(ch.title || "New page").slice(0, 40);
        const file = fileName(String(ch.file || title).replace(/\.html$/, ""), site.pages.map((x) => x.file));
        let sections = (Array.isArray(ch.sections) ? ch.sections : []).map(String).filter((t) => SECTION_TYPES.includes(t));
        if (!sections.length) sections = ["text", "cta"];
        const spec = { title, file, sections };
        const plan = { name: site.name, type: site.tagline, summary: site.description, contact: site.contact, pages: [...site.pages, spec].map((x) => ({ title: x.title, file: x.file })) };
        const w = await callAI(
          { mode: "page", prompt: `${instruction}${ch.note ? `\n${ch.note}` : ""}`, plan, page: { ...spec, note: String(ch.note || "").slice(0, 500) }, spread: i, photos },
          { label: `Writing the new ${title} page…`, progress: ((show) => (text) => (show(text), `Writing the ${title} page (${Math.min(countSections(text), sections.length)} of ${sections.length} sections)…`))(watchPage(site, file, spec)) },
        );
        const raw = jsonFrom(w.reply);
        const secs = Array.isArray(raw.sections) ? raw.sections : raw.page?.sections;
        if (!Array.isArray(secs) || !secs.length) throw new Error(`The new ${title} page came back incomplete. Please try again.`);
        site.pages.push({ title, file, sections: secs });
        did.push(`added a ${title} page`);
        continue;
      }
      const target = site.pages.find((x) => x.file === ch.file) || site.pages.find((x) => x.file === page) || site.pages[0];
      const e = await callAI(
        { mode: "edit-page", prompt: String(ch.note || instruction).slice(0, 2000), site: shortSite(site), page: target, spread: i, photos },
        { label: `Updating the ${target.title} page…`, progress: ((show) => (text) => (show(text), `Updating the ${target.title} page (${countSections(text)} sections written)…`))(watchPage(site, target.file, target)) },
      );
      const raw = jsonFrom(e.reply);
      const secs = Array.isArray(raw.sections) ? raw.sections : raw.page?.sections;
      if (!Array.isArray(secs) || !secs.length) throw new Error(`The ${target.title} page came back incomplete. Please try again.`);
      target.sections = secs;
      if (typeof raw.title === "string" && raw.title.trim()) target.title = raw.title.trim().slice(0, 40);
      did.push(`updated the ${target.title} page`);
      remaining = e.remaining;
    }
  });
  applySite(site);
  const acts = did.map((d) => (d.startsWith("the ") ? `changed ${d}` : d));
  const list = acts.length > 1 ? `${acts.slice(0, -1).join(", ")} and ${acts.at(-1)}` : acts[0] || "made the change";
  say(`Done: I ${list}. Press Undo if you liked it better before.`, "note");
  setStatus(left(remaining, "page builds").trim());
}

// Look-only changes ("make it darker", "more space", "another layout") happen at once, without the AI.
function restyleSection(file, index, patch) {
  const site = structuredClone(current.site);
  const sections = site.pages.find((p) => p.file === file).sections;
  const before = sections[index];
  sections[index] = { ...before, ...patch };
  const label = sectionLabel(before.type).toLowerCase();
  applySite(site, { label: `Restyled the ${label} section.` });
  const what = describeChange(before, sections[index]);
  say(what ? `Done. I ${what.replace(/^gave it/, `gave the ${label} section`)}. Press Undo to go back.` : `The ${label} section already looks like that.`);
}

// One section.
async function changeSection(instruction) {
  const pg = currentPage();
  if (!pg || selected == null) return;
  const index = selected;
  const file = page;
  const before = pg.sections[index];
  const label = sectionLabel(before.type).toLowerCase();
  const patch = styleIntent(instruction, before);
  if (patch) return restyleSection(file, index, patch);
  const { reply, remaining } = await callAI({ mode: "section", prompt: instruction, site: current.site, section: before, photos: photoCount(assetsFor(current)) }, { label: `Redoing the ${label} section…`, kind: "change" });
  const raw = jsonFrom(reply);
  let section = normalizeSection(raw.section || raw);
  if (!section.layout && before.layout && before.type === section.type) section.layout = before.layout;
  // A request about the look keeps every word as it was; only the look settings change.
  if (!asksForWords(instruction)) {
    const look = {};
    for (const k of STYLE_KEYS) if (section[k] && (k !== "layout" || (LAYOUTS[before.type] || []).includes(section[k]))) look[k] = section[k];
    section = { ...before, ...look };
  }
  const site = structuredClone(current.site);
  site.pages.find((p) => p.file === file).sections[index] = section;
  applySite(site);
  const what = describeChange(before, section);
  const note = String(raw.say || "").trim().slice(0, 300);
  say(what ? `${note || `I ${what.replace(/^gave it/, `gave the ${label} section`)}.`} Press Undo to go back.` : `I couldn't see what to change in the ${label} section. Try something like "make it dark", "more space" or "another layout".`);
  setStatus(left(remaining).trim());
}

// Older sites: the raw HTML editing flow.
async function changeLegacy(instruction) {
  const { reply, remaining } = await callAI({ mode: "edit", prompt: instruction, files: current.files }, { label: "Updating your site…", kind: "change", progress: (text) => `Writing ${(text.match(/<<<FILE /g) || []).length} files so far…` });
  const parsed = parseReply(reply);
  if (!Object.keys(parsed.files).length && !parsed.deleted.length) throw new Error("The AI didn't return any files. Please try again, or try another model.");
  current.history = [...(current.history || []), { files: current.files }].slice(-MAX_HISTORY);
  current.files = mergeFiles(current.files, parsed);
  current.updatedAt = Date.now();
  save();
  render();
  const issues = checkFiles(current.files);
  say(`${parsed.summary || "Done."}${issues.length ? ` ${issues.slice(0, 2).join(" ")}` : ""}`);
  setStatus(left(remaining).trim());
}

// A colour or look change from the chat, done at once.
function applyStyle(style) {
  const preset = PRESET_IDS.includes(style?.preset) ? style.preset : null;
  const hex = (v) => (/^#[0-9a-f]{6}$/i.test(String(v || "")) ? v : null);
  const brand = hex(style?.brand), accent = hex(style?.accent);
  if (!preset && !brand && !accent) return false;
  if (current && isKit()) {
    updateSite((s) => {
      if (preset) {
        s.preset = preset;
        s.colors = { brand: PRESETS[preset].brand, accent: PRESETS[preset].accent };
      }
      s.colors = { ...s.colors, ...(brand ? { brand } : {}), ...(accent ? { accent } : {}) };
    });
  } else if (draft.plan) {
    if (preset) {
      $("plan-preset").value = preset;
      $("plan-brand").value = PRESETS[preset].brand;
      $("plan-accent").value = PRESETS[preset].accent;
    }
    if (brand) $("plan-brand").value = brand;
    if (accent) $("plan-accent").value = accent;
    draft.plan = { ...draft.plan, preset: $("plan-preset").value, colors: { brand: $("plan-brand").value, accent: $("plan-accent").value } };
    save();
    render();
  } else return false;
  return true;
}

// Run one piece of work, turning any failure into a calm line in the chat.
async function run(fn) {
  try {
    await fn();
  } catch (e) {
    running = null;
    busyKind = null;
    pending = "";
    if (e.name === "AbortError") say("Stopped.", "note");
    else say(e.message, "error");
    setStatus("");
  }
  render();
}

// The heart of it: one message from the owner.
async function send(text) {
  text = String(text || "").trim();
  if (!text || running) return;
  const list = convo();
  const history = talkSoFar(list);
  list.push({ role: "user", text });
  $("composer").value = "";
  grow();
  save();
  render();
  const st = step();

  await run(async () => {
    if (st === "legacy") return changeLegacy(text);
    if (st === "site" && editMode && selected != null) return changeSection(text);
    // "Make the reviews section dark" from the chat: restyle that section at once.
    if (st === "site") {
      const pg = currentPage();
      const at = pg ? sectionNamed(text, pg.sections) : -1;
      const patch = at >= 0 ? styleIntent(text, pg.sections[at]) : null;
      if (patch) return restyleSection(page, at, patch);
    }

    const { reply } = await callAI({ mode: "chat", prompt: text, history, stage: st, plan: st === "plan" ? readPlanForm() : undefined, site: isKit() ? current.site : undefined, photos: photosNow() });
    // If the model answered in plain words instead of JSON, treat it as a chat reply.
    const data = extractJson(reply) || { reply: reply.replace(/```\w*/g, "").trim().slice(0, 1200), action: "none" };
    const action = String(data.action || "none");
    const words = String(data.reply || "").trim();
    const brief = String(data.brief || "").trim();
    const instruction = String(data.instruction || "").trim() || text;
    if (words) say(words);

    if (st === "describe") {
      if (action === "plan" || action === "build" || action === "edit") return makePlan(brief || text);
      if (!words) say("Tell me a little more about what the site is for.");
      return;
    }
    if (st === "plan") {
      if (action === "build") return buildFromPlan();
      if (action === "style" && applyStyle(data.style)) return;
      if (action === "plan" || action === "edit") {
        // Keep what's in the plan now (including edits made under Design), then add the change.
        const now = readPlanForm();
        const keep = `Current plan: ${now.name}, ${PRESETS[now.preset]?.label || now.preset} look.\nPages:\n${pagesToText(now.pages)}`;
        const ask = brief && brief.includes(draft.prompt.slice(0, 40)) ? brief : `${draft.prompt}\nChanges: ${brief || text}`;
        return makePlan(ask, keep);
      }
      return;
    }
    // site
    if (action === "style" && applyStyle(data.style)) {
      setStatus("Changed the look.");
      return say("Changed the look. Press Undo to go back.", "note");
    }
    if (action === "edit" || action === "build" || action === "style" || action === "plan") return changeSite(instruction);
    if (!words) say("Tell me what you'd like to change.");
  });
}

// ---------- section actions (instant, no AI) ----------
function editSections(fn, label) {
  const site = structuredClone(current.site);
  const pg = site.pages.find((p) => p.file === page);
  fn(pg.sections);
  applySite(site, { label });
}
$("section-layout").onchange = () => {
  const i = selected;
  const layout = $("section-layout").value;
  editSections((s) => { s[i] = { ...s[i], layout }; }, `Layout changed to ${layout}.`);
  selected = i;
  render();
};
$("section-up").onclick = () => {
  const i = selected;
  editSections((s) => s.splice(i - 1, 0, ...s.splice(i, 1)), "Moved up.");
  selected = i - 1;
  render();
};
$("section-down").onclick = () => {
  const i = selected;
  editSections((s) => s.splice(i + 1, 0, ...s.splice(i, 1)), "Moved down.");
  selected = i + 1;
  render();
};
$("section-remove").onclick = () => {
  const i = selected;
  editSections((s) => s.splice(i, 1), "Section removed. Press Undo to bring it back.");
  selected = null;
  render();
};
$("section-add").onclick = () => {
  const type = $("section-add-type").value;
  const i = selected;
  const file = page;
  editSections((s) => s.splice(i + 1, 0, { type, heading: sectionLabel(type), text: "" }), "");
  selected = i + 1;
  render();
  // Ask the AI to write the new section's content.
  run(async () => {
    try {
      const pg = current.site.pages.find((p) => p.file === file);
      const { reply } = await callAI(
        {
          mode: "section",
          prompt: `Write this new ${type} section for the site, fitting what the other sections say. Use the real details the site already has.`,
          site: current.site,
          section: pg.sections[i + 1],
          photos: photoCount(assetsFor(current)),
        },
        { label: `Writing the new ${sectionLabel(type).toLowerCase()} section…`, kind: "change" },
      );
      const got = jsonFrom(reply);
      const section = normalizeSection({ ...(got.section || got), type });
      const site = structuredClone(current.site);
      site.pages.find((p) => p.file === file).sections[i + 1] = section;
      applySite(site, { record: false });
      say(`Added a ${sectionLabel(type).toLowerCase()} section.`, "note");
    } catch (e) {
      e.message = `${e.message} The new section is there with a placeholder heading.`;
      throw e;
    }
  });
};
$("section-close").onclick = () => {
  selected = null;
  render();
};

// ---------- style and details (instant, no AI) ----------
function updateSite(fn) {
  const site = structuredClone(current.site);
  fn(site);
  applySite(site);
}
$("st-name").onchange = () => updateSite((s) => (s.name = $("st-name").value.trim() || s.name));
$("st-preset").onchange = () => updateSite((s) => {
  s.preset = $("st-preset").value;
  s.colors = { brand: PRESETS[s.preset].brand, accent: PRESETS[s.preset].accent };
});
$("shuffle-layouts").onclick = () => updateSite((s) => {
  for (const pg of s.pages) {
    const seen = {};
    pg.sections = pg.sections.map((sec) => {
      const options = LAYOUTS[sec.type] || [];
      const nth = (seen[sec.type] = (seen[sec.type] ?? -1) + 1);
      if (options.length < 2) return sec;
      const now = layoutFor(sec, s, nth);
      const others = options.filter((o) => o !== now && !(sec.type === "cta" && o === "split" && !sec.image));
      return others.length ? { ...sec, layout: others[Math.floor(Math.random() * others.length)] } : sec;
    });
  }
});
for (const k of ["brand", "accent"]) $(`st-${k}`).onchange = () => updateSite((s) => (s.colors = { ...s.colors, [k]: $(`st-${k}`).value }));
for (const k of ["phone", "whatsapp", "email", "address", "hours"]) {
  $(`st-${k}`).onchange = () => updateSite((s) => {
    const v = $(`st-${k}`).value.trim();
    s.contact = { ...s.contact };
    if (v) s.contact[k] = v;
    else delete s.contact[k];
  });
}

// Shrink an image in the browser so it stays light: photos to 1200px JPEG, the logo to 400px PNG.
async function shrink(file, max, type) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(type, 0.8);
}
async function addPhotos(files, assets) {
  let added = 0;
  for (const f of files) {
    const n = photoCount(assets);
    if (n >= MAX_PHOTOS) {
      setStatus(`You can add up to ${MAX_PHOTOS} photos.`, true);
      break;
    }
    if (!f.type.startsWith("image/")) continue;
    try {
      assets[`images/photo-${n + 1}.jpg`] = await shrink(f, 1200, "image/jpeg");
      added++;
    } catch {
      setStatus(`Couldn't read ${f.name}. Try a JPG or PNG.`, true);
    }
  }
  return added;
}
function renumberPhotos(assets) {
  const list = photoKeys(assets).map((k) => assets[k]);
  for (const k of photoKeys(assets)) delete assets[k];
  list.forEach((v, i) => (assets[`images/photo-${i + 1}.jpg`] = v));
}
$("first-photos").onchange = async (e) => {
  const files = e.target.files;
  if (current && isKit()) {
    const added = await addPhotos(files, assetsFor(current));
    e.target.value = "";
    if (added) {
      applySite(current.site, { record: false });
      say(`Added ${added} photo${added > 1 ? "s" : ""}. Tell me where to put ${added > 1 ? "them" : "it"}, or open Design and press "Put my photos into the site".`, "note");
    }
    return;
  }
  await addPhotos(files, draft.assets);
  e.target.value = "";
  render();
};
$("photo-files").onchange = async (e) => {
  const assets = assetsFor(current);
  const added = await addPhotos(e.target.files, assets);
  e.target.value = "";
  if (added) {
    applySite(current.site, { record: false });
    setStatus(`Added ${added} photo${added > 1 ? "s" : ""}. Press "Put my photos into the site" to use them, or ask the AI where to put them.`);
  }
};
$("use-photos").onclick = () => {
  updateSite((s) => Object.assign(s, usePhotos(s, photoCount(assetsFor(current)))));
  setStatus("Your photos are in. Press Undo if you liked it better before.");
};
$("logo-file").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    assetsFor(current)["images/logo.png"] = await shrink(f, 400, "image/png");
    applySite(current.site, { label: "Logo added." });
  } catch {
    setStatus("Couldn't read that image. Try a PNG or JPG.", true);
  }
};
function removeAsset(key) {
  const assets = assetsFor(current);
  delete assets[key];
  if (key.startsWith("images/photo-")) renumberPhotos(assets);
  applySite(current.site, { label: "Removed." });
}

// ---------- toolbar and other actions ----------
for (const id of ["plan-pages", "plan-name", "plan-brand", "plan-preset", "plan-answer"]) {
  $(id).addEventListener("input", () => {
    if (step() !== "plan") return;
    renderOutline();
    renderThread();
    $("site-title").textContent = $("plan-name").value.trim() || "New site";
  });
}
document.addEventListener("click", (e) => {
  const menu = $("sites-menu");
  if (menu.open && !menu.contains(e.target)) menu.open = false;
});
$("project-list").addEventListener("click", (e) => {
  if (e.target.closest("button.open")) $("sites-menu").open = false;
});
$("go").onclick = () => send($("composer").value);
$("stop").onclick = () => running?.abort();
$("plan-build").onclick = () => run(() => buildFromPlan());
$("composer").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    send($("composer").value);
  }
});
$("composer").addEventListener("input", grow);
$("tab-chat").onclick = () => setPanel("chat");
$("tab-design").onclick = () => setPanel("design");
$("mobile-preview").onclick = () => {
  $("app").classList.toggle("show-preview");
  render();
};
$("new").onclick = () => {
  if (running) return;
  $("sites-menu").open = false;
  current = null;
  draft = { prompt: "", plan: null, chat: [], assets: {} };
  panel = "chat";
  $("app").classList.remove("show-preview");
  $("composer").value = "";
  setStatus("");
  save();
  render();
  $("composer").focus();
};
$("undo").onclick = () => {
  if (!current?.history?.length) return;
  let prev = current.history.pop();
  if (!prev.files) prev = { files: prev }; // history saved by the older builder
  if (prev.site) {
    current.site = prev.site;
    current.checks = { fixed: [], notes: autoFixSite(prev.site).notes };
  }
  current.files = prev.files;
  current.updatedAt = Date.now();
  selected = null;
  save();
  render();
  setStatus("Undid the last change.");
};
$("edit-mode").onclick = () => {
  editMode = !editMode;
  selected = null;
  render();
  setStatus(editMode ? "Click any part of the page to change just that part." : "");
};
$("device").onclick = () => {
  const phone = $("preview-wrap").classList.toggle("phone");
  $("device").title = phone ? "Desktop view" : "Phone view";
  $("device").querySelector("span").textContent = phone ? "Desktop view" : "Phone view";
};
$("fullview").onclick = () => {
  if (!hasSite()) return;
  const html = fullSiteDocument(current.files, page, { assets: assetsFor(current), title: `${current.site?.name || "Your site"} (preview)` });
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10 * 60 * 1000);
};
$("code").onclick = () => {
  $("code-view").hidden = !$("code-view").hidden;
  render();
};
$("code-file").onchange = () => ($("code-text").textContent = current.files[$("code-file").value] || "");
$("download").onclick = () => {
  const files = { ...current.files };
  for (const [path, url] of Object.entries(assetsFor(current))) files[path] = dataUrlToBytes(url);
  const blob = new Blob([makeZip(files)], { type: "application/zip" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${current.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "website"}.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
window.addEventListener("message", (e) => {
  if (e.source !== $("preview").contentWindow || !current) return;
  if (e.data?.type === "okike-nav") {
    if (editMode) return;
    const target = resolvePage(current.files, String(e.data.href || ""));
    if (target) {
      page = target;
      render();
    }
  } else if (e.data?.type === "okike-section" && editMode) {
    const i = Number(e.data.index);
    if (Number.isInteger(i) && currentPage()?.sections[i]) {
      selected = i;
      panel = "chat";
      $("app").classList.remove("show-preview");
      render();
      $("composer").focus();
    }
  }
});

// ---------- fill the fixed lists ----------
const presetOptions = PRESET_IDS.map((id) => `<option value="${id}">${PRESETS[id].label}</option>`).join("");
$("plan-preset").innerHTML = presetOptions;
$("st-preset").innerHTML = presetOptions;
$("section-add-type").innerHTML = SECTION_TYPES.map((t) => `<option value="${t}">${sectionLabel(t)}</option>`).join("");
$("section-list").textContent = SECTION_TYPES.map((t) => `${t} (${SECTIONS[t].split(".")[0].toLowerCase()})`).join(", ");

for (const [label, text, c1, c2] of EXAMPLES) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "example-card";
  card.innerHTML = `<span class="swatch" style="background:linear-gradient(135deg,${c1},${c2})"></span><b>${esc(label)}</b><small>${esc(text)}</small>`;
  card.onclick = () => {
    $("app").classList.remove("show-preview");
    fillComposer(text);
  };
  $("example-cards").appendChild(card);
}

// Ready sites: a small live picture of each, and one tap makes it yours to change.
const isPhone = () => window.matchMedia?.("(max-width: 860px)").matches;
function showPreviewOnPhone() {
  if (isPhone()) $("app").classList.add("show-preview");
}

function useTemplate(t) {
  if (running) return;
  current = { id: crypto.randomUUID(), name: t.site.name, prompt: "", plan: null, site: null, files: {}, assets: {}, chat: [], history: [], updatedAt: 0 };
  state.sites.push(current);
  state.currentId = current.id;
  draft = { prompt: "", plan: null, chat: [], assets: {} };
  page = "index.html";
  panel = "chat";
  applySite(structuredClone(t.site), { record: false });
  showPreviewOnPhone();
  say(`I've started you from the ${t.label.toLowerCase()} site. Tell me your business name, what you do and your WhatsApp number, and I'll make it yours. You can also ask for any change, like "make it green" or "add a page for prices".`);
}
for (const t of TEMPLATES) {
  const files = renderSite(normalizeSite(t.site));
  const card = document.createElement("button");
  card.type = "button";
  card.className = "template-card";
  card.dataset.template = t.id;
  const thumb = document.createElement("iframe");
  thumb.setAttribute("sandbox", "");
  thumb.setAttribute("loading", "lazy");
  thumb.setAttribute("tabindex", "-1");
  thumb.setAttribute("aria-hidden", "true");
  thumb.srcdoc = buildPreview(files, "index.html");
  const box = document.createElement("span");
  box.className = "thumb";
  box.append(thumb);
  const text = document.createElement("span");
  text.className = "tpl-text";
  text.innerHTML = `<b>${esc(t.label)}</b><small>${esc(t.blurb)}</small>`;
  card.append(box, text);
  card.onclick = () => useTemplate(t);
  $("template-cards").appendChild(card);
}

// ---------- account, saved sites, versions, publishing ----------
const ASSET_LIMIT = 1_500_000;

function smallAssets(site) {
  const a = assetsFor(site);
  return JSON.stringify(a).length < ASSET_LIMIT ? a : {};
}
function cloudData(s) {
  return { site: s.site, plan: s.plan || null, prompt: s.prompt || "", chat: (s.chat || []).slice(-MAX_CHAT), published: s.published || null, assets: smallAssets(s) };
}
function queueSync(label, site = current) {
  if (!cloud?.user() || !site?.site) return;
  if (label && site === current) syncVersion = syncVersion || label;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncNow(site), 1200);
}
async function syncNow(s) {
  if (!cloud?.user() || !s?.site) return;
  const label = s === current ? syncVersion : null;
  if (s === current) syncVersion = null;
  try {
    await cloud.saveSite({ id: s.id, name: s.name, data: cloudData(s) });
    if (label) await cloud.addVersion(s.id, label, { site: s.site });
    s.syncedAt = Date.now();
    if ($("versions-box").open && s === current) loadVersions();
  } catch (e) {
    setStatus(e.status === 401 ? e.message : `Couldn't save to your account just now: ${e.message}`, true);
    renderAccount();
  }
}

// Bring in sites saved on other devices, and save this browser's sites to the account.
async function pullSites() {
  if (!cloud?.user()) return;
  try {
    const list = await cloud.listSites();
    const ids = new Set(list.map((r) => r.id));
    for (const row of list) {
      const local = state.sites.find((s) => s.id === row.id);
      const cloudTime = Date.parse(row.updated_at) || 0;
      if (local && (local.updatedAt || 0) >= cloudTime - 5000) continue;
      const full = await cloud.getSite(row.id);
      if (!full?.data?.site) continue;
      const d = full.data;
      const site = normalizeSite(d.site);
      const s = local || { id: row.id, history: [] };
      Object.assign(s, { name: full.name, site, files: renderSite(site), plan: d.plan || null, prompt: d.prompt || "", chat: d.chat || [], published: d.published || null, assets: d.assets || {}, updatedAt: cloudTime });
      s.checks = { fixed: [], notes: autoFixSite(site).notes };
      if (!local) state.sites.push(s);
    }
    for (const s of state.sites) if (s.site && !ids.has(s.id)) await syncNow(s);
    save();
    render();
  } catch (e) {
    setStatus(`Couldn't load your saved sites: ${e.message}`, true);
  }
}

async function startCloud(cfg) {
  if (!cfg?.url || !cfg?.key) return;
  cloudCfg = cfg;
  cloud = makeCloud({ url: cfg.url, key: cfg.key });
  if (/access_token=|error_description=/.test(location.hash)) {
    try {
      const user = await cloud.fromHash(location.hash);
      if (user) setStatus(`Signed in as ${user.email}.`);
    } catch (e) {
      setStatus(`Sign-in didn't work: ${e.message}`, true);
    }
    history.replaceState(null, "", location.pathname + location.search);
  }
  renderAccount();
  if (cloud.user()) pullSites();
}

function openSheet(which) {
  $("sheet").hidden = false;
  $("account-pane").hidden = which !== "account";
  $("publish-pane").hidden = which !== "publish";
  renderAccount();
}
function closeSheet() {
  $("sheet").hidden = true;
}
const redirectHere = () => location.origin + location.pathname;

function renderAccount() {
  const on = Boolean(cloud);
  const user = cloud?.user();
  $("account").hidden = !on;
  $("account-label").textContent = user ? "Account" : "Sign in";
  $("account").setAttribute("aria-label", user ? "Account" : "Sign in");
  $("publish").hidden = !on;
  $("publish").disabled = !hasSite() || Boolean(running);
  const pub = current?.published;
  $("publish-label").textContent = pub ? (pub.at < (current.updatedAt || 0) ? "Update live" : "Live") : "Publish";
  $("sites-hint").textContent = user ? `Saved to your account (${user.email}) and this browser.` : "Sites are saved in this browser only.";
  $("signed-out").hidden = Boolean(user);
  $("signed-in").hidden = !user;
  $("signed-email").textContent = user?.email || "";
  $("google").hidden = !cloudCfg.google;
  $("versions-box").hidden = !(user && hasSite() && step() === "site");
  // publish pane
  if (!$("publish-pane").hidden && current) {
    $("publish-link-row").hidden = !pub;
    if (pub) {
      $("publish-link").href = pub.url;
      $("publish-link").textContent = pub.url.replace(/^https:\/\//, "");
    }
    const changed = pub && pub.at < (current.updatedAt || 0);
    $("publish-state").textContent = !user
      ? "Sign in first, so the link stays yours and you can update it later."
      : pub
        ? changed ? "You've made changes since you published. Update to put them live." : "Your site is live. Anyone with the link can see it."
        : "Get a free link anyone can open. You can update or unpublish it any time.";
    $("publish-go").textContent = !user ? "Sign in" : pub ? "Update live site" : "Publish";
    $("publish-go").disabled = Boolean(pub && !changed && user);
    $("publish-off").hidden = !pub || !user;
  }
}

async function publishNow() {
  if (!cloud?.user()) {
    $("account-why").textContent = "Sign in to publish. It's free, and the link stays yours so you can update it later.";
    return openSheet("account");
  }
  if (!cloudCfg.sitesUrl) return ($("publish-note").textContent = "Publishing isn't switched on yet: the sites address is missing.");
  const s = current;
  const assets = {};
  const html = Object.values(s.files).join("\n");
  for (const [path, url] of Object.entries(assetsFor(s))) if (html.includes(path)) assets[path] = url;
  if (JSON.stringify(assets).length > 3_000_000) return ($("publish-note").textContent = "Your photos are too big to publish together. Remove a few, or upload smaller ones.");
  $("publish-go").disabled = true;
  $("publish-note").textContent = "Publishing…";
  let slug = s.published?.slug || makeSlug(s.name);
  try {
    for (let attempt = 0; ; attempt++) {
      try {
        await cloud.publish({ slug, siteId: s.id, name: s.name, files: s.files, assets });
        break;
      } catch (e) {
        // Someone else has that link name: pick another, unless this site already owns its link.
        if (e.status === 401 || attempt >= 2 || s.published?.slug) throw e;
        slug = makeSlug(s.name);
      }
    }
    s.published = { slug, url: `${cloudCfg.sitesUrl}/${slug}/`, at: Date.now() };
    save();
    queueSync(null, s);
    $("publish-note").textContent = "Done. Changes can take up to a minute to show.";
  } catch (e) {
    $("publish-note").textContent = `Couldn't publish: ${e.message}`;
  }
  render();
  renderAccount();
}

async function loadVersions() {
  const list = $("versions-list");
  if (!cloud?.user() || !current) return;
  list.innerHTML = `<li><small>Loading…</small></li>`;
  try {
    const rows = await cloud.listVersions(current.id);
    list.innerHTML = "";
    if (!rows.length) list.innerHTML = `<li><small>No saved versions yet.</small></li>`;
    for (const v of rows) {
      const li = document.createElement("li");
      const when = new Date(v.created_at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
      li.innerHTML = `<span>${esc(v.label || "Version")} <small>${esc(when)}</small></span>`;
      const b = document.createElement("button");
      b.className = "link";
      b.textContent = "Restore";
      b.onclick = async () => {
        if (running) return;
        try {
          const full = await cloud.getVersion(v.id);
          if (full?.data?.site) {
            applySite(full.data.site, { label: `Restored the version from ${when}.` });
            say(`I brought back the version from ${when}. Press Undo if you want the newer one.`, "note");
          }
        } catch (e) {
          setStatus(`Couldn't restore that version: ${e.message}`, true);
        }
      };
      li.append(b);
      list.append(li);
    }
  } catch (e) {
    list.innerHTML = `<li><small>Couldn't load versions: ${esc(e.message)}</small></li>`;
  }
}

$("account").onclick = () => {
  $("account-why").textContent = "Sign in to keep your sites on every device, go back to older versions, and publish.";
  openSheet("account");
};
$("publish").onclick = () => {
  $("publish-note").textContent = "";
  openSheet("publish");
};
$("sheet-close").onclick = closeSheet;
$("sheet").addEventListener("click", (e) => {
  if (e.target === $("sheet")) closeSheet();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("sheet").hidden) closeSheet();
});
$("signin-send").onclick = async () => {
  const email = $("signin-email").value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return ($("account-note").textContent = "Please type your email address.");
  $("signin-send").disabled = true;
  $("account-note").textContent = "Sending…";
  try {
    await cloud.signInEmail(email, redirectHere());
    $("account-note").textContent = `Check ${email} for a sign-in link. Open it in this browser.`;
  } catch (e) {
    $("account-note").textContent = `Couldn't send the link: ${e.message}`;
  } finally {
    $("signin-send").disabled = false;
  }
};
$("google").onclick = () => {
  location.href = cloud.googleUrl(redirectHere());
};
$("signout").onclick = async () => {
  await cloud.signOut();
  $("account-note").textContent = "Signed out. Your sites are still in this browser.";
  renderAccount();
};
$("publish-go").onclick = publishNow;
$("publish-copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(current.published.url);
    $("publish-note").textContent = "Link copied.";
  } catch {
    $("publish-note").textContent = "Couldn't copy. Press and hold the link to copy it.";
  }
};
$("publish-off").onclick = async () => {
  const s = current;
  try {
    await cloud.unpublish(s.published.slug);
    s.published = null;
    save();
    queueSync(null, s);
    $("publish-note").textContent = "Unpublished. The link no longer works.";
  } catch (e) {
    $("publish-note").textContent = `Couldn't unpublish: ${e.message}`;
  }
  renderAccount();
};
$("versions-box").addEventListener("toggle", () => {
  if ($("versions-box").open) loadVersions();
});

if (draft.plan) fillPlanForm(draft.plan);
loadModels();
render();
