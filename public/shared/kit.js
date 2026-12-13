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
    fonts: { head: "system-ui, -apple-system, 'Segoe UI', sans-serif", body: "system-ui, -apple-system, 'Segoe UI', sans-serif", url: "" },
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
  cta: "Short call to action band. Fields: heading, text, button {label, link}",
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

function img(value, alt, w, h, cls = "") {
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

function head(heading, text, kicker) {
  return `${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ""}${heading ? `<h2>${esc(heading)}</h2>` : ""}${text ? `<p class="lead">${esc(text)}</p>` : ""}`;
}

// YouTube links only, turned into the privacy-friendly embed address.
export function youtubeEmbed(url) {
  const m = String(url || "").match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

const list = (a) => (Array.isArray(a) ? a : []);

// ---------- section renderers ----------
const RENDER = {
  hero: (s, site) => `<div class="wrap hero-inner">
    ${s.kicker ? `<p class="kicker">${esc(s.kicker)}</p>` : ""}
    <h1>${esc(s.heading || site.name)}</h1>
    ${s.text ? `<p class="lead">${esc(s.text)}</p>` : ""}
    <div class="actions">${button(s.button, site)}${button(s.button2, site, "btn btn-ghost")}</div>
  </div>`,
  "hero-split": (s, site) => `<div class="wrap split">
    <div>${s.kicker ? `<p class="kicker">${esc(s.kicker)}</p>` : ""}<h1>${esc(s.heading || site.name)}</h1>${s.text ? `<p class="lead">${esc(s.text)}</p>` : ""}<div class="actions">${button(s.button, site)}${button(s.button2, site, "btn btn-ghost")}</div></div>
    ${img(s.image || site.name, s.heading || site.name, 900, 700, "rounded")}
  </div>`,
  about: (s) => `<div class="wrap ${s.image ? "split" : "narrow"}">
    <div>${head(s.heading, "", s.kicker)}${paragraphs(s.text)}</div>
    ${s.image ? img(s.image, s.heading, 900, 700, "rounded") : ""}
  </div>`,
  features: (s) => `<div class="wrap">${head(s.heading, s.text, s.kicker)}<div class="grid">
    ${list(s.items).map((i) => `<div class="card">${icon(i.icon)}<h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`).join("\n")}
  </div></div>`,
  services: (s) => `<div class="wrap">${head(s.heading, s.text, s.kicker)}<div class="grid">
    ${list(s.items).map((i) => `<div class="card">${i.image ? img(i.image, i.title, 600, 400, "card-img") : ""}<h3>${esc(i.title)}</h3><p>${esc(i.text)}</p>${i.price ? `<p class="price">${esc(i.price)}</p>` : ""}</div>`).join("\n")}
  </div></div>`,
  menu: (s) => `<div class="wrap narrow">${head(s.heading, s.text, s.kicker)}
    ${list(s.categories).map((c) => `<div class="menu-cat"><h3>${esc(c.name)}</h3><ul class="menu-list">
      ${list(c.items).map((i) => `<li><div><strong>${esc(i.name)}</strong>${i.description ? `<span>${esc(i.description)}</span>` : ""}</div>${i.price ? `<b>${esc(i.price)}</b>` : ""}</li>`).join("\n")}
    </ul></div>`).join("\n")}
  </div>`,
  pricing: (s, site) => `<div class="wrap">${head(s.heading, s.text, s.kicker)}<div class="grid">
    ${list(s.plans).map((p) => `<div class="card plan${p.featured ? " featured" : ""}"><h3>${esc(p.name)}</h3><p class="plan-price">${esc(p.price)}${p.period ? `<small> / ${esc(p.period)}</small>` : ""}</p>
      <ul class="ticks">${list(p.features).map((f) => `<li>${icon("check")}${esc(f)}</li>`).join("")}</ul>${button(p.button, site)}</div>`).join("\n")}
  </div></div>`,
  gallery: (s) => `<div class="wrap">${head(s.heading, "", s.kicker)}<div class="gallery">
    ${list(s.images).map((g) => `<figure>${img(g.image, g.caption || s.heading, 800, 600)}${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}</figure>`).join("\n")}
  </div></div>`,
  testimonials: (s) => `<div class="wrap">${head(s.heading, "", s.kicker)}<div class="grid">
    ${list(s.items).map((t) => `<blockquote class="card quote"><p>&ldquo;${esc(t.quote)}&rdquo;</p><footer><strong>${esc(t.name)}</strong>${t.role ? `<span>${esc(t.role)}</span>` : ""}</footer></blockquote>`).join("\n")}
  </div></div>`,
  team: (s) => `<div class="wrap">${head(s.heading, "", s.kicker)}<div class="grid">
    ${list(s.items).map((p) => `<div class="card person">${img(p.image || "portrait", p.name, 400, 400, "avatar")}<h3>${esc(p.name)}</h3>${p.role ? `<p class="muted">${esc(p.role)}</p>` : ""}${p.bio ? `<p>${esc(p.bio)}</p>` : ""}</div>`).join("\n")}
  </div></div>`,
  stats: (s) => `<div class="wrap"><div class="stats">
    ${list(s.items).map((i) => `<div><b>${esc(i.value)}</b><span>${esc(i.label)}</span></div>`).join("\n")}
  </div></div>`,
  steps: (s) => `<div class="wrap">${head(s.heading, "", s.kicker)}<ol class="steps">
    ${list(s.items).map((i) => `<li><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></li>`).join("\n")}
  </ol></div>`,
  projects: (s, site) => `<div class="wrap">${head(s.heading, "", s.kicker)}<div class="grid">
    ${list(s.items).map((p) => `<div class="card">${img(p.image || p.title, p.title, 600, 400, "card-img")}<h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${p.link ? button({ label: "View project", link: p.link }, site, "text-link") : ""}</div>`).join("\n")}
  </div></div>`,
  schedule: (s) => `<div class="wrap narrow">${head(s.heading, "", s.kicker)}<ul class="timeline">
    ${list(s.items).map((i) => `<li><time>${esc(i.time)}</time><div><h3>${esc(i.title)}</h3>${i.text ? `<p>${esc(i.text)}</p>` : ""}</div></li>`).join("\n")}
  </ul></div>`,
  hours: (s) => `<div class="wrap narrow">${head(s.heading || "Opening hours", "", s.kicker)}<ul class="hours">
    ${list(s.items).map((i) => `<li><span>${esc(i.day)}</span><b>${esc(i.time)}</b></li>`).join("\n")}
  </ul></div>`,
  faq: (s) => `<div class="wrap narrow">${head(s.heading || "Questions", "", s.kicker)}
    ${list(s.items).map((i) => `<details><summary>${esc(i.question)}</summary><p>${esc(i.answer)}</p></details>`).join("\n")}
  </div>`,
  cta: (s, site) => `<div class="wrap cta-inner"><div>${head(s.heading, s.text, s.kicker)}</div>${button(s.button, site, "btn btn-light")}</div>`,
  contact: (s, site) => {
    const c = site.contact || {};
    const wa = whatsappLink(site);
    const rows = [
      c.phone && `<li>${icon("phone")}<a href="tel:${esc(digits(c.phone))}">${esc(c.phone)}</a></li>`,
      c.email && `<li>${icon("book")}<a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`,
      c.address && `<li>${icon("map")}<span>${esc(c.address)}</span></li>`,
      c.hours && `<li>${icon("clock")}<span>${esc(c.hours)}</span></li>`,
    ].filter(Boolean);
    const form = s.form
      ? `<form class="form" data-email="${esc(c.email || "")}"><label>Your name <input name="name" required></label><label>Your message <textarea name="message" rows="4" required></textarea></label><button class="btn" type="submit">Send message</button></form>`
      : "";
    return `<div class="wrap split">
      <div>${head(s.heading || "Get in touch", s.text, s.kicker)}<ul class="contact-list">${rows.join("") || "<li>[Add your phone number and email]</li>"}</ul>
      ${wa ? `<a class="btn btn-wa" href="${esc(wa)}" target="_blank" rel="noopener">Chat on WhatsApp</a>` : ""}</div>
      ${form}
    </div>`;
  },
  location: (s, site) => {
    const address = s.address || site.contact?.address || "";
    const q = encodeURIComponent(address || site.name);
    return `<div class="wrap narrow">${head(s.heading || "Find us", s.text, s.kicker)}${address ? `<p class="address">${icon("map")}${esc(address)}</p>` : ""}
      <a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=${q}" target="_blank" rel="noopener">Open in Google Maps</a></div>`;
  },
  logos: (s) => `<div class="wrap">${head(s.heading, "", s.kicker)}<ul class="logos">${list(s.items).map((i) => `<li>${esc(i.name)}</li>`).join("")}</ul></div>`,
  text: (s) => `<div class="wrap narrow">${head(s.heading, "", s.kicker)}${paragraphs(s.text)}</div>`,
  showcase: (s, site) => `<div class="wrap">${head(s.heading, s.text, s.kicker)}
    ${list(s.items).map((i, n) => `<div class="showcase-row${n % 2 ? " flip" : ""}">
      ${img(i.image || i.title || site.name, i.title, 900, 680, "rounded")}
      <div><h3>${esc(i.title)}</h3>${paragraphs(i.text)}${button(i.button, site)}</div>
    </div>`).join("\n")}
  </div>`,
  products: (s, site) => `<div class="wrap">${head(s.heading, s.text, s.kicker)}<div class="grid products">
    ${list(s.items).map((i) => `<div class="card product">${img(i.image || i.name || site.name, i.name, 600, 600, "card-img square")}<div class="product-top"><h3>${esc(i.name)}</h3>${i.price ? `<b class="price">${esc(i.price)}</b>` : ""}</div>${i.description ? `<p class="muted">${esc(i.description)}</p>` : ""}${button(i.button || { label: whatsappLink(site) ? "Order on WhatsApp" : "Enquire", link: whatsappLink(site) ? "whatsapp" : "#contact" }, site, "btn btn-small")}</div>`).join("\n")}
  </div></div>`,
  highlight: (s) => `<div class="wrap narrow highlight-inner">${s.kicker ? `<p class="kicker">${esc(s.kicker)}</p>` : ""}<p class="big-line">${esc(s.heading || "")}</p>${s.text ? `<p class="lead">${esc(s.text)}</p>` : ""}</div>`,
  video: (s) => {
    const src = youtubeEmbed(s.url);
    return `<div class="wrap narrow">${head(s.heading, s.text, s.kicker)}${src ? `<div class="video"><iframe src="${esc(src)}" title="${esc(s.heading || "Video")}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : `<p class="muted">[Add a YouTube link for your video]</p>`}</div>`;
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

export function renderSection(section, index, site, id = section.type) {
  const render = RENDER[section.type] || RENDER.text;
  const bg = section.type === "hero" ? heroBg(section, site) : "";
  return `<section class="s s-${esc(section.type)}" id="${id}" data-section="${index}"${bg}>
  ${render(section, site)}
</section>`;
}

function heroBg(section, site) {
  const p = PRESETS[site.preset] || PRESETS.modern;
  if (p.heroStyle !== "image" && p.heroStyle !== "split-soft" && !section.image) return "";
  const src = imageSrc(section.image || site.name, 1600, 900);
  return ` style="--hero-img: url('${esc(src)}')" data-hero-image="1"`;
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
function stylesFor(site) {
  const t = themeFor(site);
  const p = t.preset;
  const dark = luminance(p.bg) < 0.2;
  return `:root {
  --brand: ${t.brand}; --brand-text: ${t.brandText}; --on-brand: ${t.onBrand};
  --accent: ${t.accent}; --on-accent: ${t.onAccent};
  --bg: ${p.bg}; --surface: ${p.surface}; --ink: ${p.ink}; --muted: ${p.muted};
  --radius: ${p.radius}; --head: ${p.fonts.head}; --body: ${p.fonts.body}; --head-weight: ${p.headWeight};
  --btn-radius: ${p.pill ? "999px" : p.radius}; --line: ${dark ? "rgba(255,255,255,.09)" : "rgba(17,19,24,.08)"};
  --shadow: ${dark ? "0 1px 0 rgba(255,255,255,.04), 0 18px 40px rgba(0,0,0,.45)" : "0 1px 2px rgba(17,19,24,.04), 0 12px 32px rgba(17,19,24,.08)"};
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; font-family: var(--body); color: var(--ink); background: var(--bg); line-height: 1.65; font-size: 17px; }
img { max-width: 100%; height: auto; display: block; }
a { color: var(--brand-text); }
h1, h2, h3 { font-family: var(--head); font-weight: var(--head-weight); line-height: 1.15; margin: 0 0 .5em; }
h1 { font-size: clamp(2.4rem, 6.4vw, 4.4rem); letter-spacing: -.02em; }
h2 { letter-spacing: -.015em; }
.kicker { display: inline-block; font-size: .78rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--brand-text); margin: 0 0 14px; }
h2 { font-size: clamp(1.7rem, 4vw, 2.5rem); }
h3 { font-size: 1.2rem; }
p { margin: 0 0 1em; }
.wrap { max-width: 1120px; margin: 0 auto; padding: 0 22px; }
.narrow { max-width: 760px; }
.lead { font-size: 1.15rem; color: var(--muted); max-width: 680px; }
.muted { color: var(--muted); }
.s { padding: 96px 0; }
.s:nth-of-type(even):not(.s-hero):not(.s-cta) { background: var(--surface); }

.site-header { position: sticky; top: 0; z-index: 10; background: ${dark ? "rgba(15,14,12,.92)" : "rgba(255,255,255,.92)"}; backdrop-filter: blur(8px); border-bottom: 1px solid ${dark ? "#2a2723" : "#e9e9e9"}; }
.site-header .wrap { display: flex; align-items: center; justify-content: space-between; min-height: 68px; gap: 16px; }
.logo { display: flex; align-items: center; gap: 10px; font-family: var(--head); font-weight: var(--head-weight); font-size: 1.3rem; color: var(--ink); text-decoration: none; }
.logo img { height: 40px; width: auto; }
.nav { display: flex; gap: 22px; }
.nav a { color: var(--ink); text-decoration: none; font-weight: 600; }
.nav a[aria-current="page"], .nav a:hover { color: var(--brand-text); }
.menu-toggle { display: none; background: none; border: 1px solid currentColor; color: var(--ink); border-radius: var(--radius); padding: 6px 10px; font: inherit; }

.btn { display: inline-block; background: var(--brand); color: var(--on-brand); padding: 14px 28px; border-radius: var(--btn-radius); font-weight: 700; text-decoration: none; border: 2px solid var(--brand); cursor: pointer; font: inherit; font-weight: 700; box-shadow: 0 8px 22px color-mix(in srgb, var(--brand) 30%, transparent); transition: transform .2s ease, box-shadow .2s ease, filter .2s ease; }
.btn:hover { filter: brightness(1.06); transform: translateY(-2px); }
.btn-small { padding: 10px 18px; font-size: .95rem; box-shadow: none; }
.btn-ghost { background: transparent; color: inherit; border-color: currentColor; }
.btn-light { background: var(--on-brand); color: var(--brand); border-color: var(--on-brand); }
.btn-wa { background: #1fa855; border-color: #1fa855; color: #fff; margin-top: 12px; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
.text-link { font-weight: 700; }

.s-hero { padding: 120px 0; text-align: center; }
.s-hero .lead { margin: 0 auto; }
.s-hero .actions { justify-content: center; }
${heroCss(p)}
.split { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
.rounded { border-radius: var(--radius); box-shadow: 0 20px 50px rgba(0,0,0,.15); }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; margin-top: 36px; }
.card { background: var(--bg); border: 1px solid var(--line); border-radius: var(--radius); padding: 26px; box-shadow: var(--shadow); transition: transform .25s ease, box-shadow .25s ease; }
.card:hover { transform: translateY(-4px); }
.s:nth-of-type(odd) .card { background: var(--surface); }
.card-img { margin: -26px -26px 18px; width: calc(100% + 52px); max-width: none; border-radius: var(--radius) var(--radius) 0 0; aspect-ratio: 3/2; object-fit: cover; }
.icon { width: 40px; height: 40px; fill: var(--brand-text); margin-bottom: 12px; }
.price { font-weight: 800; color: var(--brand-text); }
.menu-cat { margin-top: 36px; }
.menu-list { list-style: none; padding: 0; margin: 0; }
.menu-list li { display: flex; justify-content: space-between; gap: 16px; padding: 14px 0; border-bottom: 1px dashed ${dark ? "#3a362f" : "#d9d4c9"}; }
.menu-list span { display: block; color: var(--muted); font-size: .95rem; }
.menu-list b { color: var(--brand-text); white-space: nowrap; }
.plan { display: flex; flex-direction: column; }
.plan .btn { margin-top: auto; text-align: center; }
.plan.featured { border: 2px solid var(--brand); transform: translateY(-6px); }
.plan-price { font-size: 2rem; font-weight: 800; }
.plan-price small { font-size: .9rem; color: var(--muted); font-weight: 400; }
.ticks { list-style: none; padding: 0; margin: 0 0 20px; }
.ticks li { display: flex; gap: 8px; align-items: flex-start; padding: 4px 0; }
.ticks .icon { width: 20px; height: 20px; margin: 3px 0 0; flex: none; }
.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; margin-top: 30px; }
.gallery figure { margin: 0; }
.gallery img { border-radius: var(--radius); aspect-ratio: 4/3; object-fit: cover; width: 100%; }
.gallery figcaption { font-size: .9rem; color: var(--muted); margin-top: 6px; }
.quote { margin: 0; }
.quote p { font-size: 1.1rem; font-style: italic; }
.quote footer span { display: block; color: var(--muted); font-size: .9rem; }
.person { text-align: center; }
.avatar { width: 120px; height: 120px; border-radius: 50%; object-fit: cover; margin: 0 auto 14px; }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 24px; text-align: center; }
.stats b { display: block; font-family: var(--head); font-size: 2.6rem; color: var(--brand-text); }
.stats span { color: var(--muted); }
.steps { list-style: none; counter-reset: step; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 24px; margin-top: 30px; }
.steps li { counter-increment: step; position: relative; padding-top: 56px; }
.steps li::before { content: counter(step); position: absolute; top: 0; left: 0; width: 42px; height: 42px; border-radius: 50%; background: var(--brand); color: var(--on-brand); display: grid; place-items: center; font-weight: 800; }
.timeline { list-style: none; padding: 0; margin: 30px 0 0; }
.timeline li { display: grid; grid-template-columns: 120px 1fr; gap: 20px; padding: 18px 0; border-bottom: 1px solid ${dark ? "#2a2723" : "#e6e6e6"}; }
.timeline time { font-weight: 800; color: var(--brand-text); }
.hours { list-style: none; padding: 0; margin: 24px 0 0; }
.hours li { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid ${dark ? "#2a2723" : "#e6e6e6"}; }
details { border-bottom: 1px solid ${dark ? "#2a2723" : "#e6e6e6"}; padding: 16px 0; }
summary { cursor: pointer; font-weight: 700; font-size: 1.05rem; }
details p { margin: 10px 0 0; color: var(--muted); }
.s-cta { background: var(--brand); color: var(--on-brand); padding: 64px 0; }
.s-cta .lead { color: inherit; opacity: .9; }
.cta-inner { display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
.contact-list { list-style: none; padding: 0; margin: 20px 0; }
.contact-list li { display: flex; align-items: center; gap: 12px; padding: 8px 0; }
.contact-list .icon { width: 24px; height: 24px; margin: 0; }
.form { background: var(--surface); padding: 28px; border-radius: var(--radius); }
.form label { display: block; margin-bottom: 14px; font-weight: 600; }
.form input, .form textarea { width: 100%; margin-top: 6px; padding: 12px; border: 1px solid ${dark ? "#3a362f" : "#cfcfcf"}; border-radius: var(--radius); font: inherit; background: var(--bg); color: var(--ink); }
.address { display: flex; gap: 10px; align-items: center; font-weight: 600; }
.address .icon { width: 24px; height: 24px; margin: 0; }
.logos { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 14px 36px; justify-content: center; margin-top: 24px; }
.logos li { font-family: var(--head); font-size: 1.3rem; font-weight: 700; color: var(--muted); }
.showcase-row { display: grid; grid-template-columns: 1.1fr 1fr; gap: 56px; align-items: center; margin-top: 64px; }
.showcase-row.flip > img { order: 2; }
.showcase-row img { aspect-ratio: 4/3; object-fit: cover; width: 100%; }
.products .square { aspect-ratio: 1/1; }
.product { display: flex; flex-direction: column; }
.product .btn { margin-top: auto; align-self: flex-start; }
.product-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.s-highlight { text-align: center; }
.big-line { font-family: var(--head); font-weight: var(--head-weight); font-size: clamp(1.9rem, 4.6vw, 3.2rem); line-height: 1.15; letter-spacing: -.02em; margin: 0 0 18px; }
.highlight-inner .lead { margin: 0 auto; }
.video { position: relative; aspect-ratio: 16/9; border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow); margin-top: 28px; }
.video iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.photo-credit { font-size: .8rem; color: #888; margin-top: 6px; }
/* Gentle fade-up as sections scroll into view. Off for people who prefer less motion. */
.js .reveal { opacity: 0; transform: translateY(26px); transition: opacity .7s ease, transform .7s cubic-bezier(.2,.7,.2,1); }
.js .reveal.in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .js .reveal { opacity: 1; transform: none; transition: none; } .btn, .card { transition: none; } }

.site-footer { background: ${dark ? "#080706" : "#111"}; color: #ccc; padding: 48px 0 32px; }
.site-footer a { color: #fff; }
.footer-grid { display: flex; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
.footer-grid strong { color: #fff; font-family: var(--head); font-size: 1.2rem; }
.footer-grid p { margin: 6px 0; }
.copyright { margin-top: 28px; font-size: .85rem; color: #888; }
.footer-nav { display: flex; flex-direction: column; gap: 6px; }
.footer-nav a { color: #ccc; text-decoration: none; }
.footer-nav a:hover { color: #fff; }
.wa-float { position: fixed; right: 18px; bottom: 18px; background: #1fa855; color: #fff; border-radius: 999px; padding: 12px 18px; font-weight: 700; text-decoration: none; box-shadow: 0 8px 24px rgba(0,0,0,.25); z-index: 20; }

@media (max-width: 800px) {
  body { font-size: 16px; }
  .s { padding: 56px 0; }
  .s-hero { padding: 84px 0; }
  .split, .showcase-row { grid-template-columns: 1fr; gap: 28px; }
  .showcase-row.flip > img { order: 0; }
  .menu-toggle { display: block; }
  .nav { display: none; position: absolute; top: 68px; left: 0; right: 0; flex-direction: column; gap: 0; background: var(--bg); border-bottom: 1px solid ${dark ? "#2a2723" : "#e9e9e9"}; }
  .nav.open { display: flex; }
  .nav a { padding: 14px 22px; }
  .timeline li { grid-template-columns: 1fr; gap: 4px; }
}
`;
}

function heroCss(p) {
  switch (p.heroStyle) {
    case "gradient":
      return `.s-hero { background: linear-gradient(135deg, var(--brand), var(--accent)); color: var(--on-brand); }
.s-hero .lead { color: inherit; opacity: .92; }
.s-hero .btn { background: var(--on-brand); color: var(--brand); border-color: var(--on-brand); }
.s-hero .btn-ghost { background: transparent; color: var(--on-brand); border-color: var(--on-brand); }
.s-hero[data-hero-image] { background: linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)), var(--hero-img) center/cover; color: #fff; }`;
    case "mesh":
      return `.s-hero { position: relative; overflow: hidden; padding: 150px 0 130px; background:
  radial-gradient(60% 70% at 15% 20%, color-mix(in srgb, var(--brand) 38%, transparent), transparent 70%),
  radial-gradient(50% 60% at 85% 30%, color-mix(in srgb, var(--accent) 34%, transparent), transparent 70%),
  radial-gradient(70% 60% at 50% 110%, color-mix(in srgb, var(--brand) 22%, transparent), transparent 70%), var(--bg); }
.s-hero h1 { max-width: 900px; margin-left: auto; margin-right: auto; }
.s-hero .lead { color: var(--muted); }
.s-hero .btn-ghost { color: var(--ink); }
.s-hero[data-hero-image] { background: linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)), var(--hero-img) center/cover; color: #fff; }
.s-hero[data-hero-image] .lead, .s-hero[data-hero-image] .btn-ghost, .s-hero[data-hero-image] .kicker { color: #fff; }`;
    case "split-soft":
      return `.s-hero { background: linear-gradient(90deg, var(--surface) 0 55%, transparent 55%), var(--hero-img, none) right/45% 100% no-repeat, var(--surface); text-align: left; padding: 140px 0; }
.s-hero .hero-inner { max-width: 1120px; }
.s-hero h1, .s-hero .lead { max-width: 560px; }
.s-hero .lead { margin: 0; }
.s-hero .actions { justify-content: flex-start; }
@media (max-width: 800px) { .s-hero { background: var(--surface); padding: 90px 0; } }`;
    case "dark":
      return `.s-hero { background: #0d0d0d; color: #fff; }
.s-hero .lead { color: #d6d6d6; }
.s-hero[data-hero-image] { background: linear-gradient(rgba(0,0,0,.6), rgba(0,0,0,.6)), var(--hero-img) center/cover; }`;
    case "image":
      return `.s-hero { background: linear-gradient(rgba(0,0,0,.5), rgba(0,0,0,.5)), var(--hero-img, none) center/cover, var(--brand); color: #fff; }
.s-hero .lead { color: #f0f0f0; }
.s-hero .btn-ghost { color: #fff; }`;
    default:
      return `.s-hero { background: var(--bg); text-align: left; }
.s-hero .lead { margin: 0; }
.s-hero .actions { justify-content: flex-start; }
.s-hero[data-hero-image] { background: linear-gradient(rgba(255,255,255,.85), rgba(255,255,255,.85)), var(--hero-img) center/cover; }`;
  }
}

const SCRIPT = `// Sections fade up as they scroll into view.
(function () {
  var items = document.querySelectorAll(".s .wrap > h2, .s .wrap > .lead, .s .wrap > .kicker, .card, .gallery figure, .showcase-row, .stats > div, .steps li, .menu-cat, details, .big-line, .video");
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  items.forEach(function (el, i) {
    el.classList.add("reveal");
    el.style.transitionDelay = (i % 4) * 70 + "ms";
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

function pageHtml(site, page) {
  const t = themeFor(site);
  const fontLink = t.preset.fonts.url
    ? `<link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.preset.fonts.url}&display=swap">\n  `
    : "";
  const nav = site.pages
    .map((p) => `<a href="${esc(p.file)}"${p.file === page.file ? ' aria-current="page"' : ""}>${esc(p.title)}</a>`)
    .join("\n        ");
  const logo = site.logo ? `<img src="images/logo.png" alt="${esc(site.name)} logo">` : "";
  const c = site.contact || {};
  const wa = whatsappLink(site);
  const title = page.file === "index.html" ? `${site.name}${site.tagline ? ` | ${site.tagline}` : ""}` : `${page.title} | ${site.name}`;
  const description = site.tagline || site.description || "";
  return `<!DOCTYPE html>
<html lang="${esc(site.lang || "en")}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${fontLink}<link rel="stylesheet" href="styles.css">
  <script>document.documentElement.classList.add("js")</script>
</head>
<body>
  <header class="site-header">
    <div class="wrap">
      <a class="logo" href="index.html">${logo}<span>${esc(site.name)}</span></a>
      <button class="menu-toggle" aria-expanded="false" aria-label="Open menu">Menu</button>
      <nav class="nav">
        ${nav}
      </nav>
    </div>
  </header>
  <main>
${(() => {
    const ids = sectionIds(page.sections);
    return page.sections.map((s, i) => renderSection(s, i, site, ids[i])).join("\n");
  })()}
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div><strong>${esc(site.name)}</strong>${site.tagline ? `<p>${esc(site.tagline)}</p>` : ""}</div>
        <div>
          ${c.phone ? `<p><a href="tel:${esc(digits(c.phone))}">${esc(c.phone)}</a></p>` : ""}
          ${c.email ? `<p><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>` : ""}
          ${c.address ? `<p>${esc(c.address)}</p>` : ""}
        </div>
        ${site.pages.length > 1 ? `<nav class="footer-nav">${site.pages.map((p) => `<a href="${esc(p.file)}">${esc(p.title)}</a>`).join("")}</nav>` : ""}
      </div>
      <p class="copyright">&copy; ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.${usesPexels(site) ? ` Photos from <a href="https://www.pexels.com" target="_blank" rel="noopener">Pexels</a>.` : ""}${unsplashCredit(site)}</p>
    </div>
  </footer>
  ${wa ? `<a class="wa-float" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">WhatsApp</a>` : ""}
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
  for (const page of site.pages) files[page.file] = pageHtml(site, page);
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
    'Images: a specific 2 to 4 word English search phrase for a stock photo that fits this business (for example "jollof rice plate", "hair salon interior", "smiling african student"), or "photo:1", "photo:2"... to use the owner\'s uploaded photos when the request says photos were uploaded.',
    'Links: a page file like "menu.html", "#contact", "https://...", "mailto:...", "tel:...", or the words "whatsapp", "call" or "email" to use the contact details.',
  ].join("\n");
}
