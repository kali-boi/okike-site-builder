// Understands "make this section darker" style requests without the AI, and describes what changed.
// Free models often answer a look request by writing new words into the section. A look request
// should only change how the section looks, so the common ones are handled here, at once.
import { LAYOUTS } from "./kit.js";

// Words that ask for a change to the words, not the look. If any appear, the AI handles it.
const CONTENT = /\b(add|write|rewrite|reword|text|word|wording|heading|title|say|says|saying|mention|list|item|items|price|prices|name|phone|number|email|address|quote|review|button|link|translate|shorter|longer|remove|delete|replace|photo|image|picture|icon)s?\b/i;

const TONE_WORDS = [
  [/\b(gradient|ombre|blend(ed)?)\b/i, "gradient"],
  [/\b(brand|main|theme|primary)\s+colou?r\b|\bcolou?r(ed|ful)\b|\b(orange|red|green|blue|purple|pink|yellow|gold|teal)\s+(background|bg|section)\b/i, "brand"],
  [/\b(dark(er|en)?|black|night|moody|deep)\b/i, "dark"],
  [/\b(soft(er)?|subtle|muted|grey|gray|cream|beige|tinted|panel)\b/i, "soft"],
  [/\b(light(er|en)?|white|bright(er)?|plain|clean)\b/i, "light"],
];

// Section names people use, mapped to section types.
export const SECTION_NAMES = [
  [/\b(top|banner|hero|header section|first section|opening)\b/i, ["hero", "hero-split"]],
  [/\b(reviews?|testimonials?|customers say|what people say)\b/i, ["testimonials"]],
  [/\b(about|our story|story)\b/i, ["about"]],
  [/\b(features?|why us|why choose)\b/i, ["features"]],
  [/\bservices?\b/i, ["services"]],
  [/\bmenu\b/i, ["menu"]],
  [/\b(pricing|prices|plans?|packages?)\b/i, ["pricing"]],
  [/\b(photo gallery|picture gallery|gallery|photos|pictures|our work)\b/i, ["gallery"]],
  [/\bteam\b/i, ["team"]],
  [/\b(stats|numbers|figures)\b/i, ["stats"]],
  [/\b(steps|how it works|process)\b/i, ["steps"]],
  [/\bprojects?\b/i, ["projects"]],
  [/\b(faq|questions)\b/i, ["faq"]],
  [/\b(call to action|cta|bottom banner|sign ?up section)\b/i, ["cta"]],
  [/\bcontact\b/i, ["contact"]],
  [/\b(highlight|quote section|big line)\b/i, ["highlight"]],
  [/\b(products?|shop)\b/i, ["products"]],
  [/\b(hours|opening times)\b/i, ["hours"]],
  [/\b(events?|schedule)\b/i, ["events"]],
];

// Returns the style change a request asks for, or null when it isn't purely about the look.
// `section` lets "next layout" pick the layout after the current one.
export function styleIntent(text, section) {
  const t = String(text || "").toLowerCase();
  if (!t.trim() || t.length > 240) return null;
  const patch = {};
  for (const [re, tone] of TONE_WORDS) {
    if (re.test(t)) {
      patch.tone = tone;
      break;
    }
  }
  if (/\b(more|extra|bigger|larger)\s+(space|spacing|padding|room|breathing)|\b(roomier|spacious|airy)\b|\bspread (it )?out\b/i.test(t)) patch.spacing = "roomy";
  else if (/\b(less|smaller|reduce|tighter)\s+(space|spacing|padding|gap)|\b(compact|tighter|tight|smaller gap)\b/i.test(t)) patch.spacing = "compact";
  if (/\bcent(er|re)(ed)?\b|\bin the middle\b/i.test(t)) patch.align = "center";
  else if (/\b(left|left[- ]aligned)\b/i.test(t)) patch.align = "left";
  if (/\b(layout|arrangement|arrange|design|look|style|format)\b.*\b(different|another|new|change|switch|other|next)\b|\b(different|another|new|change|switch|other|next)\b.*\b(layout|arrangement|design|look|format)\b/i.test(t)) {
    const options = LAYOUTS[section?.type] || [];
    if (options.length > 1) {
      const now = section.layout && options.includes(section.layout) ? section.layout : options[0];
      patch.layout = options[(options.indexOf(now) + 1) % options.length];
    }
  }
  // Generic "style it / make it look better" with nothing specific: give it a bolder look.
  if (!Object.keys(patch).length && /\b(style|restyle|styled|stand out|pop|nicer|better|beautiful|prettier|attractive|modern|fancy|bolder|bold)\b/i.test(t)) {
    const cur = section?.tone;
    patch.tone = cur === "gradient" ? "dark" : cur === "dark" ? "brand" : "gradient";
    patch.spacing = "roomy";
  }
  if (!Object.keys(patch).length) return null;
  if (asksForWords(t)) return null;
  return patch;
}

// True when a request asks for different words, not only a different look.
export function asksForWords(text) {
  let t = String(text || "").toLowerCase();
  // Naming a section ("the reviews section", "the photo gallery") isn't asking for new words.
  t = t.replace(/\b(the|this|that|your|our|my)\s+([a-z ]{2,30}?)\s+(section|part|area|block|band)\b/g, " ");
  for (const [re] of SECTION_NAMES) t = t.replace(new RegExp(re.source, "gi"), " ");
  return CONTENT.test(t.replace(/\b(make|the|this|that|section|part|it|a|an|bit|little|please|more|look)\b/g, " "));
}

// Which section of the page a sentence names ("make the reviews section dark"), or -1.
export function sectionNamed(text, sections) {
  const t = String(text || "");
  for (const [re, types] of SECTION_NAMES) {
    if (!re.test(t)) continue;
    const hits = (sections || []).map((s, i) => (types.includes(s.type) ? i : -1)).filter((i) => i >= 0);
    if (hits.length === 1) return hits[0];
  }
  return -1;
}

const TONE_SAY = { light: "a light background", soft: "a soft background", dark: "a dark background", brand: "your brand colour as the background", gradient: "a colour gradient background" };
const SPACING_SAY = { compact: "less space around it", roomy: "more space around it", normal: "the usual spacing" };
const FIELD_SAY = { heading: "the heading", text: "the text", kicker: "the small label", button: "the button", button2: "the second button", image: "the picture", items: "the list", type: "the kind of section" };

// One plain sentence of what changed between two versions of a section, or "" if nothing did.
export function describeChange(before = {}, after = {}) {
  const bits = [];
  if (after.tone && after.tone !== before.tone) bits.push(TONE_SAY[after.tone]);
  if (after.spacing && after.spacing !== before.spacing) bits.push(SPACING_SAY[after.spacing]);
  if (after.align && after.align !== before.align) bits.push(after.align === "center" ? "centred text" : "left-aligned text");
  if (after.layout && after.layout !== before.layout) bits.push(`the ${after.layout} layout`);
  const looks = bits.length ? `gave it ${bits.join(", ").replace(/, ([^,]*)$/, " and $1")}` : "";
  const changed = Object.keys(FIELD_SAY).filter((k) => JSON.stringify(before[k] ?? null) !== JSON.stringify(after[k] ?? null)).map((k) => FIELD_SAY[k]);
  const words = changed.length ? `changed ${changed.join(", ").replace(/, ([^,]*)$/, " and $1")}` : "";
  return [looks, words].filter(Boolean).join(" and ");
}

export const STYLE_KEYS = ["tone", "spacing", "align", "layout"];
