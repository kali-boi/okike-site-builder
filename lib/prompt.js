import { catalogueText } from "../public/shared/kit.js";
// What we tell the AI. Kept in one place so it's easy to tune.

export const MAX_PROMPT_CHARS = 4000;
export const MAX_PROJECT_CHARS = 120000;

export const SYSTEM_PROMPT = `You are an expert web designer and front-end developer. You build complete, polished, static websites from a short description.

Rules for every site:
- Plain HTML, CSS and JavaScript only. No frameworks, no build step, no npm.
- Always include index.html. Put shared styles in styles.css and any script in script.js. Add more pages (for example about.html, contact.html) only when the description calls for them. Every page links styles.css and uses the same header and footer.
- Use relative links between pages (href="about.html").
- Mobile first and responsive. Accessible: semantic tags, alt text, good contrast, labels on form fields.
- Write real, specific copy for this business. No lorem ipsum. Keep it believable; don't invent awards, prices, or reviews unless the user gave them. Use clear placeholders like "[Your phone number]" for details you don't know.
- Images: use https://picsum.photos/seed/<one-word-topic>/<width>/<height> or inline SVG. Google Fonts links are fine.
- Contact forms: no backend exists, so use a mailto: link or a form with action="#" and a note to connect a form service later. A WhatsApp link (https://wa.me/<number>) is welcome if the user gave a number.
- No external scripts except Google Fonts.

Reply format. Follow it exactly, with no other text and no markdown code fences:
First line: one short sentence describing what you built or changed.
Then each file like this:
<<<FILE index.html>>>
(full file content)
<<<END FILE>>>`;

export const EDIT_RULES = `You are editing an existing site. The current files are below.
Return ONLY the files you change or add, each in full (never partial snippets). Files you don't return stay as they are.
To remove a page, write <<<DELETE page.html>>> on its own line.
If you add or remove a page, also update the navigation on every page that has it.`;

export function buildMessages({ mode, prompt, files }) {
  if (mode === "edit") {
    const current = Object.entries(files || {})
      .map(([path, content]) => `<<<FILE ${path}>>>\n${content}\n<<<END FILE>>>`)
      .join("\n");
    return {
      system: `${SYSTEM_PROMPT}\n\n${EDIT_RULES}`,
      messages: [{ role: "user", content: `Current site:\n${current}\n\nChange requested:\n${prompt}` }],
    };
  }
  return {
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: `Build this website:\n${prompt}` }],
  };
}

// ---------------------------------------------------------------------------
// New flow: plan -> build with the design kit -> edit site or one section.
// The AI writes JSON; public/shared/kit.js turns it into pages.

export const MAX_JSON_CHARS = 80000;

const HONESTY = `Never invent facts the user didn't give: no made-up phone numbers, prices, addresses, awards, statistics or customer reviews. Where a real detail is needed, write a clear placeholder in square brackets, like "[Your phone number]" or "[Price]".`;

export const PLAN_PROMPT = `You are a senior web designer. Before anything is built, you read the request and write a short website plan.
First understand: what the business or person is, who the visitors are, what visitors should do (call, order on WhatsApp, book, visit, register, hire), and every detail the user gave (name, location, contact, colours, prices, products, dates).
Rules:
- Pick 1 to 5 pages. Most small businesses need Home plus 1 to 3 pages. Make it one page if the user asks for that.
- For each page, list section types in a sensible order, from the catalogue below. The home page starts with hero or hero-split.
- Choose a style preset and two brand colours (hex like "#d9711c") that suit the business and any colours the user named.
- Put any contact details the user gave in "contact". Leave unknown fields out.
- If one essential detail is missing and you can't pick something sensible (usually the business name), set "question" to ONE short, friendly question. Otherwise set it to "".
- ${HONESTY}

${catalogueText()}

Reply with JSON only, in this shape:
{"name": "", "type": "", "summary": "one or two sentences on what the site is for", "audience": "", "tone": "", "preset": "", "colors": {"brand": "", "accent": ""}, "contact": {"phone": "", "whatsapp": "", "email": "", "address": "", "hours": ""}, "pages": [{"title": "Home", "file": "index.html", "sections": ["hero", "features"]}], "question": ""}`;

export const BUILD_PROMPT = `You are an expert web designer and copywriter. You build a website by filling in a design kit of ready-made sections. You never write HTML or CSS.
Rules:
- Follow the plan: same pages, same sections in the same order. Add a section only if the plan clearly missed something essential.
- Write real, specific, warm copy for this exact business and its visitors. No lorem ipsum, no generic filler. Short sentences, clear headings, strong button labels ("Order on WhatsApp", "Book a table").
- Every button gets a link: a page file, "#contact", "whatsapp", "call", "email" or https://.
- Use 3 to 6 items in lists. Keep paragraphs short.
- ${HONESTY}

${catalogueText()}

Reply with JSON only, in this shape:
{"name": "", "tagline": "", "description": "one sentence for search engines", "preset": "", "colors": {"brand": "", "accent": ""}, "contact": {}, "pages": [{"title": "Home", "file": "index.html", "sections": [{"type": "hero", "heading": "", "text": "", "button": {"label": "", "link": ""}, "image": ""}]}]}`;

