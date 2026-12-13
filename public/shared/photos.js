// Swaps short photo topics ("jollof rice plate") for real stock photos.
// Pure functions, so the browser and the tests share them.

const isTopic = (v) => {
  const s = String(v || "").trim();
  return s && !/^photo:\d+$/i.test(s) && !/^https?:/i.test(s) && !/^images\//.test(s);
};
export const topicKey = (v) =>
  String(v || "").toLowerCase().replace(/[^a-z0-9 \-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);

// Every place in a site that holds an image, as [holder object, field name].
function slots(site) {
  const out = [];
  for (const p of site.pages || [])
    for (const s of p.sections || []) {
      if (s.image !== undefined) out.push([s, "image"]);
      for (const i of s.items || []) if (i && i.image !== undefined) out.push([i, "image"]);
      for (const g of s.images || []) if (g && g.image !== undefined) out.push([g, "image"]);
    }
  return out;
}

// -> [{ q, n }]: n tells repeats of one topic apart, so a gallery of "salon" gets different photos.
export function photoQueries(site, max = 12) {
  const seen = new Map();
  const list = [];
  for (const [o, k] of slots(site)) {
    if (!isTopic(o[k])) continue;
    const q = topicKey(o[k]);
    if (!q) continue;
    const n = seen.get(q) || 0;
    seen.set(q, n + 1);
    if (list.length < max) list.push({ q, n });
  }
  return list;
}

// found: { "q#n": url }. Changes the site in place, returns how many photos were set.
export function applyPhotos(site, found) {
  const seen = new Map();
  let count = 0;
  for (const [o, k] of slots(site)) {
    if (!isTopic(o[k])) continue;
    const q = topicKey(o[k]);
    const n = seen.get(q) || 0;
    seen.set(q, n + 1);
    const url = found[`${q}#${n}`];
    if (url) {
      o[k] = url;
      count++;
    }
  }
  return count;
}
