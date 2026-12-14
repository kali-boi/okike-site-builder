// Practice model for the plan -> build -> edit flow. Works offline and returns the
// same JSON shapes a real model would, so the whole app can be tried with no key.
import { PRESET_IDS } from "../../public/shared/kit.js";

const COLORS = {
  green: "#1f8a4c", blue: "#1f5fbf", red: "#c0392b", purple: "#6c3fb5", orange: "#d9711c",
  gold: "#b8860b", black: "#222222", pink: "#c2185b", teal: "#0f7c7c", brown: "#7a4a24",
  navy: "#1b2a4a", yellow: "#c99a06",
};

// Business kinds the practice model knows, with sensible pages and looks.
const KINDS = [
  {
    match: /restaurant|food|kitchen|cafe|café|bakery|catering|suya|chop|bar\b|grill/i,
    type: "Restaurant",
    preset: "warm",
    colors: { brand: "#b5482a", accent: "#e0a43b" },
    tone: "Warm and appetising",
    pages: [
      { title: "Home", sections: ["hero", "features", "menu", "testimonials", "cta"] },
      { title: "Menu", sections: ["menu", "hours"] },
      { title: "Contact", sections: ["contact", "location", "hours"] },
    ],
  },
  {
    match: /salon|barber|hair|beauty|spa|nail|makeup|lash/i,
    type: "Beauty salon",
    preset: "elegant",
    colors: { brand: "#9b4d7a", accent: "#d8a7b1" },
    tone: "Elegant and welcoming",
    pages: [
      { title: "Home", sections: ["hero-split", "services", "gallery", "testimonials", "cta"] },
      { title: "Prices", sections: ["pricing", "faq"] },
      { title: "Contact", sections: ["contact", "hours", "location"] },
    ],
  },
  {
    match: /portfolio|photograph|designer|developer|freelanc|artist|resume|cv\b/i,
    type: "Portfolio",
    preset: "minimal",
    colors: { brand: "#222222", accent: "#3d7eff" },
    tone: "Confident and simple",
    pages: [
      { title: "Home", sections: ["hero", "projects", "about", "cta"] },
      { title: "Work", sections: ["projects", "testimonials"] },
      { title: "Contact", sections: ["contact"] },
    ],
  },
  {
    match: /church|ministry|wedding|conference|event|concert|festival|summit/i,
    type: "Event or community",
    preset: "classic",
    colors: { brand: "#2d4a7a", accent: "#c9a227" },
    tone: "Warm and inviting",
    pages: [
      { title: "Home", sections: ["hero", "about", "schedule", "cta"] },
      { title: "About", sections: ["about", "team"] },
      { title: "Contact", sections: ["contact", "location"] },
    ],
  },
  {
    match: /school|tutor|class|course|academy|lesson|training/i,
    type: "School or training",
    preset: "modern",
    colors: { brand: "#1f5fbf", accent: "#f2a93b" },
    tone: "Friendly and trustworthy",
    pages: [
      { title: "Home", sections: ["hero", "features", "steps", "testimonials", "cta"] },
      { title: "Courses", sections: ["services", "pricing", "faq"] },
      { title: "Contact", sections: ["contact", "location"] },
    ],
  },
  {
    match: /shop|store|boutique|fashion|clothing|shoes|sell/i,
    type: "Shop",
    preset: "bold",
    colors: { brand: "#111111", accent: "#e4572e" },
    tone: "Bold and stylish",
    pages: [
      { title: "Home", sections: ["hero", "services", "gallery", "testimonials", "cta"] },
      { title: "About", sections: ["about", "faq"] },
      { title: "Contact", sections: ["contact", "hours"] },
    ],
  },
];

const DEFAULT_KIND = {
  type: "Small business",
  preset: "modern",
  colors: { brand: "#0f7c7c", accent: "#f2a93b" },
  tone: "Friendly and professional",
  pages: [
    { title: "Home", sections: ["hero", "features", "about", "testimonials", "cta"] },
    { title: "Services", sections: ["services", "steps", "faq"] },
    { title: "Contact", sections: ["contact", "location"] },
  ],
};

