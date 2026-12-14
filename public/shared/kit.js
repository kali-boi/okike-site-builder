// The design kit: style presets + section templates.
// The AI never writes raw HTML in the new flow. It fills in a small JSON "site" made of
// sections, and this file turns that JSON into polished, consistent pages.
// Used by the browser (rendering) and the server (to describe the sections to the AI).

// ---------- style presets ----------
export const PRESETS = {
  modern: {
    label: "Modern",
    fonts: { head: "'Plus Jakarta Sans', system-ui, sans-serif", body: "'Inter', system-ui, sans-serif", url: "family=Plus+Jakarta+Sans:wght@600;800&family=Inter:wght@400;500;600" },
    bg: "#ffffff", surface: "#f5f6f8", ink: "#111318", muted: "#5d6470", radius: "16px", heroStyle: "mesh",
    brand: "#2456d6", accent: "#13b38b", headWeight: 800, pill: true,
  },
  classic: {
    label: "Classic",
    fonts: { head: "'Playfair Display', Georgia, serif", body: "'Lora', Georgia, serif", url: "family=Playfair+Display:wght@600;800&family=Lora:wght@400;600" },
    bg: "#fbf9f4", surface: "#f1ece1", ink: "#1f1b16", muted: "#6a6156", radius: "4px", heroStyle: "image",
    brand: "#7a2e2e", accent: "#b08d57", headWeight: 700,
  },
  bold: {
    label: "Bold",
    fonts: { head: "'Poppins', system-ui, sans-serif", body: "'Poppins', system-ui, sans-serif", url: "family=Poppins:wght@400;600;800" },
    bg: "#ffffff", surface: "#f2f2f2", ink: "#0d0d0d", muted: "#555555", radius: "0px", heroStyle: "dark",
    brand: "#e63946", accent: "#ffb703", headWeight: 800,
  },
  warm: {
    label: "Warm",
    fonts: { head: "'Nunito', system-ui, sans-serif", body: "'Nunito', system-ui, sans-serif", url: "family=Nunito:wght@400;700;900" },
    bg: "#fffaf3", surface: "#fbeedd", ink: "#2b211a", muted: "#7a6a5c", radius: "20px", heroStyle: "image",
    brand: "#d9711c", accent: "#2f8f5b", headWeight: 900,
  },
  minimal: {
    label: "Minimal",
    fonts: { head: "'Inter Tight', system-ui, sans-serif", body: "'Inter', system-ui, sans-serif", url: "family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500;600" },
    bg: "#ffffff", surface: "#fafafa", ink: "#111111", muted: "#666666", radius: "6px", heroStyle: "plain",
    brand: "#111111", accent: "#888888", headWeight: 700,
  },
  elegant: {
    label: "Elegant",
    fonts: { head: "'Cormorant Garamond', Georgia, serif", body: "'Montserrat', system-ui, sans-serif", url: "family=Cormorant+Garamond:wght@600;700&family=Montserrat:wght@400;600" },
    bg: "#0f0e0c", surface: "#1a1815", ink: "#f3ede2", muted: "#b5ab9a", radius: "2px", heroStyle: "dark",
    brand: "#c9a24a", accent: "#e8d9b0", headWeight: 700,
  },
};
Object.assign(PRESETS, {
  vibrant: {
    label: "Vibrant",
    fonts: { head: "'Sora', system-ui, sans-serif", body: "'DM Sans', system-ui, sans-serif", url: "family=Sora:wght@600;800&family=DM+Sans:wght@400;500;700" },
    bg: "#ffffff", surface: "#f7f4ff", ink: "#140f24", muted: "#5f5a72", radius: "22px", heroStyle: "mesh",
    brand: "#7c3aed", accent: "#f43f5e", headWeight: 800, pill: true,
  },
  fresh: {
    label: "Fresh",
    fonts: { head: "'DM Serif Display', Georgia, serif", body: "'DM Sans', system-ui, sans-serif", url: "family=DM+Serif+Display&family=DM+Sans:wght@400;500;700" },
    bg: "#fbfaf6", surface: "#eef3ec", ink: "#1c2420", muted: "#5c6a62", radius: "18px", heroStyle: "split-soft",
    brand: "#2f6f4f", accent: "#e9a23b", headWeight: 400, pill: true,
  },
  night: {
    label: "Night",
    fonts: { head: "'Space Grotesk', system-ui, sans-serif", body: "'Inter', system-ui, sans-serif", url: "family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600" },
    bg: "#0b0d12", surface: "#141821", ink: "#eef1f6", muted: "#9aa3b2", radius: "14px", heroStyle: "mesh",
    brand: "#22d3ee", accent: "#a78bfa", headWeight: 700, pill: true,
  },
});
export const PRESET_IDS = Object.keys(PRESETS);

// ---------- sections ----------
// The catalogue is what the AI sees. Keep fields simple: short strings and small lists.
export const SECTIONS = {
  hero: "Big opening banner. Fields: heading, text, button {label, link}, button2 {label, link} (optional), image",
  "hero-split": "Opening banner with text on one side and a photo on the other. Fields: heading, text, button {label, link}, image",
  about: "Story or introduction. Fields: heading, text (paragraphs separated by a blank line), image (optional)",
  features: "3-6 reasons to choose them. Fields: heading, text, items [{title, text, icon}]",
  services: "What they offer. Fields: heading, text, items [{title, text, price (optional), image (optional)}]",
  menu: "Food or drink menu. Fields: heading, text, categories [{name, items [{name, description, price}]}]",
  pricing: "Packages or plans. Fields: heading, text, plans [{name, price, period, features [strings], button {label, link}, featured (true/false)}]",
  gallery: "Photo grid. Fields: heading, images [{image, caption}]",
  testimonials: "What customers say. Only use quotes the user gave, otherwise write clearly marked placeholders like \"[Customer review]\". Fields: heading, items [{quote, name, role}]",
  team: "People. Fields: heading, items [{name, role, bio, image}]",
  stats: "Key numbers. Only real numbers the user gave, else placeholders. Fields: items [{value, label}]",
  steps: "How it works, in order. Fields: heading, items [{title, text}]",
  projects: "Portfolio work. Fields: heading, items [{title, text, image, link (optional)}]",
  schedule: "Event programme or timetable. Fields: heading, items [{time, title, text}]",
  hours: "Opening hours. Fields: heading, items [{day, time}]",
  faq: "Questions and answers. Fields: heading, items [{question, answer}]",
  cta: "Short call to action band. Fields: heading, text, button {label, link}, image (optional)",
  contact: "Contact details from the site's contact info, plus an optional message form. Fields: heading, text, form (true/false)",
  location: "Where to find them. Fields: heading, text, address",
  logos: "Partners, clients or sponsors shown as names. Fields: heading, items [{name}]",
  showcase: "Alternating photo and text rows that highlight 2-4 key offers in depth. Fields: heading, items [{title, text, image, button {label, link} (optional)}]",
  products: "Things people can buy or order, as cards with photo and price. Fields: heading, text, items [{name, description, price, image, button {label, link}}] (button link usually \"whatsapp\")",
  highlight: "One big bold statement, promise or mission line, with a short line under it. Fields: heading, text",
  video: "A YouTube video the owner gave a link to (never invent one). Fields: heading, text, url",
  text: "Plain text block for anything else. Fields: heading, text",
};
export const SECTION_TYPES = Object.keys(SECTIONS);

export const ICONS = {
  star: "M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4L1.5 9.6 9 8.9z",
  heart: "M12 21s-7.5-4.6-10-9.3C.5 8.3 2.5 4 6.5 4c2.2 0 3.6 1.2 4.5 2.6C12 5.2 13.4 4 15.6 4 19.5 4 21.5 8.3 20 11.7 17.5 16.4 12 21 12 21z",
  check: "M9 16.2l-4.2-4.2L3.4 13.4 9 19 21 7l-1.4-1.4z",
  phone: "M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z",
  clock: "M12 2a10 10 0 100 20 10 10 0 000-20zm1 10.4l3.5 2.1-.8 1.3L11 13V7h2z",
  map: "M12 2a7 7 0 00-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z",
  leaf: "M17 8C8 10 5.9 16.2 3.8 21.3l1.9.7 1-2.3c.5.2 1 .3 1.3.3C19 20 22 3 22 3c-1 2-8 2.3-13 3.3S2 11.5 2 13.5c0 2 1.8 3.7 1.8 3.7C7 8 17 8 17 8z",
  bolt: "M11 21h-1l1-7H7.5c-.9 0-.3-.7-.3-.7C8.4 11.1 10.3 7.8 13 3h1l-1 7h3.5c.5 0 .7.2.4.7C12.9 17.4 11 21 11 21z",
  shield: "M12 2L4 5v6c0 5.5 3.4 10.7 8 12 4.6-1.3 8-6.5 8-12V5z",
  users: "M16 11a3 3 0 100-6 3 3 0 000 6zm-8 0a3 3 0 100-6 3 3 0 000 6zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0c-.3 0-.6 0-1 .1 1.2.8 2 1.9 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z",
  camera: "M9 3L7.2 5H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V7a2 2 0 00-2-2h-3.2L15 3zm3 15a5 5 0 110-10 5 5 0 010 10z",
  code: "M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6z",
  cup: "M18.5 3H6v10a4 4 0 004 4h6a4 4 0 004-4v-3h-1.5V5H20V3zm0 5h-1V5h1zM4 19h16v2H4z",
  scissors: "M9.6 8.6A3.5 3.5 0 106 10c.5 0 1-.1 1.4-.3L10 12l-2.6 2.3A3.5 3.5 0 109.6 15.4L12 13l7 7h3v-1L9.6 8.6zM6 8a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm0 11a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm6-7.5a.5.5 0 110-1 .5.5 0 010 1zM19 3l-6 6 2 2 7-7V3z",
  calendar: "M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2zm0 16H5V9h14z",
  book: "M18 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2zM6 4h5v8l-2.5-1.5L6 12z",
  gift: "M20 7h-2.2A3 3 0 0012 3.4 3 3 0 006.2 7H4a1 1 0 00-1 1v3h18V8a1 1 0 00-1-1zM4 13v7a1 1 0 001 1h6v-8zm9 8h6a1 1 0 001-1v-7h-7z",
  music: "M12 3v10.6A4 4 0 1014 17V7h4V3z",
  mail: "M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm0 4.2V18h16V8.2l-8 5-8-5zM5.2 6L12 10.3 18.8 6z",
  chat: "M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.8-1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z",
};
export const ICON_NAMES = Object.keys(ICONS);

