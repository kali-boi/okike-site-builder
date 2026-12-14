// Cleans up whatever JSON the AI returns into a safe, predictable shape.
// Anything unknown is dropped, text is length-limited, and the renderer escapes it all.
import { PRESET_IDS, SECTION_TYPES, ICON_NAMES, LAYOUTS, SECTION_STYLE, hexToRgb } from "./kit.js";

export const MAX_PAGES = 8;
export const MAX_SECTIONS = 14;
const MAX_ITEMS = 24;

// Find the JSON object in a model reply (models sometimes add fences or a sentence).
export function extractJson(text) {
  const t = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(t.slice(start, end + 1));
  } catch {
    return null;
  }
}

const str = (v, max = 600) => (typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "");
const arr = (v, max = MAX_ITEMS) => (Array.isArray(v) ? v.slice(0, max) : []);
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const color = (v) => (hexToRgb(v) ? String(v).toLowerCase().replace(/^([0-9a-f])/, "#$1") : "");

function pageFile(file, title, used) {
  let f = str(file, 60).toLowerCase().replace(/^\.?\//, "");
  if (!/^[a-z0-9-]+\.html$/.test(f)) {
    const base = str(title || file, 40).toLowerCase().replace(/\.html$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    f = `${base || "page"}.html`;
  }
  let candidate = f;
  for (let n = 2; used.has(candidate); n++) candidate = f.replace(/\.html$/, `-${n}.html`);
  used.add(candidate);
  return candidate;
}

function button(b) {
  const o = obj(b);
  const label = str(o.label, 40);
  return label ? { label, link: str(o.link, 300) } : undefined;
}

function contact(c) {
  const o = obj(c);
  const out = {};
  for (const k of ["phone", "whatsapp", "email", "address", "hours"]) {
    const v = str(o[k], 200);
    if (v) out[k] = v;
  }
  if (out.email && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(out.email)) delete out.email;
  return out;
}

// One section. Unknown types become a plain text block so nothing the AI says is lost.
export function normalizeSection(raw) {
  const s = obj(raw);
  let type = str(s.type, 30).toLowerCase();
  if (!SECTION_TYPES.includes(type)) type = "text";
  const out = { type };
  if (s.kicker) out.kicker = str(s.kicker, 40);
  const layout = str(s.layout, 20).toLowerCase();
  if (layout && (LAYOUTS[type] || []).includes(layout)) out.layout = layout;
  for (const key of ["tone", "spacing", "align"]) {
    const v = str(s[key], 20).toLowerCase();
    if (v && SECTION_STYLE[key].includes(v)) out[key] = v;
  }
  if (s.heading) out.heading = str(s.heading, 160);
  if (s.text) out.text = str(s.text, 3000);
  if (s.image) out.image = str(s.image, 400);
  if (s.address) out.address = str(s.address, 200);
  if (s.url) out.url = str(s.url, 300);
  if (s.form !== undefined) out.form = Boolean(s.form);
  const b1 = button(s.button);
  const b2 = button(s.button2);
  if (b1) out.button = b1;
  if (b2) out.button2 = b2;
  const items = (fields) =>
    arr(s.items)
      .map((i) => {
        const o = obj(i);
        const r = {};
        for (const [k, max] of fields) if (o[k] !== undefined && o[k] !== "") r[k] = str(o[k], max);
        return r;
      })
      .filter((r) => Object.keys(r).length);
  switch (type) {
    case "features":
      out.items = items([["title", 80], ["text", 400], ["icon", 20]]).map((i) => ({ ...i, icon: ICON_NAMES.includes(i.icon) ? i.icon : "check" }));
      break;
    case "services":
      out.items = items([["title", 80], ["text", 400], ["price", 40], ["image", 400]]);
      break;
    case "testimonials":
      out.items = items([["quote", 500], ["name", 80], ["role", 80]]);
      break;
    case "team":
      out.items = items([["name", 80], ["role", 80], ["bio", 400], ["image", 400]]);
      break;
    case "stats":
      out.items = items([["value", 20], ["label", 80]]);
      break;
    case "steps":
      out.items = items([["title", 80], ["text", 400]]);
      break;
    case "projects":
      out.items = items([["title", 80], ["text", 400], ["image", 400], ["link", 300]]);
      break;
    case "schedule":
      out.items = items([["time", 40], ["title", 120], ["text", 400]]);
      break;
    case "hours":
      out.items = items([["day", 40], ["time", 60]]);
      break;
    case "faq":
      out.items = items([["question", 200], ["answer", 800]]);
      break;
    case "logos":
      out.items = items([["name", 60]]);
      break;
    case "showcase":
      out.items = arr(s.items, 6).map((i) => {
        const o = obj(i);
        const r = { title: str(o.title, 100), text: str(o.text, 800), image: str(o.image, 400) };
        const b = button(o.button);
        if (b) r.button = b;
        return r;
      }).filter((r) => r.title || r.text);
      break;
    case "products":
      out.items = arr(s.items, 24).map((i) => {
        const o = obj(i);
        const r = { name: str(o.name, 80), description: str(o.description, 300), price: str(o.price, 40), image: str(o.image, 400) };
        const b = button(o.button);
        if (b) r.button = b;
        return r;
      }).filter((r) => r.name);
      break;
    case "menu":
      out.categories = arr(s.categories, 12).map((c) => ({
        name: str(obj(c).name, 60),
        items: arr(obj(c).items, 30)
          .map((i) => ({ name: str(obj(i).name, 80), description: str(obj(i).description, 200), price: str(obj(i).price, 30) }))
          .filter((i) => i.name),
      }));
      break;
    case "pricing":
      out.plans = arr(s.plans, 6).map((p) => {
        const o = obj(p);
        return {
          name: str(o.name, 60),
          price: str(o.price, 30),
          period: str(o.period, 30),
          features: arr(o.features, 12).map((f) => str(f, 120)).filter(Boolean),
          button: button(o.button),
          featured: Boolean(o.featured),
        };
      });
      break;
    case "gallery":
      out.images = arr(s.images, 16)
        .map((g) => (typeof g === "string" ? { image: str(g, 400) } : { image: str(obj(g).image, 400), caption: str(obj(g).caption, 120) }))
        .filter((g) => g.image);
      break;
  }
  return out;
}

// A whole site. Always returns something renderable, even from junk.
export function normalizeSite(raw) {
  const s = obj(raw);
  const used = new Set();
  let pages = arr(s.pages, MAX_PAGES).map((p) => {
    const o = obj(p);
    return { title: str(o.title, 40) || "Page", file: o.file, sections: arr(o.sections, MAX_SECTIONS).map(normalizeSection) };
  });
  if (!pages.length) pages = [{ title: "Home", file: "index.html", sections: [] }];
  // The first page is always the home page.
  pages[0].file = "index.html";
  used.add("index.html");
  for (const p of pages.slice(1)) p.file = pageFile(p.file === "index.html" ? "" : p.file, p.title, used);
  const preset = PRESET_IDS.includes(str(s.preset)) ? str(s.preset) : "modern";
  const colors = obj(s.colors);
  const site = {
    name: str(s.name, 60) || "My Business",
    tagline: str(s.tagline, 160),
    description: str(s.description, 300),
    lang: /^[a-z]{2}(-[A-Za-z]{2})?$/.test(str(s.lang)) ? str(s.lang) : "en",
    preset,
    colors: { brand: color(colors.brand), accent: color(colors.accent) },
    contact: contact(s.contact),
    pages,
  };
  if (s.logo) site.logo = true;
  return site;
}

// The plan (brief) the AI writes before building.
export function normalizePlan(raw) {
  const p = obj(raw);
  const used = new Set();
  let pages = arr(p.pages, MAX_PAGES).map((pg) => {
    const o = obj(pg);
    const sections = arr(o.sections, MAX_SECTIONS)
      .map((x) => str(typeof x === "string" ? x : obj(x).type, 30).toLowerCase())
      .filter((t) => SECTION_TYPES.includes(t));
    return { title: str(o.title, 40) || "Page", file: o.file, sections };
  });
  if (!pages.length) pages = [{ title: "Home", file: "index.html", sections: ["hero", "about", "contact"] }];
  pages[0].file = "index.html";
  used.add("index.html");
  for (const pg of pages.slice(1)) pg.file = pageFile(pg.file === "index.html" ? "" : pg.file, pg.title, used);
  const colors = obj(p.colors);
  return {
    name: str(p.name, 60) || "My Business",
    type: str(p.type, 80),
    summary: str(p.summary, 600),
    audience: str(p.audience, 200),
    tone: str(p.tone, 120),
    preset: PRESET_IDS.includes(str(p.preset)) ? str(p.preset) : "modern",
    colors: { brand: color(colors.brand), accent: color(colors.accent) },
    contact: contact(p.contact),
    pages,
    question: str(p.question, 200),
    notes: str(p.notes, 1500),
  };
}

// Plan pages <-> the editable text in the app ("Home: hero, features, contact").
export function pagesToText(pages) {
  return pages.map((p) => `${p.title}: ${p.sections.join(", ")}`).join("\n");
}
export function textToPages(text) {
  const pages = String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_PAGES)
    .map((line) => {
      const [title, rest = ""] = line.includes(":") ? [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1)] : [line, ""];
      return {
        title: title.trim().slice(0, 40) || "Page",
        sections: rest
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter((s) => SECTION_TYPES.includes(s)),
      };
    });
  return normalizePlan({ pages }).pages;
}

// Small, model-friendly copy of the site for edit requests (drops nothing the AI needs).
export function compactSite(site) {
  return JSON.stringify(site);
}


// While a page is still being written, pull out the sections that are already complete.
// text is the AI's reply so far, like {"sections": [{...}, {...}, {"type": "fa
export function partialSections(text) {
  const t = String(text || "");
  const key = t.search(/"sections"\s*:\s*\[/);
  if (key === -1) return [];
  let i = t.indexOf("[", key) + 1;
  const out = [];
  let depth = 0, start = -1, inStr = false, esc = false;
  for (; i < t.length; i++) {
    const c = t[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (c === "}") {
      depth--;
      if (depth === 0 && start !== -1) {
        try {
          out.push(JSON.parse(t.slice(start, i + 1)));
        } catch {
          // skip a broken one
        }
        start = -1;
      }
    } else if (c === "]" && depth === 0) break;
  }
  return out;
}