function pickName(prompt) {
  const quoted = prompt.match(/["“]([^"”]{2,40})["”]/);
  if (quoted) return quoted[1].trim();
  const called = prompt.match(/(?:called|named)\s+([A-Z][\w&' -]{1,40}?)(?:[,.]|\s+(?:in|for|that|which|with|and)\b|$)/);
  if (called) return called[1].trim();
  return "";
}

function pickColor(text) {
  const lower = text.toLowerCase();
  const name = Object.keys(COLORS).find((c) => new RegExp(`\\b${c}\\b`).test(lower));
  return name ? COLORS[name] : null;
}

function pickPreset(text) {
  const lower = text.toLowerCase();
  return PRESET_IDS.find((p) => new RegExp(`\\b${p}(er)?\\b`).test(lower)) || null;
}

function pickContact(prompt) {
  const contact = {};
  const email = prompt.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  if (email) contact.email = email[0];
  const phone = prompt.match(/(?:\+?\d[\d\s-]{8,}\d)/);
  if (phone) {
    contact.phone = phone[0].trim();
    if (/whatsapp/i.test(prompt)) contact.whatsapp = phone[0].replace(/[^\d+]/g, "");
  }
  const place = prompt.match(/\bin ([A-Z][a-zA-Z]+(?:,? [A-Z][a-zA-Z]+)?)/);
  if (place) contact.address = place[1];
  return contact;
}

export function mockPlan(prompt) {
  const kind = KINDS.find((k) => k.match.test(prompt)) || DEFAULT_KIND;
  const name = pickName(prompt);
  const brand = pickColor(prompt);
  const onePage = /one[- ]page|single page|landing page/i.test(prompt);
  let pages = kind.pages.map((p) => ({ ...p, sections: [...p.sections] }));
  if (onePage) {
    const all = [];
    for (const p of pages) for (const s of p.sections) if (!all.includes(s)) all.push(s);
    pages = [{ title: "Home", sections: [...all.filter((s) => s !== "contact" && s !== "cta"), "contact"] }];
  }
  pages[0].file = "index.html";
  return {
    name: name || "My Business",
    type: kind.type,
    summary: `A ${pages.length > 1 ? `${pages.length}-page` : "one-page"} website for ${name || "the business"} that tells visitors what it offers and makes it easy to get in touch.`,
    audience: "Local customers looking on their phones",
    tone: kind.tone,
    preset: pickPreset(prompt) || kind.preset,
    colors: { brand: brand || kind.colors.brand, accent: kind.colors.accent },
    contact: pickContact(prompt),
    pages,
    question: name ? "" : "What's the name of the business?",
  };
}

// Sample copy for each section type. Real models write copy for the business itself.
function sampleSection(type, plan, photo) {
  const name = plan.name || "My Business";
  const contactLink = plan.pages.some((p) => p.sections.includes("contact")) ? "#contact" : "call";
  const wa = plan.contact?.whatsapp ? "whatsapp" : contactLink;
  switch (type) {
    case "hero":
      return { type, heading: `Welcome to ${name}`, text: plan.summary || "[A short line about what you do and who you serve.]", button: { label: plan.contact?.whatsapp ? "Chat on WhatsApp" : "Get in touch", link: wa }, button2: { label: "Learn more", link: "#about" }, image: photo(0) || `${plan.type || "business"}`, kicker: plan.type ? String(plan.type).split(" ").slice(0, 3).join(" ") : "" };
    case "hero-split":
      return { type, heading: `${name}`, text: plan.summary || "[A short line about what you do.]", button: { label: "Book now", link: wa }, image: photo(0) || plan.type || "studio" };
    case "about":
      return { type, heading: `About ${name}`, text: "[Share your story: when you started, what you do and who you serve.]\n\n[What makes you different from others nearby.]", image: photo(1) || "team" };
    case "features":
      return { type, heading: `Why people choose ${name}`, items: [
        { title: "Quality you can trust", text: "[Describe your main strength.]", icon: "shield" },
        { title: "Friendly service", text: "[Say how you treat customers.]", icon: "heart" },
        { title: "Fast and reliable", text: "[Say how quickly you deliver.]", icon: "bolt" },
      ] };
    case "services":
      return { type, heading: "What we offer", items: [
        { title: "[Service one]", text: "[A sentence about it.]", price: "[Price]", image: photo(2) || "service" },
        { title: "[Service two]", text: "[A sentence about it.]", price: "[Price]", image: photo(3) || "work" },
        { title: "[Service three]", text: "[A sentence about it.]", price: "[Price]", image: photo(4) || "craft" },
      ] };
    case "menu":
      return { type, heading: "Our menu", text: "Prices are for one portion.", categories: [
        { name: "Mains", items: [{ name: "[Dish name]", description: "[What's in it]", price: "[Price]" }, { name: "[Dish name]", description: "[What's in it]", price: "[Price]" }] },
        { name: "Drinks", items: [{ name: "[Drink]", description: "", price: "[Price]" }] },
      ] };
    case "pricing":
      return { type, heading: "Prices", plans: [
        { name: "Basic", price: "[Price]", period: "", features: ["[What's included]", "[What's included]"], button: { label: "Choose Basic", link: wa } },
        { name: "Standard", price: "[Price]", period: "", features: ["[What's included]", "[What's included]", "[Extra]"], button: { label: "Choose Standard", link: wa }, featured: true },
        { name: "Premium", price: "[Price]", period: "", features: ["[Everything in Standard]", "[Extra]"], button: { label: "Choose Premium", link: wa } },
      ] };
    case "gallery":
      return { type, heading: "Gallery", images: [0, 1, 2, 3, 4, 5].map((i) => ({ image: photo(i) || `${(plan.type || "work").split(" ")[0]}${i + 1}`, caption: "" })) };
    case "testimonials":
      return { type, heading: "What customers say", items: [
        { quote: "[Customer review]", name: "[Customer name]", role: "" },
        { quote: "[Customer review]", name: "[Customer name]", role: "" },
      ] };
    case "team":
      return { type, heading: "Meet the team", items: [{ name: "[Name]", role: "[Role]", bio: "", image: "person" }, { name: "[Name]", role: "[Role]", bio: "", image: "portrait" }] };
    case "stats":
      return { type, items: [{ value: "[Number]", label: "Happy customers" }, { value: "[Number]", label: "Years in business" }] };
    case "steps":
      return { type, heading: "How it works", items: [{ title: "Get in touch", text: "Send us a message or call." }, { title: "We agree the details", text: "[What happens next.]" }, { title: "Enjoy the result", text: "[What the customer gets.]" }] };
    case "projects":
      return { type, heading: "Recent work", items: [1, 2, 3].map((i) => ({ title: `[Project ${i}]`, text: "[One line about it.]", image: photo(i - 1) || `project${i}` })) };
    case "schedule":
      return { type, heading: "Programme", items: [{ time: "[Time]", title: "[What happens]", text: "" }, { time: "[Time]", title: "[What happens]", text: "" }] };
    case "hours":
      return { type, heading: "Opening hours", items: [{ day: "Monday to Friday", time: "[Hours]" }, { day: "Saturday", time: "[Hours]" }, { day: "Sunday", time: "[Hours]" }] };
    case "faq":
      return { type, heading: "Questions", items: [{ question: "How do I book?", answer: "[Explain how to book or order.]" }, { question: "Where are you?", answer: "[Your area.]" }] };
    case "cta":
      return { type, heading: "Ready when you are", text: "[One line inviting visitors to act.]", button: { label: plan.contact?.whatsapp ? "Message us on WhatsApp" : "Contact us", link: wa } };
    case "contact":
      return { type, heading: "Contact us", text: "We usually reply the same day.", form: true };
    case "location":
      return { type, heading: "Find us", text: "", address: plan.contact?.address || "[Your address]" };
    case "logos":
      return { type, heading: "Trusted by", items: [{ name: "[Partner]" }, { name: "[Partner]" }] };
    case "showcase":
      return { type, kicker: "What we do", heading: `Inside ${name}`, items: [
        { title: "[Your main offer]", text: "[Two or three sentences on why people love it.]", image: photo(1) || `${plan.type || "business"} work` },
        { title: "[Your second offer]", text: "[Two or three sentences about it.]", image: photo(2) || `${plan.type || "business"} customers` },
      ] };
    case "products":
      return { type, heading: "Shop", text: "Message us to order.", items: [1, 2, 3].map((i) => ({ name: `[Product ${i}]`, description: "[One line about it.]", price: "[Price]", image: photo(i - 1) || `${plan.type || "product"} product`, button: { label: plan.contact?.whatsapp ? "Order on WhatsApp" : "Enquire", link: wa } })) };
    case "highlight":
      return { type, heading: "[One bold line about what you stand for.]", text: "[A short line under it.]" };
    case "video":
      return { type, heading: "Watch", text: "", url: "" };
    default:
      return { type: "text", heading: "[Heading]", text: "[Text]" };
  }
}

export function mockBuild(plan, photos = 0) {
  const photo = (i) => (photos > 0 ? `photo:${(i % photos) + 1}` : "");
  return {
    name: plan.name || "My Business",
    tagline: plan.type || "",
    description: plan.summary || "",
    preset: plan.preset,
    colors: plan.colors || {},
    contact: plan.contact || {},
    pages: (plan.pages || []).map((p) => ({ title: p.title, file: p.file, sections: (p.sections || []).map((t) => sampleSection(typeof t === "string" ? t : t.type, plan, photo)) })),
  };
}

const ADDABLE = ["faq", "testimonials", "gallery", "pricing", "team", "stats", "steps", "hours", "location", "menu", "services", "projects", "schedule", "cta", "features", "logos", "showcase", "products", "highlight", "video"];

export function mockEditSite(site, change, photos = 0) {
  const out = JSON.parse(JSON.stringify(site));
  const lower = change.toLowerCase();
  let did = false;
  const color = pickColor(change);
  if (color) {
    out.colors = { ...(out.colors || {}), brand: color };
    did = true;
  }
  const preset = pickPreset(change);
  if (preset) {
    out.preset = preset;
    did = true;
  }
  const add = ADDABLE.find((t) => lower.includes(t) || lower.includes(t.replace(/s$/, "")));
  if (/\badd\b/.test(lower) && add) {
    const plan = { name: out.name, summary: out.description, contact: out.contact, pages: out.pages.map((p) => ({ sections: p.sections.map((s) => s.type) })) };
    const home = out.pages[0];
    const at = Math.max(0, home.sections.findIndex((s) => s.type === "contact" || s.type === "cta"));
    home.sections.splice(at || home.sections.length, 0, sampleSection(add, plan, (i) => (photos ? `photo:${(i % photos) + 1}` : "")));
    did = true;
  }
  if (!did) {
    const hero = out.pages[0]?.sections.find((s) => s.type.startsWith("hero"));
    if (hero) hero.text = change.slice(0, 200);
  }
  return out;
}

export function mockSection(section, change) {
  const out = JSON.parse(JSON.stringify(section));
  const lower = change.toLowerCase();
  const heading = change.match(/(?:heading|title)\s+(?:to|say|saying)\s+["“]?([^"”]+)["”]?/i);
  // Look requests change only the look, the same way a real model is told to.
  const tone = /dark|black/.test(lower) ? "dark" : /gradient/.test(lower) ? "gradient" : /colou?r|brand|stand out|style|bold/.test(lower) ? "brand" : /soft|subtle/.test(lower) ? "soft" : /light|white/.test(lower) ? "light" : "";
  if (heading) {
    out.heading = heading[1].trim();
    return { say: `I changed the heading to "${out.heading}".`, section: out };
  }
  if (/shorter|short/.test(lower) && out.text) {
    out.text = out.text.split(/(?<=[.!?])\s/)[0];
    return { say: "I made the text shorter.", section: out };
  }
  if (tone) {
    out.tone = tone;
    if (/space|room/.test(lower)) out.spacing = "roomy";
    return { say: `I gave the section a ${tone} background and kept its words.`, section: out };
  }
  if (/^(write|add|fill)/.test(lower) || !out.text) out.text = change.slice(0, 300);
  return { say: "I rewrote the section's text.", section: out };
}

// Reads the message the server builds (see buildJsonMessages) and returns the JSON reply.
// Practice chat: decide what to do from simple word rules.
export function mockChat(stage, latest, talk) {
  const text = latest.trim();
  const lower = text.toLowerCase();
  const none = { brief: "", instruction: "", style: {} };
  if (stage === "describe") {
    const said = talk.split("\n").filter((l) => l.startsWith("Owner: ")).map((l) => l.slice(7));
    const owner = [...said, text].join(" ").trim();
    if (owner.split(/\s+/).length < 5 && !/website|site|page|shop|restaurant|salon|portfolio|church|school/.test(owner.toLowerCase()))
      return { ...none, reply: "Happy to help. What's the website for, and who should visit it?", action: "ask" };
    return { ...none, reply: "Got it. I'll sketch a plan with the pages and sections, and you can change anything before I build.", action: "plan", brief: owner };
  }
  if (stage === "plan") {
    if (/\b(build|go|good|great|perfect|yes|ok|okay|looks)\b/.test(lower) && text.split(/\s+/).length < 8)
      return { ...none, reply: "Great, building your site now. This can take a minute on the free models.", action: "build" };
    const color = pickColor(text);
    const preset = pickPreset(text);
    if ((color || preset) && !/\badd\b|page|section|text|heading/.test(lower))
      return { ...none, reply: `Done, I've changed the ${preset ? "look" : "colour"} in the plan.`, action: "style", style: { preset: preset || "", brand: color || "", accent: "" } };
    return { ...none, reply: "Sure, I'll update the plan with that.", action: "plan", brief: text };
  }
  if (/\?$/.test(text) && !/\b(can you|could you|please|add|change|make)\b/.test(lower))
    return { ...none, reply: "Good question. Press Select and click any part of the page to change just that part, or just tell me what to change.", action: "none" };
  const color = pickColor(text);
  const preset = pickPreset(text);
  if ((color || preset) && !/\badd\b|page|section|text|heading/.test(lower))
    return { ...none, reply: `Done, I've changed the ${preset ? "look" : "colour"}.`, action: "style", style: { preset: preset || "", brand: color || "", accent: "" } };
  return { ...none, reply: "On it. I'll make that change now.", action: "edit", instruction: text };
}

export function mockPage(plan, page, request, photos = 0) {
  const photo = (i) => (photos > 0 ? `photo:${(i % photos) + 1}` : "");
  const full = { ...plan, pages: (plan.pages || []).map((p) => ({ ...p, sections: p.file === page.file ? page.sections : p.sections || ["contact"] })) };
  const out = { title: page.title, file: page.file, sections: (page.sections || []).map((t) => sampleSection(typeof t === "string" ? t : t.type, full, photo)) };
  if (page.file === "index.html") {
    out.tagline = plan.type || "";
    out.description = plan.summary || "";
  }
  if (page.note) {
    const first = out.sections.find((s) => "text" in s);
    if (first) first.text = String(page.note).slice(0, 200);
  }
  return out;
}

export function mockEditPlan(site, change) {
  const lower = change.toLowerCase();
  const out = { name: "", preset: "", colors: {}, contact: {}, changes: [] };
  const color = pickColor(change);
  const preset = pickPreset(change);
  if (color) out.colors.brand = color;
  if (preset) out.preset = preset;
  const pages = site.pages || [];
  const addPage = change.match(/\badd (?:an? )?([a-z]+) page\b/i);
  const removePage = change.match(/\bremove (?:the )?([a-z]+) page\b/i);
  if (addPage) {
    const word = addPage[1].toLowerCase();
    const type = ADDABLE.find((t) => t === word || t.replace(/s$/, "") === word) || "services";
    out.changes.push({ action: "add", file: `${word}.html`, title: word[0].toUpperCase() + word.slice(1), sections: [type, "cta"], note: "" });
  } else if (removePage) {
    const hit = pages.find((p) => p.file !== "index.html" && (p.title || "").toLowerCase().startsWith(removePage[1].toLowerCase()));
    if (hit) out.changes.push({ action: "remove", file: hit.file, title: hit.title, sections: [], note: "" });
  } else if (!color && !preset) {
    out.changes.push({ action: "edit", file: pages[0]?.file || "index.html", title: pages[0]?.title || "Home", sections: [], note: change });
  } else if (/\badd\b|section|text|heading/.test(lower)) {
    out.changes.push({ action: "edit", file: pages[0]?.file || "index.html", title: pages[0]?.title || "Home", sections: [], note: change });
  }
  return out;
}

export function mockEditPage(site, page, change, photos = 0) {
  const one = mockEditSite({ ...site, pages: [page] }, change, photos);
  return one.pages[0];
}

export function mockJsonReply(content, messages = []) {
  const mode = content.match(/^### MODE: ([\w-]+)/)?.[1];
  const photos = Number(content.match(/uploaded (\d+) photo/)?.[1] || 0);
  const grab = (label, next) => {
    const m = content.match(new RegExp(`${label}:\\n([\\s\\S]*?)(?:\\n\\n${next}:|$)`));
    return m ? m[1] : "";
  };
  const json = (text) => {
    try {
      return JSON.parse(text);
    } catch {
      return {};
    }
  };
  if (mode === "plan") return mockPlan(grab("Website request", "\\0"));
  if (mode === "chat") {
    const stage = content.match(/^Stage: (\w+)/m)?.[1] || "describe";
    const talk = messages
      .slice(0, -1)
      .map((m) => {
        if (m.role === "user") return `Owner: ${m.content}`;
        try {
          return `You: ${JSON.parse(m.content).reply || ""}`;
        } catch {
          return `You: ${m.content}`;
        }
      })
      .join("\n");
    return mockChat(stage, content.split("Latest message:\n")[1] || "", talk);
  }
  if (mode === "build") {
    const planText = content.split("Approved plan:\n")[1]?.split("\nThe owner uploaded")[0] || "{}";
    return mockBuild(json(planText), photos);
  }
  if (mode === "edit-site") {
    const site = json(grab("Current site", "Change requested"));
    const change = (content.split("Change requested:\n")[1] || "").split("\nThe owner uploaded")[0];
    return mockEditSite(site, change, photos);
  }
  if (mode === "page") {
    const plan = json(grab("Site plan", "Write this page"));
    const page = json((content.split("Write this page:\n")[1] || "{}").split("\nThe owner uploaded")[0]);
    return mockPage(plan, page, grab("Original request", "Site plan"), photos);
  }
  if (mode === "edit-plan") {
    const site = json(grab("Site outline", "Change requested"));
    const change = (content.split("Change requested:\n")[1] || "").split("\nThe owner uploaded")[0];
    return mockEditPlan(site, change);
  }
  if (mode === "edit-page") {
    const site = json(grab("Site context", "Current page"));
    const page = json(grab("Current page", "Change requested"));
    const change = (content.split("Change requested:\n")[1] || "").split("\nThe owner uploaded")[0];
    return mockEditPage(site, page, change, photos);
  }
  if (mode === "section") {
    const section = json(grab("Current section", "Change requested"));
    const change = (content.split("Change requested:\n")[1] || "").split("\nThe owner uploaded")[0];
    return mockSection(section, change);
  }
  return null;
}
