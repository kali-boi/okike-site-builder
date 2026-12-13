import { parseReply, mergeFiles } from "./shared/parse.js";
import { buildPreview, resolvePage } from "./shared/preview.js";
import { makeZip, dataUrlToBytes } from "./shared/zip.js";
import { PRESETS, PRESET_IDS, SECTIONS, SECTION_TYPES, renderSite } from "./shared/kit.js";
import { extractJson, normalizePlan, normalizeSite, normalizeSection, pagesToText, textToPages } from "./shared/site.js";
import { autoFixSite, checkFiles, fixPhotoRefs, usePhotos } from "./shared/check.js";

const $ = (id) => document.getElementById(id);
const STORE = "okike.sites.v1";
const ASSET_STORE = (id) => `okike.assets.${id}`;
const MAX_HISTORY = 15;
const MAX_PHOTOS = 8;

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
let running = null; // AbortController while the AI is writing
let editMode = false;
let selected = null; // index of the selected section on the current page
let draft = { prompt: "", plan: null, assets: {} }; // a site that's still being planned

// ---------- storage ----------
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORE));
    if (data && Array.isArray(data.sites)) return data;
  } catch {}
  return { sites: [], currentId: null };
}
function save() {
  state.currentId = current?.id || null;
  try {
    // Photos are big, so they live under their own key per site.
    const slim = state.sites.map(({ assets, ...rest }) => rest);
    localStorage.setItem(STORE, JSON.stringify({ ...state, sites: slim }));
    if (current?.assets) localStorage.setItem(ASSET_STORE(current.id), JSON.stringify(current.assets));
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

const slug = (name) => String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Step 2: a live sketch of the plan, so people can see what will be built.
function renderOutline() {
  const box = $("plan-outline");
  const list = textToPages($("plan-pages").value);
  const name = $("plan-name").value.trim() || "Your site";
  box.style.setProperty("--brand", $("plan-brand").value || "#c2552b");
  box.innerHTML = `<h3>${esc(name)}</h3><p>${list.length} page${list.length === 1 ? "" : "s"}, ${list.reduce((n, p) => n + p.sections.length, 0)} sections. Edit the plan on the left and this updates.</p>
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

function step() {
  if (current) return isKit() ? "site" : "legacy";
  return draft.plan ? "plan" : "describe";
}

function render() {
  const st = step();
  const busy = Boolean(running);
  $("create-box").hidden = st !== "describe";
  $("plan-box").hidden = st !== "plan";
  $("edit-box").hidden = st !== "site";
  $("legacy-box").hidden = st !== "legacy";
  $("go").textContent = { describe: "Plan my site", plan: "Build from this plan", site: "Apply change", legacy: "Apply change" }[st];
  $("back").hidden = st !== "plan" || busy;
  $("go").disabled = busy;
  $("stop").hidden = !busy;
  $("download").disabled = !hasSite() || busy;
  $("code").disabled = !hasSite();
  $("undo").disabled = !hasSite() || !current.history?.length || busy;
  $("edit-mode").disabled = st !== "site" || busy;
  if (st !== "site") editMode = false;
  $("edit-mode").setAttribute("aria-pressed", String(editMode));
  if (!editMode) selected = null;

  // tabs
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

  // stepper, sites menu, busy screen
  const stepNow = st === "plan" && busy ? "build" : st === "legacy" ? "site" : st;
  const order = ["describe", "plan", "build", "site"];
  for (const li of $("stepper").children) {
    const i = order.indexOf(li.dataset.step), at = order.indexOf(stepNow);
    li.className = i < at ? "done" : i === at ? "on" : "";
    if (i === at) li.setAttribute("aria-current", "step");
    else li.removeAttribute("aria-current");
  }
  $("sites-count").textContent = state.sites.length ? `Your sites (${state.sites.length})` : "Your sites";
  $("busy").hidden = !busy;
  $("busy-title").textContent = { describe: "Planning your site", build: "Building your pages", site: "Making your change" }[stepNow] || "Working";

  // preview
  $("empty").hidden = hasSite();
  $("welcome").hidden = st !== "describe";
  $("plan-outline").hidden = st !== "plan";
  if (st === "plan") renderOutline();
  $("browser").hidden = !hasSite();
  $("edit-banner").hidden = !(editMode && selected == null);
  $("preview").hidden = !hasSite();
  if (hasSite()) $("address").textContent = `${slug(current.name) || "my-site"}.okike.site/${page === "index.html" ? "" : page}`;
  if (hasSite()) {
    const doc = buildPreview(current.files, page, { assets: assetsFor(current), editMode, selected });
    if ($("preview").srcdoc !== doc) $("preview").srcdoc = doc;
  }

  renderSectionBox();
  if (st === "site") renderStyleBox();
  renderChecks();
  renderPhotosNote();

  // code view
  if (hasSite() && !$("code-view").hidden) {
    const sel = $("code-file");
    const files = Object.keys(current.files).sort();
    const keep = files.includes(sel.value) ? sel.value : page;
    sel.innerHTML = files.map((f) => `<option>${f}</option>`).join("");
    sel.value = keep;
    $("code-text").textContent = current.files[keep] || "";
  }

  // projects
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
  $("site-change").hidden = Boolean(sec);
  if (!sec) return;
  $("section-title").textContent = `${sectionLabel(sec.type)} section (${selected + 1} of ${pg.sections.length})`;
  $("section-up").disabled = selected === 0 || Boolean(running);
  $("section-down").disabled = selected === pg.sections.length - 1 || Boolean(running);
  $("section-remove").disabled = pg.sections.length <= 1 || Boolean(running);
  $("section-apply").disabled = Boolean(running);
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

function renderPhotosNote() {
  const n = photoCount(draft.assets);
  $("first-photos-note").textContent = n ? `${n} photo${n > 1 ? "s" : ""} added. The AI will use them in the site.` : "";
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
    const onlyMock = data.models.every((m) => m.id === "mock");
    if (onlyMock) setStatus("No AI key is set yet, so the offline practice model is used.");
  } catch {
    sel.innerHTML = `<option value="">Default</option>`;
  }
  sel.onchange = () => localStorage.setItem("okike.model", sel.value);
}

// ---------- talking to the AI ----------
async function callAI(body, progress) {
  running = new AbortController();
  render();
  $("log").textContent = "";
  $("log-box").hidden = false;
  let reply = "";
  let remaining;
  try {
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
          $("log").textContent = reply.slice(-4000);
          $("log").scrollTop = $("log").scrollHeight;
          if (progress) setStatus(progress(reply));
        } else if (ev.type === "model") {
          $("log").textContent = `Using ${ev.label}…\n`;
        } else if (ev.type === "retry") {
          setStatus("That model was busy, trying another free one…");
        } else if (ev.type === "error") {
          failed = ev.message;
        } else if (ev.type === "done") {
          remaining = ev.remaining;
        }
      }
    }
    if (failed) throw new Error(failed);
    return { reply, remaining };
  } finally {
    running = null;
  }
}

function jsonFrom(reply) {
  const data = extractJson(reply);
  if (!data) throw new Error("The AI's answer came back incomplete. Please try again, or pick another model.");
  return data;
}
const left = (n, what = "free runs") => (n != null ? ` ${n} ${what} left today.` : "");
const countSections = (text) => (text.match(/"type"\s*:/g) || []).length;

// Step 1 -> 2: ask for a plan.
async function makePlan() {
  const prompt = $("prompt").value.trim();
  if (!prompt) return setStatus("Describe your website first.", true);
  setStatus("Reading your description and planning the site…");
  const { reply, remaining } = await callAI({ mode: "plan", prompt, photos: photoCount(draft.assets) });
  draft.prompt = prompt;
  draft.plan = normalizePlan(jsonFrom(reply));
  fillPlanForm(draft.plan);
  render();
  setStatus(`Plan ready. Check it, change anything, then build.${left(remaining, "free plans")}`);
}

function fillPlanForm(plan) {
  const theme = PRESETS[plan.preset] || PRESETS.modern;
  $("plan-summary").textContent = [plan.summary, plan.tone && `Tone: ${plan.tone}.`].filter(Boolean).join(" ");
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

// Step 2 -> 3: build the site from the plan.
async function buildFromPlan() {
  const plan = readPlanForm();
  const n = plan.pages.reduce((a, p) => a + p.sections.length, 0);
  setStatus(`Building ${plan.pages.length} page${plan.pages.length > 1 ? "s" : ""}… this can take a minute on free models.`);
  const { reply, remaining } = await callAI(
    { mode: "build", prompt: draft.prompt, plan, photos: photoCount(draft.assets) },
    (text) => `Writing… ${Math.min(countSections(text), n)} of about ${n} sections`,
  );
  const raw = jsonFrom(reply);
  current = { id: crypto.randomUUID(), name: plan.name, prompt: draft.prompt, plan, site: null, files: {}, assets: draft.assets, history: [], updatedAt: 0 };
  state.sites.push(current);
  page = "index.html";
  // Keep what the owner set in the plan, even if the AI drifted.
  applySite({ ...raw, name: raw.name || plan.name, preset: plan.preset, colors: plan.colors, contact: { ...(raw.contact || {}), ...plan.contact } }, { record: false });
  draft = { prompt: "", plan: null, assets: {} };
  $("prompt").value = "";
  const c = current.checks;
  setStatus(`Your site is ready.${c.fixed.length ? ` The auto-check fixed ${c.fixed.length} thing${c.fixed.length > 1 ? "s" : ""}.` : ""}${c.notes.length ? " See Checks for details to fill in." : ""} Press Edit sections to change any part.${left(remaining)}`);
}

// Whole-site change.
async function changeSite() {
  const prompt = $("edit-prompt").value.trim();
  if (!prompt) return setStatus("Type the change you want first.", true);
  setStatus("Making your change…");
  const { reply, remaining } = await callAI({ mode: "edit-site", prompt, site: current.site, photos: photoCount(assetsFor(current)) });
  const raw = jsonFrom(reply);
  if (!Array.isArray(raw.pages)) throw new Error("The AI didn't send the whole site back. Please try again.");
  applySite(raw);
  $("edit-prompt").value = "";
  setStatus(`Done.${left(remaining)}`);
}

// One section.
async function changeSection() {
  const pg = currentPage();
  const prompt = $("section-prompt").value.trim();
  if (!pg || selected == null) return;
  if (!prompt) return setStatus("Type what to change in this section first.", true);
  setStatus("Redoing this section…");
  const index = selected;
  const file = page;
  const { reply, remaining } = await callAI({ mode: "section", prompt, site: current.site, section: pg.sections[index], photos: photoCount(assetsFor(current)) });
  const raw = jsonFrom(reply);
  const section = normalizeSection(raw.section || raw);
  const site = structuredClone(current.site);
  site.pages.find((p) => p.file === file).sections[index] = section;
  applySite(site);
  $("section-prompt").value = "";
  setStatus(`Section updated.${left(remaining)}`);
}

// Older sites: the raw HTML editing flow.
async function changeLegacy() {
  const prompt = $("legacy-prompt").value.trim();
  if (!prompt) return setStatus("Type the change you want first.", true);
  setStatus("Making your change…");
  const { reply, remaining } = await callAI({ mode: "edit", prompt, files: current.files }, (text) => `Writing… ${(text.match(/<<<FILE /g) || []).length} files so far`);
  const parsed = parseReply(reply);
  if (!Object.keys(parsed.files).length && !parsed.deleted.length) throw new Error("The AI didn't return any files. Please try again, or try another model.");
  current.history = [...(current.history || []), { files: current.files }].slice(-MAX_HISTORY);
  current.files = mergeFiles(current.files, parsed);
  current.updatedAt = Date.now();
  $("legacy-prompt").value = "";
  save();
  render();
  const issues = checkFiles(current.files);
  setStatus(`${parsed.summary || "Done."}${issues.length ? ` Check: ${issues.slice(0, 2).join(" ")}` : ""}${left(remaining)}`, !parsed.complete);
}

async function go() {
  const st = step();
  try {
    if (st === "describe") await makePlan();
    else if (st === "plan") await buildFromPlan();
    else if (st === "site") await (editMode && selected != null ? changeSection() : changeSite());
    else await changeLegacy();
  } catch (e) {
    running = null;
    if (e.name === "AbortError") setStatus("Stopped.");
    else setStatus(e.message, true);
  }
  render();
}

// ---------- section actions (instant, no AI) ----------
function editSections(fn, label) {
  const site = structuredClone(current.site);
  const pg = site.pages.find((p) => p.file === page);
  fn(pg.sections);
  applySite(site, { label });
}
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
$("section-add").onclick = async () => {
  const type = $("section-add-type").value;
  const i = selected;
  const file = page;
  editSections((s) => s.splice(i + 1, 0, { type, heading: sectionLabel(type), text: "" }), "");
  selected = i + 1;
  render();
  // Ask the AI to write the new section's content.
  try {
    setStatus(`Writing the new ${sectionLabel(type).toLowerCase()} section…`);
    const pg = current.site.pages.find((p) => p.file === file);
    const { reply, remaining } = await callAI({
      mode: "section",
      prompt: `Write this new ${type} section for the site, fitting what the other sections say. Use the real details the site already has.`,
      site: current.site,
      section: pg.sections[i + 1],
      photos: photoCount(assetsFor(current)),
    });
    const section = normalizeSection({ ...jsonFrom(reply), type });
    const site = structuredClone(current.site);
    site.pages.find((p) => p.file === file).sections[i + 1] = section;
    applySite(site, { record: false });
    setStatus(`Added a ${sectionLabel(type).toLowerCase()} section.${left(remaining)}`);
  } catch (e) {
    running = null;
    setStatus(e.name === "AbortError" ? "Stopped. The new section is there with a placeholder heading." : `${e.message} The new section is there with a placeholder heading.`, e.name !== "AbortError");
    render();
  }
};
$("section-close").onclick = () => {
  selected = null;
  render();
};
$("section-apply").onclick = go;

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
  await addPhotos(e.target.files, draft.assets);
  e.target.value = "";
  renderPhotosNote();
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
for (const id of ["plan-pages", "plan-name", "plan-brand"]) $(id).addEventListener("input", () => step() === "plan" && renderOutline());
document.addEventListener("click", (e) => {
  const menu = $("sites-menu");
  if (menu.open && !menu.contains(e.target)) menu.open = false;
});
$("project-list").addEventListener("click", (e) => {
  if (e.target.closest("button.open")) $("sites-menu").open = false;
});
$("go").onclick = go;
$("stop").onclick = () => running?.abort();
$("back").onclick = () => {
  draft.plan = null;
  render();
  setStatus("");
};
for (const id of ["prompt", "edit-prompt", "section-prompt", "legacy-prompt"]) {
  $(id).addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) go();
  });
}
$("new").onclick = () => {
  if (running) return;
  $("sites-menu").open = false;
  current = null;
  draft = { prompt: "", plan: null, assets: {} };
  $("prompt").value = "";
  setStatus("");
  save();
  render();
  $("prompt").focus();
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
  $("device").querySelector("span").textContent = phone ? "Desktop view" : "Phone view";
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
      render();
      $("section-prompt").focus();
    }
  }
});

// ---------- fill the fixed lists ----------
const presetOptions = PRESET_IDS.map((id) => `<option value="${id}">${PRESETS[id].label}</option>`).join("");
$("plan-preset").innerHTML = presetOptions;
$("st-preset").innerHTML = presetOptions;
$("section-add-type").innerHTML = SECTION_TYPES.map((t) => `<option value="${t}">${sectionLabel(t)}</option>`).join("");
$("section-list").textContent = SECTION_TYPES.map((t) => `${t} (${SECTIONS[t].split(".")[0].toLowerCase()})`).join(", ");

const chips = $("examples");
for (const [label, text, c1, c2] of EXAMPLES) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "example-card";
  card.innerHTML = `<span class="swatch" style="background:linear-gradient(135deg,${c1},${c2})"></span><b>${esc(label)}</b><small>${esc(text)}</small>`;
  card.onclick = () => {
    $("prompt").value = text;
    $("prompt").focus();
    setStatus("Example added. Change anything you like, then press Plan my site.");
  };
  $("example-cards").appendChild(card);

  const b = document.createElement("button");
  b.className = "chip";
  b.type = "button";
  b.textContent = label;
  b.onclick = () => ($("prompt").value = text);
  chips.appendChild(b);
}

loadModels();
render();