// ---------- helpers ----------
export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function paragraphs(text) {
  return String(text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
}

function digits(s) {
  return String(s || "").replace(/[^\d]/g, "");
}

export function whatsappLink(site) {
  const n = digits(site.contact?.whatsapp);
  return n.length >= 7 ? `https://wa.me/${n}` : null;
}

// Every link the AI writes passes through here. Only safe kinds come out.
export function safeLink(link, site) {
  const l = String(link || "").trim();
  if (!l) return "#";
  if (/^whatsapp$/i.test(l)) return whatsappLink(site) || pageFor(site, "contact") || "#";
  if (/^(call|phone)$/i.test(l)) return site.contact?.phone ? `tel:${digits(site.contact.phone)}` : "#";
  if (/^email$/i.test(l)) return site.contact?.email ? `mailto:${site.contact.email}` : "#";
  if (/^https:\/\/[^\s"'<>]+$/i.test(l)) return l;
  if (/^(mailto:[^\s"'<>]+|tel:[+\d\s-]+)$/i.test(l)) return l.replace(/\s/g, "");
  if (/^#[\w-]*$/.test(l)) return l;
  const file = l.toLowerCase().replace(/^\.?\//, "").split("#")[0];
  if (/^[a-z0-9-]+\.html$/.test(file)) return l.toLowerCase().replace(/^\.?\//, "");
  return "#";
}

function pageFor(site, word) {
  const p = (site.pages || []).find((pg) => pg.file.includes(word) || (pg.sections || []).some((s) => s.type === word));
  return p ? (p.file === "index.html" && word === "contact" ? "#contact" : p.file) : null;
}

const UNSPLASH = /^https:\/\/images\.unsplash\.com\/([\w.-]+)(?:\?ixid=([\w-]+))?(?:#by=([^|#\s"'<>]*)\|([\w-]+))?$/;

// Image value: "photo:2" (uploaded), "https://..." or a topic word (free stock photo).
export function imageSrc(value, w = 1200, h = 800) {
  const v = String(value || "").trim();
  const m = v.match(/^photo:(\d{1,2})$/i);
  if (m) return `images/photo-${m[1]}.jpg`;
  // Pexels photos are stored without size, and sized here for each place they're used.
  if (/^https:\/\/images\.pexels\.com\/photos\/\d+\/[\w.-]+\.(jpe?g|png)$/i.test(v)) return `${v}?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;
  // Unsplash photos keep their ixid and are sized by Unsplash; the "#by=" part is only for the credit line.
  const u = v.match(UNSPLASH);
  if (u) return `https://images.unsplash.com/${u[1]}?${u[2] ? `ixid=${u[2]}&` : ""}w=${w}&h=${h}&fit=crop&auto=format&q=75`;
  if (/^https:\/\/[^\s"'<>]+$/i.test(v)) return v;
  const seed = v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "business";
  return `https://picsum.photos/seed/${seed}/${w}/${h}`;
}

// A real photo: one the owner uploaded ("photo:2") or a web address. A topic word is only a wish
// for a stock photo; until a photo source fills it in, it is drawn as designed artwork, never a
// random picture that has nothing to do with the business.
export function hasPhoto(value) {
  const v = String(value || "").trim();
  return /^photo:\d{1,2}$/i.test(v) || /^https:\/\/[^\s"'<>]+$/i.test(v);
}

const ART_ICONS = [
  [/food|dish|rice|soup|jollof|meal|kitchen|restaurant|chef|plate|cook|cake|bak|snack|drink|cafe|coffee|suya|grill/i, "food"],
  [/hair|salon|braid|wig|beauty|nail|lash|makeup|spa|barber|skin/i, "beauty"],
  [/church|worship|faith|prayer|choir|bible|pastor|ministry|chapel/i, "faith"],
  [/shop|store|product|fashion|cloth|dress|shirt|fabric|adire|shoe|bag|wear|boutique|market/i, "shop"],
  [/school|student|class|teach|tutor|book|learn|exam|academy|course|lesson/i, "learn"],
  [/tech|code|app|software|computer|laptop|web|digital|startup|design|studio|developer/i, "tech"],
  [/team|people|portrait|person|staff|founder|customer|family|smil/i, "people"],
  [/event|conference|party|wedding|concert|stage|celebrat/i, "event"],
  [/house|home|building|office|property|estate|interior|room|hotel/i, "place"],
];
const ART_PATHS = {
  food: '<path d="M7 3v8a3 3 0 0 0 3 3v7M13 3v18M5 3v5M9 3v5"/><path d="M19 3c-2 0-3 3-3 6s1 4 3 4V3zm0 10v8"/>',
  beauty: '<path d="M12 3c3 3 5 6 5 9a5 5 0 0 1-10 0c0-3 2-6 5-9z"/><path d="M10 14a2 2 0 0 0 2 2"/>',
  faith: '<path d="M12 3v18M7 8h10"/><path d="M5 21h14"/>',
  shop: '<path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  learn: '<path d="M2 9l10-5 10 5-10 5L2 9z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  tech: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M9 9l-2 2 2 2M15 9l2 2-2 2"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c3 .3 5.5 2.5 5.5 5.8"/>',
  event: '<path d="M4 20l4-12 8 8-12 4z"/><path d="M14 4l1 2M19 6l-2 1M20 11h-2M12 3v2"/>',
  place: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
};
function artIcon(words) {
  const hit = ART_ICONS.find(([re]) => re.test(words));
  return hit ? hit[1] : "spark";
}
function art(value, alt, w, h, cls = "") {
  const words = `${value || ""} ${alt || ""}`;
  const n = hash(words) % 6;
  const portrait = /\bportrait\b/.test(cls);
  const inner = portrait
    ? `<b>${esc(initials(alt) || "")}</b>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true">${ART_PATHS[artIcon(words)]}</svg>`;
  return `<span class="art art-${n}${cls ? ` ${cls}` : ""}" role="img" aria-label="${esc(alt || "")}" style="aspect-ratio: ${w} / ${h}">${inner}</span>`;
}

function img(value, alt, w, h, cls = "") {
  if (!hasPhoto(value)) return art(value, alt, w, h, cls);
  return `<img${cls ? ` class="${cls}"` : ""} src="${esc(imageSrc(value, w, h))}" alt="${esc(alt || "")}" loading="lazy" width="${w}" height="${h}">`;
}

function button(b, site, cls = "btn") {
  if (!b || !b.label) return "";
  const href = safeLink(b.link, site);
  const ext = /^https:/.test(href) ? ` target="_blank" rel="noopener"` : "";
  return `<a class="${cls}" href="${esc(href)}"${ext}>${esc(b.label)}</a>`;
}

function icon(name) {
  const path = ICONS[name] || ICONS.check;
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
}

// YouTube links only, turned into the privacy-friendly embed address.
export function youtubeEmbed(url) {
  const m = String(url || "").match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

const list = (a) => (Array.isArray(a) ? a : []);

// ---------- layouts ----------
// Most sections come in several layouts, so two sites never look the same.
// A section may name its layout; otherwise one is picked from the site's name, so it stays
// the same each time the site is rebuilt.
export const LAYOUTS = {
  hero: ["center", "split", "cover", "editorial"],
  "hero-split": ["split", "framed"],
  about: ["split", "editorial", "centered"],
  features: ["cards", "bento", "list"],
  services: ["cards", "rows", "overlay"],
  menu: ["columns", "list"],
  pricing: ["cards"],
  gallery: ["grid", "masonry", "bento"],
  testimonials: ["cards", "spotlight", "wall"],
  team: ["cards", "circles"],
  stats: ["band", "inline"],
  steps: ["cards", "timeline"],
  projects: ["cards", "bento"],
  faq: ["split", "stack"],
  cta: ["panel", "split", "band"],
  contact: ["split"],
  logos: ["marquee", "row"],
  showcase: ["rows", "cards"],
  products: ["cards", "shelf"],
};

function hash(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}

const HERO_FOR_STYLE = { mesh: "center", image: "cover", dark: "center", "split-soft": "split", plain: "editorial", gradient: "center" };

export function layoutFor(section, site, nth = 0) {
  const options = LAYOUTS[section.type];
  if (!options) return "default";
  if (section.layout && options.includes(section.layout)) return section.layout;
  if (section.type === "hero") {
    const p = PRESETS[site.preset] || PRESETS.modern;
    const pick = HERO_FOR_STYLE[p.heroStyle] || "center";
    return pick === "cover" && !hasPhoto(section.image) ? "center" : pick;
  }
  const pick = options[(hash(`${site.name}|${site.preset}|${section.type}`) + nth) % options.length];
  // Layouts built around a photo need one.
  if (section.type === "cta" && pick === "split" && !hasPhoto(section.image)) return "panel";
  return pick;
}

// ---------- section renderers ----------
const arrow = `<svg class="arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10.5 5.5 15 10l-4.5 4.5"/></svg>`;

function primary(b, site, cls = "btn") {
  if (!b || !b.label) return "";
  const href = safeLink(b.link, site);
  const ext = /^https:/.test(href) ? ` target="_blank" rel="noopener"` : "";
  return `<a class="${cls}" href="${esc(href)}"${ext}><span>${esc(b.label)}</span>${arrow}</a>`;
}

function kickerTag(k) {
  return k ? `<p class="kicker">${esc(k)}</p>` : "";
}

function secHead(s, { center = false, text = s.text, heading = s.heading } = {}) {
  if (!heading && !text && !s.kicker) return "";
  return `<div class="sec-head${center ? " center" : ""}">${kickerTag(s.kicker)}${heading ? `<h2>${esc(heading)}</h2>` : ""}${text ? `<p class="lead">${esc(text)}</p>` : ""}</div>`;
}

function initials(name) {
  return String(name || "?").replace(/[^\p{L}\s]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "★";
}

const quoteMark = `<svg class="qmark" viewBox="0 0 32 24" aria-hidden="true"><path d="M0 24V14C0 6 4.5 1.3 12 0l1.4 3.4C9 4.8 7 7.6 7 11h6v13zm18 0V14c0-8 4.5-12.7 12-14l1.4 3.4C27 4.8 25 7.6 25 11h6v13z"/></svg>`;

function person(t) {
  return `<footer class="who"><span class="initials">${esc(initials(t.name))}</span><span><strong>${esc(t.name)}</strong>${t.role ? `<small>${esc(t.role)}</small>` : ""}</span></footer>`;
}

const RENDER = {
  hero: (s, site, L) => {
    const actions = `<div class="actions">${primary(s.button, site)}${button(s.button2, site, "btn btn-ghost")}</div>`;
    const title = `<h1>${esc(s.heading || site.name)}</h1>`;
    const lead = s.text ? `<p class="lead">${esc(s.text)}</p>` : "";
    if (L === "cover" && hasPhoto(s.image)) {
      return `<div class="cover" style="--hero-img: url('${esc(imageSrc(s.image || site.name, 1800, 1100))}')"><div class="wrap cover-inner">${kickerTag(s.kicker)}${title}${lead}${actions}</div></div>`;
    }
    if (L === "split") {
      return `<div class="wrap hero-grid"><div class="hero-copy">${kickerTag(s.kicker)}${title}${lead}${actions}</div>
      <div class="hero-media frame tall">${img(s.image || site.name, s.heading || site.name, 900, 1100)}</div></div>`;
    }
    if (L === "editorial") {
      return `<div class="wrap">${kickerTag(s.kicker)}<h1 class="mega">${esc(s.heading || site.name)}</h1>
      <div class="ed-row">${lead || "<span></span>"}${actions}</div>
      ${hasPhoto(s.image) ? `<div class="hero-media frame wide">${img(s.image, s.heading || site.name, 1800, 780)}</div>` : ""}</div>`;
    }
    return `<div class="wrap hero-center">${kickerTag(s.kicker)}${title}${lead}${actions}
      ${hasPhoto(s.image) ? `<div class="hero-media frame glow">${img(s.image, s.heading || site.name, 1600, 900)}</div>` : ""}</div>`;
  },
  "hero-split": (s, site, L) => `<div class="wrap hero-grid${L === "framed" ? " framed" : ""}"><div class="hero-copy">${kickerTag(s.kicker)}<h1>${esc(s.heading || site.name)}</h1>${s.text ? `<p class="lead">${esc(s.text)}</p>` : ""}<div class="actions">${primary(s.button, site)}${button(s.button2, site, "btn btn-ghost")}</div></div>
    <div class="hero-media frame tall">${img(s.image || site.name, s.heading || site.name, 900, 1100)}</div></div>`,
  about: (s, site, L) => {
    if (L === "editorial" || (!hasPhoto(s.image) && L === "split")) {
      const parts = String(s.text || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
      return `<div class="wrap">${secHead(s, { text: "" })}<p class="intro">${esc(parts[0] || "")}</p>
        ${parts.length > 1 ? `<div class="two-col">${paragraphs(parts.slice(1).join("\n\n"))}</div>` : ""}
        ${hasPhoto(s.image) ? `<div class="frame wide">${img(s.image, s.heading, 1800, 780)}</div>` : ""}</div>`;
    }
    if (L === "centered") {
      return `<div class="wrap narrow center-text">${secHead(s, { center: true, text: "" })}<div class="prose">${paragraphs(s.text)}</div>
        ${hasPhoto(s.image) ? `<div class="frame wide">${img(s.image, s.heading, 1600, 800)}</div>` : ""}</div>`;
    }
    return `<div class="wrap split">
      <div class="frame offset">${img(s.image, s.heading, 900, 1000)}</div>
      <div>${secHead(s, { text: "" })}<div class="prose">${paragraphs(s.text)}</div></div>
    </div>`;
  },
  features: (s, site, L) => {
    const items = list(s.items);
    if (L === "list") {
      return `<div class="wrap split top"><div class="sticky">${secHead(s)}</div><ul class="feature-list">
        ${items.map((i) => `<li class="row-item"><span class="chip">${icon(i.icon)}</span><div><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div></li>`).join("\n")}
      </ul></div>`;
    }
    return `<div class="wrap">${secHead(s, { center: L === "cards" })}<div class="${L === "bento" ? "bento" : "grid3"}">
      ${items.map((i, n) => `<div class="card tile${L === "bento" && n === 0 ? " hero-tile" : ""}"><span class="chip">${icon(i.icon)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`).join("\n")}
    </div></div>`;
  },
  services: (s, site, L) => {
    const items = list(s.items);
    if (L === "rows") {
      return `<div class="wrap">${secHead(s)}<ol class="rows">
        ${items.map((i, n) => `<li class="row-item"><span class="num">${String(n + 1).padStart(2, "0")}</span><div><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>${i.price ? `<b class="price">${esc(i.price)}</b>` : "<span></span>"}</li>`).join("\n")}
      </ol></div>`;
    }
    if (L === "overlay") {
      return `<div class="wrap">${secHead(s)}<div class="grid3">
        ${items.map((i) => `<div class="card overlay-card">${img(i.image || i.title || site.name, i.title, 700, 860)}<div class="overlay-text"><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p>${i.price ? `<b class="price-pill">${esc(i.price)}</b>` : ""}</div></div>`).join("\n")}
      </div></div>`;
    }
    return `<div class="wrap">${secHead(s, { center: true })}<div class="grid3">
      ${items.map((i) => `<div class="card tile media-card">${i.image ? `<div class="card-media">${img(i.image, i.title, 800, 600)}</div>` : ""}<div class="card-top"><h3>${esc(i.title)}</h3>${i.price ? `<b class="price-pill">${esc(i.price)}</b>` : ""}</div><p>${esc(i.text)}</p></div>`).join("\n")}
    </div></div>`;
  },
  menu: (s, site, L) => `<div class="wrap${L === "list" ? " narrow" : ""}">${secHead(s, { center: true })}<div class="${L === "list" ? "menu-one" : "menu-cols"}">
    ${list(s.categories).map((c) => `<div class="menu-cat card"><h3>${esc(c.name)}</h3><ul class="menu-list">
      ${list(c.items).map((i) => `<li><div class="menu-line"><strong>${esc(i.name)}</strong><i></i>${i.price ? `<b>${esc(i.price)}</b>` : ""}</div>${i.description ? `<span>${esc(i.description)}</span>` : ""}</li>`).join("\n")}
    </ul></div>`).join("\n")}
  </div></div>`,
  pricing: (s, site) => `<div class="wrap">${secHead(s, { center: true })}<div class="plans">
    ${list(s.plans).map((p) => `<div class="card plan${p.featured ? " featured" : ""}"><h3>${esc(p.name)}</h3><p class="plan-price">${esc(p.price)}${p.period ? `<small> / ${esc(p.period)}</small>` : ""}</p>
      <ul class="ticks">${list(p.features).map((f) => `<li>${icon("check")}<span>${esc(f)}</span></li>`).join("")}</ul>${p.button ? primary(p.button, site, p.featured ? "btn btn-light" : "btn btn-ghost") : ""}</div>`).join("\n")}
  </div></div>`,
  gallery: (s, site, L) => {
    const images = list(s.images);
    const size = (n) => (L === "masonry" ? (n % 3 === 1 ? [800, 1040] : [800, 600]) : L === "bento" && n === 0 ? [1200, 1200] : [800, 600]);
    return `<div class="wrap">${secHead(s, { text: "" })}<div class="gallery ${L}">
      ${images.map((g, n) => `<figure>${img(g.image, g.caption || s.heading, ...size(n))}${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}</figure>`).join("\n")}
    </div></div>`;
  },
  testimonials: (s, site, L) => {
    const items = list(s.items);
    if (L === "spotlight" && items.length && items.length !== 2) {
      const [first, ...rest] = items;
      return `<div class="wrap">${secHead(s, { center: true, text: "" })}<blockquote class="spotlight quote">${quoteMark}<p>${esc(first.quote)}</p>${person(first)}</blockquote>
        ${rest.length ? `<div class="grid3 small-quotes">${rest.map((t) => `<blockquote class="card quote">${quoteMark}<p>${esc(t.quote)}</p>${person(t)}</blockquote>`).join("\n")}</div>` : ""}</div>`;
    }
    return `<div class="wrap">${secHead(s, { center: true, text: "" })}<div class="${L === "wall" && items.length > 2 ? "wall" : items.length <= 2 ? `grid3 few-${items.length}` : "grid3"}">
      ${items.map((t) => `<blockquote class="card quote">${quoteMark}<p>${esc(t.quote)}</p>${person(t)}</blockquote>`).join("\n")}
    </div></div>`;
  },
  team: (s, site, L) => `<div class="wrap">${secHead(s, { center: true, text: "" })}<div class="${L === "circles" ? "grid4 circles" : "grid4"}">
    ${list(s.items).map((p) => `<div class="person">${img(p.image || "portrait", p.name, 600, L === "circles" ? 600 : 750, "portrait")}<h3>${esc(p.name)}</h3>${p.role ? `<p class="role">${esc(p.role)}</p>` : ""}${p.bio ? `<p class="muted">${esc(p.bio)}</p>` : ""}</div>`).join("\n")}
  </div></div>`,
  stats: (s, site, L) => `<div class="wrap">${s.heading ? secHead(s, { center: true, text: "" }) : ""}<div class="stats ${L}">
    ${list(s.items).map((i) => `<div class="stat"><b>${esc(i.value)}</b><span>${esc(i.label)}</span></div>`).join("\n")}
  </div></div>`,
  steps: (s, site, L) => `<div class="wrap${L === "timeline" ? " narrow" : ""}">${secHead(s, { center: L !== "timeline" })}<ol class="steps ${L}">
    ${list(s.items).map((i, n) => `<li class="step"><span class="num">${String(n + 1).padStart(2, "0")}</span><div><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div></li>`).join("\n")}
  </ol></div>`,
  projects: (s, site, L) => `<div class="wrap">${secHead(s, { text: "" })}<div class="${L === "bento" ? "bento" : "grid3"}">
    ${list(s.items).map((p, n) => `<div class="project${L === "bento" && n === 0 ? " hero-tile" : ""}"><div class="card-media">${img(p.image || p.title, p.title, 1000, 750)}</div><h3>${esc(p.title)}</h3><p class="muted">${esc(p.text)}</p>${p.link ? primary({ label: "View project", link: p.link }, site, "text-link") : ""}</div>`).join("\n")}
  </div></div>`,
  schedule: (s) => `<div class="wrap narrow">${secHead(s, { text: "" })}<ul class="timeline">
    ${list(s.items).map((i) => `<li><time>${esc(i.time)}</time><div><h3>${esc(i.title)}</h3>${i.text ? `<p class="muted">${esc(i.text)}</p>` : ""}</div></li>`).join("\n")}
  </ul></div>`,
  hours: (s) => `<div class="wrap narrow">${secHead({ ...s, heading: s.heading || "Opening hours" }, { center: true, text: "" })}<ul class="hours card">
    ${list(s.items).map((i) => `<li><span>${esc(i.day)}</span><b>${esc(i.time)}</b></li>`).join("\n")}
  </ul></div>`,
  faq: (s, site, L) => {
    const items = list(s.items).map((i) => `<details><summary>${esc(i.question)}<span class="plus" aria-hidden="true"></span></summary><p>${esc(i.answer)}</p></details>`).join("\n");
    const h = { ...s, heading: s.heading || "Questions" };
    return L === "split"
      ? `<div class="wrap split top"><div class="sticky">${secHead(h)}</div><div class="faq">${items}</div></div>`
      : `<div class="wrap narrow">${secHead(h, { center: true })}<div class="faq">${items}</div></div>`;
  },
  cta: (s, site, L) => {
    if (L === "split") {
      return `<div class="wrap"><div class="cta-split"><div class="cta-copy">${secHead(s)}${primary(s.button, site, "btn btn-light")}</div><div class="cta-media">${img(s.image || site.name, s.heading, 900, 700)}</div></div></div>`;
    }
    if (L === "band") {
      return `<div class="wrap cta-band">${secHead(s)}${primary(s.button, site, "btn btn-light")}</div>`;
    }
    return `<div class="wrap"><div class="cta-panel">${secHead(s, { center: true })}${primary(s.button, site, "btn btn-light")}</div></div>`;
  },
  contact: (s, site) => {
    const c = site.contact || {};
    const wa = whatsappLink(site);
    const rows = [
      c.phone && `<li>${icon("phone")}<div><small>Phone</small><a href="tel:${esc(digits(c.phone))}">${esc(c.phone)}</a></div></li>`,
      c.email && `<li>${icon("mail")}<div><small>Email</small><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></div></li>`,
      c.address && `<li>${icon("map")}<div><small>Address</small><span>${esc(c.address)}</span></div></li>`,
      c.hours && `<li>${icon("clock")}<div><small>Hours</small><span>${esc(c.hours)}</span></div></li>`,
    ].filter(Boolean);
    const form = s.form
      ? `<form class="form card" data-email="${esc(c.email || "")}"><label>Your name <input name="name" required></label><label>Your message <textarea name="message" rows="5" required></textarea></label><button class="btn" type="submit"><span>Send message</span>${arrow}</button></form>`
      : "";
    return `<div class="wrap split top">
      <div>${secHead({ ...s, heading: s.heading || "Get in touch" })}<ul class="contact-list">${rows.join("") || "<li>[Add your phone number and email]</li>"}</ul>
      ${wa ? `<a class="btn btn-wa" href="${esc(wa)}" target="_blank" rel="noopener">${icon("chat")}<span>Chat on WhatsApp</span></a>` : ""}</div>
      ${form}
    </div>`;
  },
  location: (s, site) => {
    const address = s.address || site.contact?.address || "";
    const q = encodeURIComponent(address || site.name);
    const real = address && !/^\[/.test(address);
    return `<div class="wrap split">${`<div>${secHead({ ...s, heading: s.heading || "Find us" })}${address ? `<p class="address">${icon("map")}${esc(address)}</p>` : ""}
      ${primary({ label: "Open in Google Maps", link: `https://www.google.com/maps/search/?api=1&query=${q}` }, site)}</div>`}
      ${real ? `<div class="map frame"><iframe title="Map" loading="lazy" src="https://maps.google.com/maps?q=${esc(q)}&amp;output=embed"></iframe></div>` : `<div class="map frame map-blank">${icon("map")}</div>`}</div>`;
  },
  logos: (s, site, L) => {
    const names = list(s.items).map((i) => `<li>${esc(i.name)}</li>`).join("");
    return `<div class="wrap">${s.heading ? `<p class="logos-title">${esc(s.heading)}</p>` : ""}${L === "marquee" && names
      ? `<div class="marquee"><ul class="logos">${names}</ul><ul class="logos" aria-hidden="true">${names}</ul></div>`
      : `<ul class="logos row">${names}</ul>`}</div>`;
  },
  text: (s) => `<div class="wrap narrow">${secHead(s, { text: "" })}<div class="prose">${paragraphs(s.text)}</div></div>`,
  showcase: (s, site, L) => {
    const items = list(s.items);
    if (L === "cards") {
      return `<div class="wrap">${secHead(s, { center: true })}<div class="grid2">
        ${items.map((i) => `<div class="card tile media-card">${`<div class="card-media">${img(i.image || i.title || site.name, i.title, 1000, 700)}</div>`}<h3>${esc(i.title)}</h3><div class="muted">${paragraphs(i.text)}</div>${primary(i.button, site, "text-link")}</div>`).join("\n")}
      </div></div>`;
    }
    return `<div class="wrap">${secHead(s, { center: true })}
    ${items.map((i, n) => `<div class="showcase-row${n % 2 ? " flip" : ""}">
      <div class="frame">${img(i.image || i.title || site.name, i.title, 1000, 760)}</div>
      <div><span class="num">${String(n + 1).padStart(2, "0")}</span><h3>${esc(i.title)}</h3><div class="muted">${paragraphs(i.text)}</div>${primary(i.button, site)}</div>
    </div>`).join("\n")}
  </div>`;
  },
  products: (s, site, L) => `<div class="wrap">${secHead(s)}<div class="${L === "shelf" ? "shelf" : "grid3"} products">
    ${list(s.items).map((i) => `<div class="card product"><div class="card-media">${img(i.image || i.name || site.name, i.name, 700, 700, "square")}</div><div class="card-top"><h3>${esc(i.name)}</h3>${i.price ? `<b class="price-pill">${esc(i.price)}</b>` : ""}</div>${i.description ? `<p class="muted">${esc(i.description)}</p>` : ""}${primary(i.button || { label: whatsappLink(site) ? "Order on WhatsApp" : "Enquire", link: whatsappLink(site) ? "whatsapp" : "#contact" }, site, "btn btn-small")}</div>`).join("\n")}
  </div></div>`,
  highlight: (s) => `<div class="wrap narrow highlight-inner">${kickerTag(s.kicker)}<p class="big-line">${esc(s.heading || "")}</p>${s.text ? `<p class="lead">${esc(s.text)}</p>` : ""}</div>`,
  video: (s) => {
    const src = youtubeEmbed(s.url);
    return `<div class="wrap">${secHead(s, { center: true })}${src ? `<div class="video frame"><iframe src="${esc(src)}" title="${esc(s.heading || "Video")}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : `<p class="muted center-text">[Add a YouTube link for your video]</p>`}</div>`;
  },
};

// Section ids: the first contact section on a page is "contact", the next "contact-2", and so on,
// so links like "#contact" work.
export function sectionIds(sections) {
  const seen = {};
  return sections.map((s) => {
    seen[s.type] = (seen[s.type] || 0) + 1;
    return seen[s.type] === 1 ? s.type : `${s.type}-${seen[s.type]}`;
  });
}

// Background tone of a section: most sit on the page colour, a few on a soft panel colour,
// and a few become a dark band, so the page has rhythm without stripes.
const TONE = { stats: { band: "ink" }, highlight: { default: "ink" }, testimonials: { spotlight: "soft", cards: "soft", wall: "soft" }, faq: { stack: "soft" }, pricing: { cards: "soft" }, steps: { timeline: "soft" }, logos: { row: "line", marquee: "line" }, menu: { columns: "soft", list: "soft" }, hours: { default: "soft" } };

// Settings the owner (or the AI) can give any section, to change how it looks without touching its words.
export const SECTION_STYLE = {
  tone: ["light", "soft", "dark", "brand", "gradient"],
  spacing: ["compact", "normal", "roomy"],
  align: ["left", "center"],
};
const TONE_CLASS = { light: "base", soft: "soft", dark: "ink", brand: "brand", gradient: "gradient" };

export function renderSection(section, index, site, id = section.type, nth = 0) {
  const render = RENDER[section.type] || RENDER.text;
  const layout = layoutFor(section, site, nth);
  const tone = TONE_CLASS[section.tone] || TONE[section.type]?.[layout] || "base";
  const extra = `${section.spacing && section.spacing !== "normal" ? ` sp-${esc(section.spacing)}` : ""}${section.align ? ` al-${esc(section.align)}` : ""}`;
  return `<section class="s s-${esc(section.type)} l-${esc(layout)} tone-${tone}${extra}" id="${id}" data-section="${index}">
  ${render(section, site, layout)}
</section>`;
}

// ---------- colours ----------
export function hexToRgb(hex) {
  const m = String(hex || "").match(/^#?([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex([r, g, b]) {
  return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
}
export function luminance(hex) {
  const rgb = hexToRgb(hex) || [0, 0, 0];
  const [r, g, b] = rgb.map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
// Darken (or lighten on dark backgrounds) a colour until it reads well on bg.
export function readableOn(color, bg, min = 4.5) {
  let rgb = hexToRgb(color);
  if (!rgb) return color;
  const darker = luminance(bg) > 0.4;
  for (let i = 0; i < 30 && contrast(rgbToHex(rgb), bg) < min; i++) {
    rgb = rgb.map((v) => (darker ? v * 0.88 : v + (255 - v) * 0.15));
  }
  return rgbToHex(rgb);
}
export function textOn(color) {
  return contrast("#ffffff", color) >= contrast("#111111", color) ? "#ffffff" : "#111111";
}

export function themeFor(site) {
  const p = PRESETS[site.preset] || PRESETS.modern;
  const brand = hexToRgb(site.colors?.brand) ? site.colors.brand : p.brand;
  const accent = hexToRgb(site.colors?.accent) ? site.colors.accent : p.accent;
  return {
    preset: p,
    brand,
    accent,
    brandText: readableOn(brand, p.bg, 4.5), // brand colour used for text/links on the page background
    onBrand: textOn(brand),
    onAccent: textOn(accent),
  };
}

// ---------- whole site ----------
function mixHex(a, b, t) {
  const x = hexToRgb(a) || [0, 0, 0];
  const y = hexToRgb(b) || [0, 0, 0];
  return rgbToHex(x.map((v, i) => v + (y[i] - v) * t));
}

function stylesFor(site) {
  const t = themeFor(site);
  const p = t.preset;
  const dark = luminance(p.bg) < 0.2;
  const serif = /Georgia/.test(p.fonts.head);
  // The dark band: near-black tinted with the brand on light looks, a lifted panel on dark looks.
  const inkBg = dark ? mixHex(p.surface, t.brand, 0.1) : mixHex("#0c0d10", t.brand, 0.14);
  const brandOnInk = readableOn(t.brand, inkBg, 4.5);
  const radius = parseInt(p.radius, 10) || 0;
  const big = `${Math.min(radius * 1.6, 32)}px`;
  const navRadius = p.pill ? "999px" : big;
  return `/* OKIKE design kit 2. Plain CSS, no build step. */
:root {
  --brand: ${t.brand}; --brand-text: ${t.brandText}; --on-brand: ${t.onBrand};
  --accent: ${t.accent}; --on-accent: ${t.onAccent};
  --bg: ${p.bg}; --surface: ${p.surface}; --ink: ${p.ink}; --muted: ${p.muted};
  --card: ${dark ? mixHex(p.bg, "#ffffff", 0.035) : mixHex(p.bg, p.surface, 0.55)};
  --ink-bg: ${inkBg}; --brand-on-ink: ${brandOnInk};
  --radius: ${p.radius}; --radius-lg: ${big}; --nav-radius: ${navRadius};
  --head: ${p.fonts.head}; --body: ${p.fonts.body}; --head-weight: ${p.headWeight};
  --track: ${serif ? "-.012em" : "-.035em"};
  --btn-radius: ${p.pill ? "999px" : p.radius};
  --line: ${dark ? "rgba(255,255,255,.1)" : "rgba(17,19,24,.09)"};
  --line-strong: ${dark ? "rgba(255,255,255,.18)" : "rgba(17,19,24,.16)"};
  --shadow-sm: ${dark ? "0 1px 0 rgba(255,255,255,.04) inset" : "0 1px 2px rgba(17,19,24,.05)"};
  --shadow-lg: ${dark ? "0 30px 80px -20px rgba(0,0,0,.7)" : "0 30px 80px -24px rgba(17,19,24,.28)"};
  --glass: ${dark ? "rgba(20,20,24,.62)" : "rgba(255,255,255,.72)"};
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
body { margin: 0; font-family: var(--body); color: var(--ink); background: var(--bg); line-height: 1.6; font-size: 16.5px; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
img { max-width: 100%; height: auto; display: block; }
a { color: var(--brand-text); text-underline-offset: 3px; }
h1, h2, h3 { font-family: var(--head); font-weight: var(--head-weight); margin: 0 0 .45em; text-wrap: balance; }
h1 { font-size: clamp(2.6rem, 6.6vw, 5.2rem); line-height: 1.02; letter-spacing: var(--track); }
h2 { font-size: clamp(2rem, 4.2vw, 3.3rem); line-height: 1.06; letter-spacing: var(--track); }
h3 { font-size: 1.15rem; line-height: 1.3; letter-spacing: -.01em; }
p { margin: 0 0 1em; }
::selection { background: color-mix(in srgb, var(--brand) 30%, transparent); }
.wrap { width: 100%; max-width: 1180px; margin: 0 auto; padding: 0 24px; }
.narrow { max-width: 820px; }
.lead { font-size: clamp(1.05rem, 1.6vw, 1.22rem); color: var(--muted); max-width: 640px; text-wrap: pretty; }
.muted { color: var(--muted); }
.center-text { text-align: center; }
.prose p { color: var(--muted); font-size: 1.06rem; }

/* section rhythm */
.s { padding: clamp(72px, 10vw, 128px) 0; position: relative; }
.tone-soft { background: var(--surface); --card: var(--bg); }
.tone-line { padding: 40px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.tone-brand, .tone-gradient { background: var(--brand); color: var(--on-brand); --ink: var(--on-brand); --muted: color-mix(in srgb, var(--on-brand) 78%, transparent); --line: color-mix(in srgb, var(--on-brand) 20%, transparent); --line-strong: color-mix(in srgb, var(--on-brand) 34%, transparent); --card: color-mix(in srgb, var(--on-brand) 9%, transparent); --brand-text: var(--on-brand); --brand-on-ink: var(--on-brand); }
.tone-gradient { background: radial-gradient(80% 120% at 0% 0%, color-mix(in srgb, var(--accent) 45%, transparent), transparent 60%), radial-gradient(70% 100% at 100% 100%, color-mix(in srgb, var(--brand) 60%, transparent), transparent 65%), linear-gradient(150deg, color-mix(in srgb, var(--brand) 70%, #0b0b10), color-mix(in srgb, var(--brand) 35%, #0b0b10)); color: #fff; --on-brand: #fff; --ink: #fff; --muted: rgba(255,255,255,.78); --line: rgba(255,255,255,.16); --line-strong: rgba(255,255,255,.3); --card: rgba(255,255,255,.08); --brand-text: #fff; --brand-on-ink: #fff; }
.tone-gradient .card { backdrop-filter: blur(6px); }
.tone-gradient .btn { color: color-mix(in srgb, var(--brand) 75%, #000); }
.tone-brand .btn, .tone-gradient .btn { background: var(--on-brand); color: var(--brand); box-shadow: 0 10px 26px -12px rgba(0,0,0,.35); }
.tone-brand .btn-ghost, .tone-gradient .btn-ghost { background: transparent; color: var(--on-brand); border-color: var(--line-strong); }
.tone-brand .chip, .tone-gradient .chip { background: var(--card); }
.tone-brand .icon, .tone-gradient .icon { fill: var(--on-brand); }
.tone-brand .card, .tone-gradient .card { background: var(--card); border-color: var(--line); color: var(--ink); }
.sp-compact { padding-top: clamp(40px, 6vw, 64px); padding-bottom: clamp(40px, 6vw, 64px); }
.sp-roomy { padding-top: clamp(110px, 14vw, 180px); padding-bottom: clamp(110px, 14vw, 180px); }
.al-center { text-align: center; }
.al-center .sec-head, .al-center .lead, .al-center .intro, .al-center .prose { margin-left: auto; margin-right: auto; text-align: center; }
.al-center .actions, .al-center .ed-row { justify-content: center; }
.al-left .sec-head, .al-left .center-text, .al-left .hero-center { text-align: left; margin-left: 0; }
.al-left .sec-head .lead, .al-left .hero-center .lead { margin-left: 0; }
.al-left .hero-center .actions { justify-content: flex-start; }
.tone-ink { background: var(--ink-bg); color: #f4f4f5; --ink: #f4f4f5; --muted: #a9adb7; --line: rgba(255,255,255,.12); --line-strong: rgba(255,255,255,.22); --card: rgba(255,255,255,.04); --brand-text: var(--brand-on-ink); }
.sec-head { max-width: 680px; margin-bottom: clamp(36px, 5vw, 60px); }
.sec-head.center { margin-left: auto; margin-right: auto; text-align: center; }
.sec-head.center .lead { margin-left: auto; margin-right: auto; }
.sec-head .lead { margin-bottom: 0; }
.kicker { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 18px; padding: 6px 13px 6px 11px; border: 1px solid var(--line-strong); border-radius: 999px; font-size: .8rem; font-weight: 600; letter-spacing: .01em; color: var(--ink); background: color-mix(in srgb, var(--card) 70%, transparent); }
.kicker::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--brand) 22%, transparent); }

/* header */
.site-header { position: sticky; top: 0; z-index: 40; padding: 12px 16px 0; }
.nav-bar { max-width: 1180px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 8px 8px 8px 20px; min-height: 60px; border: 1px solid var(--line); border-radius: var(--nav-radius); background: var(--glass); backdrop-filter: saturate(1.6) blur(16px); -webkit-backdrop-filter: saturate(1.6) blur(16px); box-shadow: var(--shadow-sm); position: relative; }
.logo { display: flex; align-items: center; gap: 10px; font-family: var(--head); font-weight: var(--head-weight); font-size: 1.12rem; letter-spacing: -.02em; color: var(--ink); text-decoration: none; }
.logo img { height: 34px; width: auto; }
.logo-mark { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; background: linear-gradient(135deg, var(--brand), var(--accent)); color: var(--on-brand); font-size: .9rem; }
.nav { display: flex; align-items: center; gap: 4px; }
.nav a { color: var(--muted); text-decoration: none; font-weight: 500; font-size: .95rem; padding: 8px 14px; border-radius: 999px; transition: color .2s, background .2s; }
.nav a[aria-current="page"], .nav a:hover { color: var(--ink); background: color-mix(in srgb, var(--ink) 6%, transparent); }
.nav-end { display: flex; align-items: center; gap: 8px; }
.menu-toggle { display: none; width: 42px; height: 42px; border: 1px solid var(--line); border-radius: 999px; background: transparent; color: var(--ink); cursor: pointer; }
.menu-toggle svg { width: 18px; height: 18px; stroke: currentColor; stroke-width: 2; fill: none; }

/* buttons */
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: var(--brand); color: var(--on-brand); padding: 13px 22px; border-radius: var(--btn-radius); font: inherit; font-weight: 600; font-size: .98rem; text-decoration: none; border: 1px solid transparent; cursor: pointer; box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 1px 2px rgba(0,0,0,.12), 0 10px 26px -10px color-mix(in srgb, var(--brand) 70%, transparent); transition: transform .2s ease, box-shadow .2s ease, filter .2s ease, background .2s; }
.btn:hover { transform: translateY(-1px); filter: brightness(1.06); }
.btn .arrow { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; transition: transform .2s ease; }
.btn:hover .arrow, .text-link:hover .arrow { transform: translateX(3px); }
.btn-small { padding: 10px 16px; font-size: .92rem; }
.btn-ghost { background: transparent; color: var(--ink); border-color: var(--line-strong); box-shadow: none; }
.btn-ghost:hover { background: color-mix(in srgb, var(--ink) 5%, transparent); filter: none; }
.btn-light { background: #fff; color: #111; box-shadow: 0 10px 30px -10px rgba(0,0,0,.4); }
.btn-wa { background: #1fa855; color: #fff; margin-top: 18px; box-shadow: 0 10px 24px -10px rgba(31,168,85,.7); }
.btn-wa .icon { width: 18px; height: 18px; fill: currentColor; margin: 0; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 30px; }
.text-link { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; text-decoration: none; color: var(--brand-text); }
.text-link .arrow { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; transition: transform .2s; }

/* frames and media */
.frame { position: relative; border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--line); background: var(--surface); box-shadow: var(--shadow-lg); }
.frame img { width: 100%; height: 100%; object-fit: cover; }
.frame.wide { margin-top: clamp(40px, 6vw, 72px); aspect-ratio: 21/9; }
.frame.tall { aspect-ratio: 4/5; }
.frame.offset { aspect-ratio: 9/10; box-shadow: 18px 18px 0 -1px color-mix(in srgb, var(--brand) 18%, var(--surface)), var(--shadow-lg); overflow: hidden; }
.card-media { border-radius: calc(var(--radius) * .8); overflow: hidden; margin-bottom: 18px; background: var(--surface); }
.card-media img { width: 100%; aspect-ratio: 4/3; object-fit: cover; transition: transform .6s cubic-bezier(.2,.7,.2,1); }
.card-media .square { aspect-ratio: 1/1; }
.media-card:hover .card-media img, .project:hover .card-media img, .product:hover .card-media img { transform: scale(1.04); }

/* hero */
.s-hero { padding: clamp(56px, 9vw, 112px) 0 clamp(64px, 9vw, 120px); overflow: hidden; }
.s-hero .lead { font-size: clamp(1.08rem, 1.8vw, 1.3rem); }
.l-center::before { content: ""; position: absolute; inset: 0; background-image: linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px); background-size: 56px 56px; -webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 0%, #000 35%, transparent 75%); mask-image: radial-gradient(ellipse 70% 60% at 50% 0%, #000 35%, transparent 75%); pointer-events: none; }
.l-center::after { content: ""; position: absolute; left: 50%; top: -220px; width: min(1000px, 120vw); height: 560px; transform: translateX(-50%); background: radial-gradient(closest-side, color-mix(in srgb, var(--brand) 34%, transparent), transparent), radial-gradient(closest-side at 70% 60%, color-mix(in srgb, var(--accent) 26%, transparent), transparent); filter: blur(30px); pointer-events: none; }
.hero-center { position: relative; z-index: 1; text-align: center; }
.hero-center h1 { max-width: 980px; margin-left: auto; margin-right: auto; }
.hero-center .lead { margin: 0 auto; }
.hero-center .actions { justify-content: center; }
.hero-media.glow { margin: clamp(48px, 7vw, 80px) auto 0; max-width: 1060px; aspect-ratio: 16/9; padding: 8px; background: color-mix(in srgb, var(--card) 80%, transparent); }
.hero-media.glow img { border-radius: calc(var(--radius-lg) - 6px); }
.hero-grid { display: grid; grid-template-columns: 1.05fr .95fr; gap: clamp(32px, 6vw, 80px); align-items: center; }
.hero-grid .frame.tall { max-height: 640px; }
.hero-grid.framed .frame { transform: rotate(1.5deg); }
.l-split.s-hero, .s-hero-split { background: radial-gradient(60% 80% at 100% 0%, color-mix(in srgb, var(--brand) 12%, transparent), transparent 70%); }
.cover { margin: 0 12px; border-radius: var(--radius-lg); min-height: min(86vh, 780px); display: flex; align-items: flex-end; color: #fff; background: linear-gradient(180deg, rgba(0,0,0,.05) 0%, rgba(0,0,0,.25) 45%, rgba(0,0,0,.78) 100%), var(--hero-img) center/cover; overflow: hidden; }
.l-cover.s-hero { padding: 12px 0 0; }
.cover-inner { padding-top: 120px; padding-bottom: clamp(40px, 7vw, 80px); }
.cover h1 { max-width: 900px; }
.cover .lead { color: rgba(255,255,255,.86); }
.cover .kicker { color: #fff; border-color: rgba(255,255,255,.35); background: rgba(255,255,255,.1); backdrop-filter: blur(8px); }
.cover .btn-ghost { color: #fff; border-color: rgba(255,255,255,.45); }
.mega { font-size: clamp(3rem, 9.5vw, 8rem); line-height: .95; max-width: 14ch; }
.ed-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; flex-wrap: wrap; margin-top: 28px; }
.ed-row .lead { margin: 0; }
.ed-row .actions { margin: 0; }

/* layouts */
.split { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(32px, 6vw, 80px); align-items: center; }
.split.top { align-items: start; }
.sticky { position: sticky; top: 110px; }
.grid2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
.grid3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
.grid3.few-1 { max-width: 760px; margin: 0 auto; }
.grid3.few-2 { max-width: 980px; margin: 0 auto; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
/* designed artwork where a photo will go */
.art { position: relative; display: grid; place-items: center; width: 100%; height: auto; overflow: hidden; color: color-mix(in srgb, var(--on-brand) 85%, transparent);
  background: radial-gradient(60% 70% at 18% 20%, color-mix(in srgb, var(--accent) 75%, transparent), transparent 70%), radial-gradient(70% 80% at 85% 90%, color-mix(in srgb, var(--brand) 85%, #000 15%), transparent 70%), linear-gradient(140deg, var(--brand), color-mix(in srgb, var(--brand) 55%, var(--accent))); }
.art::before { content: ""; position: absolute; inset: 0; background-image: radial-gradient(color-mix(in srgb, #fff 22%, transparent) 1px, transparent 1.2px); background-size: 18px 18px; mask-image: linear-gradient(160deg, #000 10%, transparent 75%); -webkit-mask-image: linear-gradient(160deg, #000 10%, transparent 75%); }
.art::after { content: ""; position: absolute; width: 70%; aspect-ratio: 1; border-radius: 50%; border: 1px solid color-mix(in srgb, #fff 26%, transparent); box-shadow: 0 0 0 40px color-mix(in srgb, #fff 5%, transparent), 0 0 0 90px color-mix(in srgb, #fff 3%, transparent); }
.art svg { position: relative; z-index: 1; width: clamp(40px, 16%, 88px); height: auto; fill: none; stroke: currentColor; stroke-width: 1.3; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 6px 18px rgba(0,0,0,.18)); }
.art b { position: relative; z-index: 1; font-family: var(--head); font-size: clamp(1.6rem, 4vw, 2.6rem); letter-spacing: -.02em; color: var(--on-brand); }
.art-1 { background-position: 30% 0, 0 0, 0 0; filter: hue-rotate(-8deg); }
.art-2 { background: radial-gradient(70% 80% at 80% 15%, color-mix(in srgb, var(--accent) 70%, transparent), transparent 70%), linear-gradient(200deg, color-mix(in srgb, var(--brand) 80%, #000), var(--brand)); }
.art-3 { background: radial-gradient(80% 80% at 50% 110%, color-mix(in srgb, var(--accent) 80%, transparent), transparent 70%), linear-gradient(160deg, color-mix(in srgb, var(--brand) 70%, #fff 10%), color-mix(in srgb, var(--brand) 85%, #000)); }
.art-4 { background: radial-gradient(60% 60% at 75% 30%, color-mix(in srgb, #fff 22%, transparent), transparent 70%), linear-gradient(120deg, color-mix(in srgb, var(--accent) 85%, var(--brand)), var(--brand)); }
.art-5 { background: conic-gradient(from 200deg at 70% 40%, var(--brand), color-mix(in srgb, var(--accent) 80%, var(--brand)), var(--brand)); }
.frame .art, .card-media .art, .hero-media .art, .cta-media .art { height: 100%; }
.art.portrait { border-radius: inherit; }
/* words the owner still has to fill in */
.fill { color: var(--muted); background: color-mix(in srgb, var(--brand) 9%, transparent); border: 1px dashed color-mix(in srgb, var(--brand) 35%, transparent); border-radius: .4em; padding: 0 .35em; font-style: normal; font-weight: inherit; white-space: normal; }
.grid4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 28px; }
.bento { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; grid-auto-flow: dense; }
.bento .hero-tile { grid-column: span 2; grid-row: span 2; }
.two-col { columns: 2; column-gap: 48px; color: var(--muted); }
.intro { font-family: var(--head); font-size: clamp(1.5rem, 3vw, 2.25rem); line-height: 1.25; letter-spacing: -.02em; max-width: 30ch; margin-bottom: 40px; text-wrap: balance; }

/* cards */
.card { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius-lg); padding: 28px; box-shadow: var(--shadow-sm); transition: transform .3s cubic-bezier(.2,.7,.2,1), border-color .3s, box-shadow .3s; }
.tile:hover, .product:hover, .plan:hover { transform: translateY(-3px); border-color: color-mix(in srgb, var(--brand) 40%, var(--line)); box-shadow: var(--shadow-lg); }
.media-card, .product { padding: 10px 10px 24px; }
.media-card > :not(.card-media), .product > :not(.card-media) { margin-left: 14px; margin-right: 14px; }
.tile p { color: var(--muted); margin: 0; }
.chip { display: inline-grid; place-items: center; width: 46px; height: 46px; border-radius: 12px; margin-bottom: 22px; background: color-mix(in srgb, var(--brand) 12%, transparent); border: 1px solid color-mix(in srgb, var(--brand) 22%, transparent); }
.icon { width: 22px; height: 22px; fill: var(--brand-text); flex: none; }
.hero-tile { background: linear-gradient(150deg, var(--brand), color-mix(in srgb, var(--brand) 55%, var(--accent))); color: var(--on-brand); border-color: transparent; display: flex; flex-direction: column; justify-content: flex-end; min-height: 320px; }
.hero-tile h3 { font-size: clamp(1.5rem, 2.6vw, 2.1rem); letter-spacing: var(--track); }
.hero-tile p, .hero-tile .muted { color: inherit; opacity: .85; }
.hero-tile .chip { background: rgba(255,255,255,.18); border-color: rgba(255,255,255,.28); margin-bottom: auto; }
.hero-tile .icon { fill: currentColor; }
.project.hero-tile { padding: 10px 10px 24px; border-radius: var(--radius-lg); }
.project.hero-tile > :not(.card-media) { margin: 0 14px; }
.project.hero-tile .card-media img { aspect-ratio: auto; height: 100%; min-height: 340px; }
.project.hero-tile .text-link { color: inherit; }
.card-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.price { font-weight: 700; color: var(--brand-text); white-space: nowrap; }
.price-pill { flex: none; font-size: .85rem; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: color-mix(in srgb, var(--brand) 12%, transparent); color: var(--brand-text); white-space: nowrap; }
.overlay-card { position: relative; padding: 0; overflow: hidden; aspect-ratio: 4/5; border: 0; }
.overlay-card img { width: 100%; height: 100%; object-fit: cover; transition: transform .7s cubic-bezier(.2,.7,.2,1); }
.overlay-card:hover img { transform: scale(1.05); }
.overlay-text { position: absolute; inset: auto 0 0 0; padding: 26px; color: #fff; background: linear-gradient(transparent, rgba(0,0,0,.82)); }
.overlay-text p { color: rgba(255,255,255,.82); margin-bottom: 12px; }
.overlay-text .price-pill { background: rgba(255,255,255,.18); color: #fff; backdrop-filter: blur(6px); }

/* lists */
.feature-list, .rows { list-style: none; margin: 0; padding: 0; }
.feature-list li { display: grid; grid-template-columns: auto 1fr; gap: 20px; padding: 26px 0; border-top: 1px solid var(--line); }
.feature-list li:last-child { border-bottom: 1px solid var(--line); }
.feature-list .chip { margin: 0; }
.feature-list p, .rows p { color: var(--muted); margin: 0; }
.rows li { display: grid; grid-template-columns: 64px 1fr auto; gap: 24px; align-items: baseline; padding: 28px 12px; border-top: 1px solid var(--line); transition: background .25s; border-radius: 4px; }
.rows li:last-child { border-bottom: 1px solid var(--line); }
.rows li:hover { background: color-mix(in srgb, var(--brand) 5%, transparent); }
.rows h3 { font-size: clamp(1.25rem, 2.2vw, 1.6rem); letter-spacing: var(--track); }
.num { font-family: var(--head); font-weight: 600; font-size: .95rem; color: var(--brand-text); font-variant-numeric: tabular-nums; letter-spacing: .02em; }

/* menu */
.menu-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; }
.menu-one { display: grid; gap: 20px; }
.menu-cat h3 { font-size: 1.35rem; margin-bottom: 14px; }
.menu-list { list-style: none; padding: 0; margin: 0; }
.menu-list li { padding: 12px 0; }
.menu-line { display: flex; align-items: baseline; gap: 10px; }
.menu-line i { flex: 1; border-bottom: 1px dotted var(--line-strong); transform: translateY(-4px); }
.menu-line b { color: var(--brand-text); white-space: nowrap; font-weight: 700; }
.menu-list span { display: block; color: var(--muted); font-size: .93rem; margin-top: 2px; }

/* pricing */
.plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 20px; align-items: stretch; }
.plan { display: flex; flex-direction: column; padding: 32px; }
.plan h3 { font-size: 1rem; color: var(--muted); font-weight: 600; letter-spacing: 0; }
.plan-price { font-family: var(--head); font-size: clamp(2.2rem, 4vw, 3rem); font-weight: 700; letter-spacing: var(--track); line-height: 1; margin: 6px 0 24px; }
.plan-price small { font-family: var(--body); font-size: .95rem; color: var(--muted); font-weight: 400; letter-spacing: 0; }
.plan .btn { margin-top: auto; width: 100%; }
.plan.featured { background: var(--ink-bg); color: #f4f4f5; border-color: transparent; --muted: #a9adb7; --brand-text: var(--brand-on-ink); box-shadow: var(--shadow-lg); }
.plan.featured .icon { fill: var(--brand-on-ink); }
.ticks { list-style: none; padding: 24px 0 0; margin: 0 0 28px; border-top: 1px solid var(--line); display: grid; gap: 10px; }
.plan.featured .ticks { border-color: rgba(255,255,255,.12); }
.ticks li { display: flex; gap: 10px; align-items: flex-start; }
.ticks .icon { width: 18px; height: 18px; margin-top: 3px; }

/* gallery */
.gallery { display: grid; gap: 14px; }
.gallery figure { margin: 0; position: relative; overflow: hidden; border-radius: var(--radius-lg); }
.gallery img { width: 100%; height: 100%; object-fit: cover; transition: transform .7s cubic-bezier(.2,.7,.2,1); }
.gallery figure:hover img { transform: scale(1.04); }
.gallery figcaption { position: absolute; left: 12px; bottom: 12px; font-size: .85rem; font-weight: 600; color: #fff; padding: 5px 11px; border-radius: 999px; background: rgba(0,0,0,.45); backdrop-filter: blur(6px); }
.gallery.grid { grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
.gallery.grid img { aspect-ratio: 4/3; }
.gallery.bento { grid-template-columns: repeat(4, 1fr); grid-auto-rows: 220px; }
.gallery.bento figure:first-child { grid-column: span 2; grid-row: span 2; }
.gallery.masonry { display: block; columns: 3 260px; column-gap: 14px; }
.gallery.masonry figure { margin-bottom: 14px; break-inside: avoid; }

/* testimonials */
.quote { margin: 0; display: flex; flex-direction: column; }
.quote p { font-size: 1.05rem; line-height: 1.6; }
.qmark { width: 30px; height: 22px; fill: var(--brand-text); opacity: .9; margin-bottom: 18px; }
.who { display: flex; align-items: center; gap: 12px; margin-top: auto; padding-top: 8px; }
.who strong { display: block; font-size: .95rem; }
.who small { display: block; color: var(--muted); font-size: .85rem; }
.initials { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: .85rem; color: var(--on-brand); background: linear-gradient(135deg, var(--brand), var(--accent)); flex: none; }
.spotlight { max-width: 900px; margin: 0 auto; text-align: center; align-items: center; }
.spotlight .qmark { width: 44px; height: 33px; }
.spotlight p { font-family: var(--head); font-size: clamp(1.5rem, 3.2vw, 2.4rem); line-height: 1.25; letter-spacing: var(--track); text-wrap: balance; }
.small-quotes { margin-top: 56px; }
.wall { columns: 3 280px; column-gap: 20px; }
.wall .quote { break-inside: avoid; margin-bottom: 20px; }

/* team */
.person h3 { margin: 16px 0 2px; }
.person .role { color: var(--brand-text); font-weight: 600; font-size: .92rem; margin-bottom: 8px; }
.portrait { width: 100%; aspect-ratio: 4/5; object-fit: cover; border-radius: var(--radius-lg); filter: saturate(.95); }
.circles .person { text-align: center; }
.circles .portrait { width: 150px; height: 150px; aspect-ratio: 1; border-radius: 50%; margin: 0 auto; box-shadow: 0 0 0 6px var(--card), 0 0 0 7px var(--line); }

/* stats */
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); }
.stat { padding: 8px 28px; border-left: 1px solid var(--line); }
.stat:first-child { border-left: 0; }
.stat b { display: block; font-family: var(--head); font-weight: 700; font-size: clamp(2.6rem, 5vw, 4rem); line-height: 1; letter-spacing: var(--track); margin-bottom: 10px; background: linear-gradient(180deg, var(--ink) 30%, color-mix(in srgb, var(--ink) 55%, var(--brand))); -webkit-background-clip: text; background-clip: text; color: transparent; }
.stat span { color: var(--muted); font-size: .95rem; }
.stats.inline { border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--card); padding: 32px 0; }
.tone-ink .stat b { background: linear-gradient(180deg, #fff 30%, var(--brand-on-ink)); -webkit-background-clip: text; background-clip: text; }

/* steps */
.steps { list-style: none; padding: 0; margin: 0; }
.steps.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 20px; counter-reset: none; }
.steps.cards .step { position: relative; padding: 28px; border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--card); }
.steps.cards .num { display: inline-grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--brand); color: var(--on-brand); margin-bottom: 20px; }
.steps p { color: var(--muted); margin: 0; }
.steps.timeline .step { display: grid; grid-template-columns: 56px 1fr; gap: 20px; position: relative; padding-bottom: 36px; }
.steps.timeline .step::before { content: ""; position: absolute; left: 19px; top: 44px; bottom: 0; width: 2px; background: var(--line); }
.steps.timeline .step:last-child::before { display: none; }
.steps.timeline .num { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--bg); border: 2px solid var(--brand); }

/* schedule and hours */
.timeline { list-style: none; padding: 0; margin: 0; }
.timeline li { display: grid; grid-template-columns: 140px 1fr; gap: 24px; padding: 22px 0; border-top: 1px solid var(--line); }
.timeline time { font-family: var(--head); font-weight: 700; color: var(--brand-text); }
.hours { list-style: none; margin: 0; padding: 8px 28px; }
.hours li { display: flex; justify-content: space-between; gap: 16px; padding: 14px 0; border-top: 1px solid var(--line); }
.hours li:first-child { border-top: 0; }

/* faq */
.faq details { border-top: 1px solid var(--line); }
.faq details:last-child { border-bottom: 1px solid var(--line); }
.faq summary { list-style: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 22px 0; font-weight: 600; font-size: 1.08rem; }
.faq summary::-webkit-details-marker { display: none; }
.plus { position: relative; width: 28px; height: 28px; flex: none; border-radius: 50%; border: 1px solid var(--line-strong); transition: transform .3s, background .3s; }
.plus::before, .plus::after { content: ""; position: absolute; left: 50%; top: 50%; width: 11px; height: 1.6px; background: currentColor; transform: translate(-50%, -50%); }
.plus::after { transform: translate(-50%, -50%) rotate(90deg); }
details[open] .plus { transform: rotate(45deg); background: color-mix(in srgb, var(--brand) 14%, transparent); }
.faq details p { color: var(--muted); margin: 0 0 22px; max-width: 64ch; }

/* call to action */
.cta-panel { position: relative; overflow: hidden; text-align: center; padding: clamp(56px, 8vw, 96px) 24px; border-radius: calc(var(--radius-lg) * 1.2); color: #fff; background: radial-gradient(80% 120% at 0% 0%, var(--brand), transparent 60%), radial-gradient(70% 100% at 100% 100%, color-mix(in srgb, var(--accent) 70%, transparent), transparent 60%), var(--ink-bg); }
.cta-panel::before { content: ""; position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px); background-size: 44px 44px; -webkit-mask-image: radial-gradient(ellipse at center, #000, transparent 75%); mask-image: radial-gradient(ellipse at center, #000, transparent 75%); }
.cta-panel > * { position: relative; }
.cta-panel .sec-head { margin-bottom: 32px; }
.cta-panel .lead, .cta-split .lead, .cta-band .lead { color: rgba(255,255,255,.82); }
.cta-panel .kicker, .cta-split .kicker, .cta-band .kicker { color: #fff; border-color: rgba(255,255,255,.3); background: rgba(255,255,255,.08); }
.cta-split { display: grid; grid-template-columns: 1.1fr .9fr; overflow: hidden; border-radius: calc(var(--radius-lg) * 1.2); background: var(--ink-bg); color: #fff; }
.cta-copy { padding: clamp(40px, 6vw, 72px); align-self: center; }
.cta-media img { width: 100%; height: 100%; object-fit: cover; min-height: 320px; }
.l-band.s-cta { background: linear-gradient(120deg, var(--brand), color-mix(in srgb, var(--brand) 60%, var(--accent))); color: var(--on-brand); }
.cta-band { display: flex; justify-content: space-between; align-items: center; gap: 28px; flex-wrap: wrap; }
.cta-band .sec-head { margin: 0; }

/* contact and location */
.contact-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; }
.contact-list li { display: flex; align-items: center; gap: 16px; padding: 16px 18px; border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--card); }
.contact-list .icon { width: 20px; height: 20px; }
.contact-list small { display: block; color: var(--muted); font-size: .8rem; }
.contact-list a, .contact-list span { color: var(--ink); text-decoration: none; font-weight: 600; }
.form { padding: 32px; }
.form label { display: block; margin-bottom: 18px; font-weight: 600; font-size: .92rem; }
.form input, .form textarea { width: 100%; margin-top: 8px; padding: 13px 14px; border: 1px solid var(--line-strong); border-radius: calc(var(--radius) * .7); font: inherit; font-size: 1rem; background: var(--bg); color: var(--ink); transition: border-color .2s, box-shadow .2s; }
.form input:focus, .form textarea:focus { outline: none; border-color: var(--brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--brand) 18%, transparent); }
.form .btn { width: 100%; }
.address { display: flex; gap: 10px; align-items: center; font-weight: 600; margin-bottom: 24px; }
.map { aspect-ratio: 4/3; }
.map iframe { width: 100%; height: 100%; border: 0; filter: saturate(.85); }
.map-blank { display: grid; place-items: center; background: radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--brand) 14%, var(--surface)), var(--surface)); }
.map-blank .icon { width: 48px; height: 48px; }

/* logos */
.logos-title { text-align: center; color: var(--muted); font-size: .9rem; font-weight: 600; margin-bottom: 22px; }
.logos { list-style: none; margin: 0; padding: 0; display: flex; gap: 56px; align-items: center; }
.logos li { font-family: var(--head); font-size: 1.35rem; font-weight: 700; letter-spacing: -.02em; color: var(--muted); white-space: nowrap; opacity: .8; }
.logos.row { flex-wrap: wrap; justify-content: center; gap: 18px 48px; }
.marquee { display: flex; gap: 56px; overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); }
.marquee .logos { flex: none; min-width: 100%; justify-content: space-around; animation: slide 28s linear infinite; }
@keyframes slide { to { transform: translateX(calc(-100% - 56px)); } }

/* showcase, products, highlight, video */
.showcase-row { display: grid; grid-template-columns: 1.1fr 1fr; gap: clamp(32px, 6vw, 88px); align-items: center; margin-top: clamp(48px, 7vw, 96px); }
.showcase-row:first-of-type { margin-top: 0; }
.showcase-row.flip > .frame { order: 2; }
.showcase-row .frame { aspect-ratio: 4/3; }
.showcase-row h3 { font-size: clamp(1.6rem, 3vw, 2.4rem); letter-spacing: var(--track); margin-top: 12px; }
.showcase-row .btn { margin-top: 8px; }
.product { display: flex; flex-direction: column; }
.product .btn { margin-top: auto; }
.product .muted { font-size: .95rem; }
.shelf { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(260px, 1fr); gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 12px; }
.shelf > * { scroll-snap-align: start; }
.highlight-inner { text-align: center; }
.big-line { font-family: var(--head); font-weight: var(--head-weight); font-size: clamp(2.2rem, 5.6vw, 4.4rem); line-height: 1.05; letter-spacing: var(--track); margin: 0 0 22px; text-wrap: balance; background: linear-gradient(100deg, var(--ink) 20%, var(--brand-text) 60%, var(--accent)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.tone-ink .big-line { background: linear-gradient(100deg, #fff 25%, var(--brand-on-ink) 70%, var(--accent)); -webkit-background-clip: text; background-clip: text; }
.highlight-inner .lead { margin: 0 auto; }
.video { aspect-ratio: 16/9; max-width: 1000px; margin: 0 auto; }
.video iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.photo-credit { font-size: .8rem; color: var(--muted); margin-top: 6px; }

/* motion: gentle fade-up as things scroll into view, off for people who prefer less motion */
.js .reveal { opacity: 0; transform: translateY(22px); transition: opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1); }
.js .reveal.in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .js .reveal { opacity: 1; transform: none; transition: none; } .btn, .card, .marquee .logos { transition: none; animation: none; } }

/* footer */
.site-footer { background: ${dark ? mixHex(p.bg, "#000000", 0.4) : "#0b0c0f"}; color: #a1a1aa; padding: clamp(56px, 8vw, 96px) 0 32px; margin-top: 0; }
.site-footer a { color: #e4e4e7; text-decoration: none; }
.site-footer a:hover { color: #fff; }
.footer-top { display: flex; justify-content: space-between; align-items: flex-end; gap: 28px; flex-wrap: wrap; padding-bottom: 48px; border-bottom: 1px solid rgba(255,255,255,.1); }
.footer-name { font-family: var(--head); font-weight: var(--head-weight); font-size: clamp(2rem, 5vw, 3.6rem); letter-spacing: var(--track); line-height: 1; color: #fff; margin: 0 0 10px; }
.footer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 28px; padding: 40px 0; }
.footer-grid h4 { color: #fff; font-size: .82rem; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; margin: 0 0 14px; }
.footer-grid p { margin: 6px 0; }
.footer-nav { display: flex; flex-direction: column; gap: 8px; }
.copyright { font-size: .85rem; color: #71717a; margin: 0; padding-top: 24px; border-top: 1px solid rgba(255,255,255,.08); }
.copyright a { color: #a1a1aa; text-decoration: underline; }
.wa-float { position: fixed; right: 18px; bottom: 18px; width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; background: #1fa855; color: #fff; box-shadow: 0 12px 28px -8px rgba(0,0,0,.4); z-index: 30; transition: transform .2s; }
.wa-float:hover { transform: scale(1.06); }
.wa-float .icon { width: 26px; height: 26px; fill: #fff; margin: 0; }

@media (max-width: 900px) {
  .hero-grid, .split, .showcase-row, .cta-split { grid-template-columns: 1fr; }
  .hero-grid .frame.tall { aspect-ratio: 4/3; }
  .showcase-row.flip > .frame { order: 0; }
  .sticky { position: static; }
  .bento { grid-template-columns: 1fr 1fr; }
  .gallery.bento { grid-template-columns: 1fr 1fr; grid-auto-rows: 180px; }
  .two-col { columns: 1; }
  .stat { border-left: 0; border-top: 1px solid var(--line); padding: 20px 8px; }
  .stats .stat:nth-child(-n+2) { border-top: 0; }
  .stats { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 760px) {
  body { font-size: 16px; }
  .wrap { padding: 0 20px; }
  .site-header { padding: 10px 10px 0; }
  .nav-bar { padding-left: 16px; }
  .menu-toggle { display: inline-grid; place-items: center; }
  .nav-end .btn { display: none; }
  .nav { display: none; position: absolute; top: calc(100% + 8px); left: 0; right: 0; flex-direction: column; align-items: stretch; gap: 2px; padding: 8px; border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--bg); box-shadow: var(--shadow-lg); }
  .nav.open { display: flex; }
  .nav a { padding: 13px 14px; border-radius: 10px; }
  .bento, .grid2 { grid-template-columns: 1fr; }
  .bento .hero-tile { grid-column: auto; grid-row: auto; }
  .rows li { grid-template-columns: 1fr; gap: 6px; }
  .timeline li { grid-template-columns: 1fr; gap: 4px; }
  .cover { margin: 0 8px; min-height: 78vh; }
  .ed-row { flex-direction: column; align-items: flex-start; }
  .gallery.masonry { columns: 2; }
  .card { padding: 22px; }
  .media-card, .product { padding: 8px 8px 20px; }
}
`;
}

const SCRIPT = `// Things fade up as they scroll into view.
(function () {
  var items = document.querySelectorAll(".sec-head, .card, .tile, .gallery figure, .showcase-row, .stat, .step, .menu-cat, .faq details, .big-line, .video, .hero-media, .quote, .person, .row-item, .project, .cta-panel, .cta-split, .intro, .frame.offset");
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  items.forEach(function (el, i) {
    if (el.closest(".reveal")) return;
    el.classList.add("reveal");
    el.style.transitionDelay = (i % 3) * 80 + "ms";
    io.observe(el);
  });
})();
// Mobile menu and the contact form (no server needed: opens the visitor's email app).
document.querySelector(".menu-toggle")?.addEventListener("click", function () {
  var nav = document.querySelector(".nav");
  var open = nav.classList.toggle("open");
  this.setAttribute("aria-expanded", String(open));
});
document.querySelectorAll("form.form").forEach(function (form) {
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var to = form.getAttribute("data-email");
    var name = form.elements.name.value;
    var msg = form.elements.message.value;
    if (to) {
      location.href = "mailto:" + to + "?subject=" + encodeURIComponent("Message from " + name) + "&body=" + encodeURIComponent(msg);
    } else {
      alert("Thanks! Add an email address to this site so messages reach you.");
    }
  });
});
`;

// The button at the right of the menu bar: the contact section if there is one, else WhatsApp.
function headerAction(site) {
  const contactPage = site.pages.find((p) => (p.sections || []).some((s) => s.type === "contact"));
  if (contactPage) return { label: "Get in touch", href: contactPage.file === "index.html" ? "index.html#contact" : `${contactPage.file}#contact` };
  const wa = whatsappLink(site);
  return wa ? { label: "WhatsApp us", href: wa } : null;
}

// "[Customer review]" style placeholders show as soft fill-in chips, so a draft site doesn't look broken.
export function markFillIns(html) {
  return String(html)
    .split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<textarea[\s\S]*?<\/textarea>)/i)
    .map((part, i) => (i % 2 ? part : part.replace(/>([^<]*)</g, (m, t) => `>${t.replace(/\[([^\[\]<>]{2,90})\]/g, '<span class="fill">$1</span>')}<`)))
    .join("");
}

function pageHtml(site, page) {
  const t = themeFor(site);
  const fontLink = t.preset.fonts.url
    ? `<link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.preset.fonts.url}&display=swap">\n  `
    : "";
  const nav = site.pages
    .map((p) => `<a href="${esc(p.file)}"${p.file === page.file ? ' aria-current="page"' : ""}>${esc(p.title)}</a>`)
    .join("\n          ");
  const logo = site.logo ? `<img src="images/logo.png" alt="${esc(site.name)} logo">` : `<span class="logo-mark" aria-hidden="true">${esc(initials(site.name).slice(0, 1))}</span>`;
  const c = site.contact || {};
  const wa = whatsappLink(site);
  const action = headerAction(site);
  const actionHtml = action ? `<a class="btn btn-small" href="${esc(action.href)}"${/^https:/.test(action.href) ? ' target="_blank" rel="noopener"' : ""}>${esc(action.label)}</a>` : "";
  const title = page.file === "index.html" ? `${site.name}${site.tagline ? ` | ${site.tagline}` : ""}` : `${page.title} | ${site.name}`;
  const description = site.tagline || site.description || "";
  const ids = sectionIds(page.sections);
  const seen = {};
  const sections = page.sections
    .map((s, i) => {
      const nth = (seen[s.type] = (seen[s.type] ?? -1) + 1);
      return renderSection(s, i, site, ids[i], nth);
    })
    .join("\n");
  const contactCol = [
    c.phone && `<p><a href="tel:${esc(digits(c.phone))}">${esc(c.phone)}</a></p>`,
    c.email && `<p><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>`,
    c.address && `<p>${esc(c.address)}</p>`,
    c.hours && `<p>${esc(c.hours)}</p>`,
  ].filter(Boolean).join("");
  return `<!DOCTYPE html>
<html lang="${esc(site.lang || "en")}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="${esc(t.preset.bg)}">
  ${fontLink}<link rel="stylesheet" href="styles.css">
  <script>document.documentElement.classList.add("js")</script>
</head>
<body>
  <header class="site-header">
    <div class="nav-bar">
      <a class="logo" href="index.html">${logo}<span>${esc(site.name)}</span></a>
      <nav class="nav">
          ${nav}
      </nav>
      <div class="nav-end">${actionHtml}<button class="menu-toggle" aria-expanded="false" aria-label="Open menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>
    </div>
  </header>
  <main>
${sections}
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-top">
        <div><p class="footer-name">${esc(site.name)}</p>${site.tagline ? `<p>${esc(site.tagline)}</p>` : ""}</div>
        ${action ? `<a class="btn" href="${esc(action.href)}"${/^https:/.test(action.href) ? ' target="_blank" rel="noopener"' : ""}><span>${esc(action.label)}</span>${arrow}</a>` : ""}
      </div>
      <div class="footer-grid">
        ${contactCol ? `<div><h4>Contact</h4>${contactCol}</div>` : ""}
        ${site.pages.length > 1 ? `<div><h4>Pages</h4><nav class="footer-nav">${site.pages.map((p) => `<a href="${esc(p.file)}">${esc(p.title)}</a>`).join("")}</nav></div>` : ""}
      </div>
      <p class="copyright">&copy; ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.${usesPexels(site) ? ` Photos from <a href="https://www.pexels.com" target="_blank" rel="noopener">Pexels</a>.` : ""}${unsplashCredit(site)}</p>
    </div>
  </footer>
  ${wa ? `<a class="wa-float" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${icon("chat")}</a>` : ""}
  <script src="script.js"></script>
</body>
</html>
`;
}

// "Photos by Ada Obi and Tunde Lee on Unsplash", each name linking to the photographer.
function unsplashCredit(site) {
  const people = new Map();
  const walk = (v) => {
    if (typeof v === "string") {
      const m = v.match(UNSPLASH);
      if (m && m[4]) {
        let name = m[4];
        try {
          name = decodeURIComponent(m[3] || m[4]);
        } catch {}
        people.set(m[4], name);
      }
    } else if (v && typeof v === "object") for (const x of Object.values(v)) walk(x);
  };
  walk(site.pages);
  if (!people.size) return "";
  const utm = "utm_source=okike_studio&amp;utm_medium=referral";
  const names = [...people].map(([handle, name]) => `<a href="https://unsplash.com/@${esc(handle)}?${utm}" target="_blank" rel="noopener">${esc(name)}</a>`);
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return ` Photos by ${list} on <a href="https://unsplash.com/?${utm}" target="_blank" rel="noopener">Unsplash</a>.`;
}

function usesPexels(site) {
  return JSON.stringify(site.pages).includes("images.pexels.com");
}

// site (already normalised) -> { "index.html": "...", "styles.css": "...", "script.js": "..." }
export function renderSite(site) {
  const files = {};
  for (const page of site.pages) files[page.file] = markFillIns(pageHtml(site, page));
  files["styles.css"] = stylesFor(site);
  files["script.js"] = SCRIPT;
  return files;
}

// Text for the AI prompt, generated from the same lists the renderer uses.
export function catalogueText() {
  return [
    "Section types (use only these):",
    ...SECTION_TYPES.map((t) => `- ${t}: ${SECTIONS[t]}`),
    `Icons for features: ${ICON_NAMES.join(", ")}.`,
    `Style presets: ${PRESET_IDS.map((id) => `${id} (${PRESETS[id].label})`).join(", ")}.`,
    'Any section may also have "kicker": a short label of 1 to 3 words shown above the heading.',
    `Optional "layout" (leave out to let the design choose): ${Object.entries(LAYOUTS).filter(([, v]) => v.length > 1).map(([k, v]) => `${k} ${v.join("|")}`).join("; ")}.`,
    'Optional style settings on any section (they change only how it looks, never its words): "tone" light|soft|dark|brand|gradient (background), "spacing" compact|normal|roomy, "align" left|center. Leave them out to let the design choose.',
    'Images: a specific 2 to 4 word English search phrase for a stock photo that fits this business (for example "jollof rice plate", "hair salon interior", "smiling african student"), or "photo:1", "photo:2"... to use the owner\'s uploaded photos when the request says photos were uploaded.',
    'Links: a page file like "menu.html", "#contact", "https://...", "mailto:...", "tel:...", or the words "whatsapp", "call" or "email" to use the contact details.',
  ].join("\n");
}
