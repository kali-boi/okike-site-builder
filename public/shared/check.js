// Auto-check: runs after every build or change.
// For design-kit sites it fixes problems itself; for older hand-written sites it reports them.
import { PRESETS, contrast, readableOn, hexToRgb, textOn, safeLink, sectionIds } from "./kit.js";

// Fixes a normalised site in place where it can. Returns { site, fixed: [...], notes: [...] }.
export function autoFixSite(input) {
  const site = structuredClone(input);
  const fixed = [];
  const notes = [];
  const files = new Set(site.pages.map((p) => p.file));
  const preset = PRESETS[site.preset] || PRESETS.modern;

  // 1. Links to pages that don't exist.
  const anchorsOn = (page) => new Set(sectionIds(page.sections));
  const fixLink = (holder, key, where, page) => {
    const b = holder?.[key];
    if (!b || !b.link) return;
    const href = safeLink(b.link, site);
    const file = href.split("#")[0];
    if (/^#[\w-]+$/.test(href) && !anchorsOn(page).has(href.slice(1))) {
      const type = href.slice(1).replace(/-\d+$/, "");
      const other = site.pages.find((p) => p !== page && anchorsOn(p).has(type));
      if (other) {
        b.link = other.file === "index.html" ? `index.html#${type}` : other.file;
        fixed.push(`The "${b.label}" button in ${where} pointed to a section on another page; it now goes to ${other.title}.`);
      }
    } else if (/\.html$/.test(file) && !files.has(file)) {
      const target = guessPage(site, file);
      fixed.push(`The "${b.label}" button in ${where} pointed to a missing page; it now goes to ${target}.`);
      b.link = target;
    } else if (href === "#" && !/^#/.test(b.link)) {
      const target = guessPage(site, b.link);
      fixed.push(`The "${b.label}" button in ${where} had an unusable link; it now goes to ${target}.`);
      b.link = target;
    }
  };
  for (const page of site.pages) {
    page.sections.forEach((s, i) => {
      const where = `${page.title} (section ${i + 1})`;
      fixLink(s, "button", where, page);
      fixLink(s, "button2", where, page);
      for (const p of s.plans || []) fixLink(p, "button", where, page);
    });
  }

  // 2. Empty pages.
  for (const page of site.pages) {
    if (!page.sections.length) {
      page.sections.push({ type: "text", heading: page.title, text: "[Add the content for this page.]" });
      fixed.push(`${page.title} was empty, so I added a placeholder block to fill in.`);
    }
  }

  // 3. Home page should open with a banner.
  const home = site.pages[0];
  if (!["hero", "hero-split"].includes(home.sections[0]?.type)) {
    home.sections.unshift({ type: "hero", heading: site.name, text: site.tagline || "", button: { label: "Get in touch", link: "#contact" } });
    fixed.push("The home page had no opening banner, so I added one.");
  }

  // 4. Hard-to-read colours.
  if (hexToRgb(site.colors.brand)) {
    const onBg = contrast(site.colors.brand, preset.bg);
    if (onBg < 3) {
      const better = readableOn(site.colors.brand, preset.bg, 3);
      fixed.push(`The main colour was hard to read on the background, so I adjusted it to ${better}.`);
      site.colors.brand = better;
    }
    const onBtn = contrast(textOn(site.colors.brand), site.colors.brand);
    if (onBtn < 4.5) notes.push("Button text on the main colour is a little faint. A darker or brighter main colour will read better.");
  }

  // 5. Contact links that can't work.
  const usesWa = JSON.stringify(site.pages).includes('"whatsapp"');
  if (usesWa && !site.contact.whatsapp) notes.push("Some buttons say WhatsApp, but no WhatsApp number is set yet. Add one under Style & details.");
  const hasContact = site.pages.some((p) => p.sections.some((s) => s.type === "contact"));
  if (hasContact && !site.contact.phone && !site.contact.email && !site.contact.whatsapp) {
    notes.push("The contact section has no phone, email or WhatsApp yet. Add them under Style & details.");
  }

  // 6. Placeholders left to fill in.
  const placeholders = new Set((JSON.stringify(site.pages).match(/\[[^\]\n"]{3,60}\]/g) || []).slice(0, 6));
  if (placeholders.size) notes.push(`Fill in: ${[...placeholders].join(", ")}.`);

  return { site, fixed, notes };
}

function guessPage(site, hint) {
  const h = String(hint || "").toLowerCase().replace(/\.html$/, "");
  const match = site.pages.find((p) => h && (p.file.includes(h) || p.title.toLowerCase().includes(h)));
  if (match) return match.file;
  const contactPage = site.pages.find((p) => p.sections.some((s) => s.type === "contact"));
  if (contactPage) return contactPage.file === "index.html" ? "index.html#contact" : contactPage.file;
  return "index.html";
}

// Report-only check for older sites made of raw HTML files.
export function checkFiles(files) {
  const notes = [];
  const pages = Object.keys(files).filter((f) => f.endsWith(".html"));
  for (const page of pages) {
    const html = files[page];
    for (const m of html.matchAll(/href=["']([^"'#?]+\.html)/gi)) {
      const target = m[1].replace(/^\.?\//, "").toLowerCase();
      if (!files[target]) notes.push(`${page} links to ${target}, which doesn't exist.`);
    }
    const noAlt = (html.match(/<img\b(?![^>]*\balt=)[^>]*>/gi) || []).length;
    if (noAlt) notes.push(`${page} has ${noAlt} image${noAlt > 1 ? "s" : ""} without a description (alt text).`);
    if (!/<title>[^<]+<\/title>/i.test(html)) notes.push(`${page} has no page title.`);
  }
  return [...new Set(notes)].slice(0, 12);
}

// Swap "photo:N" for a stock-photo topic when the owner hasn't uploaded that many photos,
// so no image is ever broken. Returns a new site.
export function fixPhotoRefs(site, count) {
  const walk = (v) => {
    if (typeof v === "string") {
      const m = v.match(/^photo:(\d+)$/);
      return m && Number(m[1]) > count ? `photo${m[1]}` : v;
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(site);
}

// Put the owner's photos into image slots that still use stock photos, in order.
export function usePhotos(site, count) {
  if (!count) return site;
  let n = 0;
  const next = () => `photo:${(n++ % count) + 1}`;
  const out = structuredClone(site);
  for (const page of out.pages) {
    for (const s of page.sections) {
      if ("image" in s && !String(s.image).startsWith("photo:")) s.image = next();
      for (const list of [s.items, s.images]) {
        if (!Array.isArray(list)) continue;
        for (const it of list) if (it && "image" in it && !String(it.image).startsWith("photo:")) it.image = next();
      }
    }
  }
  return out;
}