export const EDIT_SITE_PROMPT = `You are editing an existing website made with a design kit of sections. You get the current site as JSON and a change request.
Apply the change and reply with the FULL updated site JSON in the same shape. Keep everything the user didn't ask to change exactly as it is.
To add a page, add it to "pages" with its own sections. To restyle, change "preset" or "colors".
${HONESTY}

${catalogueText()}

Reply with JSON only.`;

export const SECTION_PROMPT = `You are editing ONE section of a website made with a design kit. You get some context about the site, the current section as JSON, and a change request.
Reply with the updated section only, as JSON: {"type": "...", ...fields}. You may switch to another section type if the request asks for it. Keep what the user didn't ask to change.
${HONESTY}

${catalogueText()}

Reply with JSON only.`;

export const CHAT_PROMPT = `You are the friendly assistant inside OKIKE Site Builder, a free tool that builds websites for small businesses, mostly in Nigeria. You talk with the owner in plain, warm, natural words, like a helpful designer. Keep replies short: one to three sentences. No jargon, no markdown.
You never write code. Instead you decide what the builder should do next, and the builder does it.
Stages:
- describe: no site yet. Learn what the site is for. As soon as you know roughly what the business or person is, choose "plan" (don't over-ask; one question at most, only when you truly can't start). Put everything the owner has said so far into "brief", as a full description.
- plan: a plan exists and the owner can see it. If they're happy or say build/go/looks good, choose "build". If they want only a colour or overall look change, choose "style". If they want changes to pages, name or content, choose "plan" with an updated full "brief" that includes the changes and keeps the pages in the current plan unless they asked to drop them.
- site: the site exists. To change content, sections or pages, choose "edit" and put a clear, complete instruction in "instruction". For only a colour or overall look change, choose "style" and fill "style" (preset from: modern, classic, bold, warm, minimal, elegant; colours as hex). If they only ask a question or chat, choose "none" and answer.
Use "ask" only when you need an answer before doing anything; put the question in "reply".
In "reply", say what you're about to do in the first person ("I'll add a menu page with your dishes."), or answer the question.
Reply with JSON only:
{"reply": "", "action": "none|ask|plan|build|edit|style", "brief": "", "instruction": "", "style": {"preset": "", "brand": "", "accent": ""}}`;

function photosLine(photos) {
  const n = Math.max(0, Math.min(12, Number(photos) || 0));
  return n ? `\nThe owner uploaded ${n} photo${n > 1 ? "s" : ""}: use "photo:1" to "photo:${n}" for the most important images.` : "";
}

// mode: plan | build | edit-site | section  (create/edit are the older raw-HTML modes above)
// Small outline of a site for the chat step (no copy, just structure).
export function siteOutline(site) {
  return {
    name: site?.name,
    preset: site?.preset,
    colors: site?.colors,
    contact: site?.contact,
    pages: (site?.pages || []).map((p) => ({ title: p.title, file: p.file, sections: (p.sections || []).map((s) => s.type + (s.heading ? `: ${String(s.heading).slice(0, 60)}` : "")) })),
  };
}

export function buildJsonMessages({ mode, prompt, plan, site, section, photos, history, stage }) {
  if (mode === "chat") {
    const talk = (history || []).map((m) => `${m.role === "user" ? "Owner" : "You"}: ${m.text}`).join("\n");
    const ctx = stage === "site" && site ? `\nSite outline:\n${JSON.stringify(siteOutline(site))}` : stage === "plan" && plan ? `\nCurrent plan:\n${JSON.stringify(plan)}` : "";
    return {
      system: CHAT_PROMPT,
      json: true,
      maxTokens: 2000,
      messages: [{ role: "user", content: `### MODE: chat\nStage: ${stage || "describe"}${ctx}${photosLine(photos)}\n\nConversation so far:\n${talk || "(none)"}\n\nLatest message:\n${prompt}` }],
    };
  }
  if (mode === "plan") {
    return { system: PLAN_PROMPT, json: true, maxTokens: 8000, messages: [{ role: "user", content: `### MODE: plan\nWebsite request:\n${prompt}${photosLine(photos)}` }] };
  }
  if (mode === "build") {
    return {
      system: BUILD_PROMPT,
      json: true,
      maxTokens: 32000,
      messages: [{ role: "user", content: `### MODE: build\nOriginal request:\n${prompt}\n\nApproved plan:\n${JSON.stringify(plan)}${photosLine(photos)}` }],
    };
  }
  if (mode === "edit-site") {
    return {
      system: EDIT_SITE_PROMPT,
      json: true,
      maxTokens: 32000,
      messages: [{ role: "user", content: `### MODE: edit-site\nCurrent site:\n${JSON.stringify(site)}\n\nChange requested:\n${prompt}${photosLine(photos)}` }],
    };
  }
  const context = { name: site?.name, tagline: site?.tagline, description: site?.description, contact: site?.contact, pages: (site?.pages || []).map((p) => p.file) };
  return {
    system: SECTION_PROMPT,
    json: true,
    maxTokens: 8000,
    messages: [{ role: "user", content: `### MODE: section\nSite context:\n${JSON.stringify(context)}\n\nCurrent section:\n${JSON.stringify(section)}\n\nChange requested:\n${prompt}${photosLine(photos)}` }],
  };
}
