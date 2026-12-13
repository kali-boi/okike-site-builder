import { mockJsonReply } from "./mock-site.js";
// Practice model: builds a simple but real site from the description, offline.
// Lets you try the whole app (and run tests) with no API key.

const COLORS = {
  green: "#1f8a4c", blue: "#1f5fbf", red: "#c0392b", purple: "#6c3fb5", orange: "#d9711c",
  gold: "#b8860b", black: "#111111", pink: "#c2185b", teal: "#0f7c7c", brown: "#7a4a24",
};

function pickName(prompt) {
  const quoted = prompt.match(/["“']([^"”']{2,40})["”']/);
  if (quoted) return quoted[1].trim();
  const called = prompt.match(/(?:called|named)\s+([A-Z][\w&' -]{1,40}?)(?:[,.]|\s+(?:in|for|that|which|with)\b|$)/);
  if (called) return called[1].trim();
  return "My Business";
}

function pickColor(text) {
  const lower = text.toLowerCase();
  const name = Object.keys(COLORS).find((c) => lower.includes(c));
  return name ? COLORS[name] : null;
}

function esc(s) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

function page(name, title, body, pages) {
  const nav = pages.map(([f, t]) => `<a href="${f}">${t}</a>`).join("\n        ");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} | ${esc(name)}</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="site-header">
    <div class="wrap">
      <a class="logo" href="index.html">${esc(name)}</a>
      <nav>
        ${nav}
      </nav>
    </div>
  </header>
  <main>
${body}
  </main>
  <footer class="site-footer"><div class="wrap">&copy; ${new Date().getFullYear()} ${esc(name)}</div></footer>
  <script src="script.js"></script>
</body>
</html>
`;
}

function buildSite(prompt) {
  const name = pickName(prompt);
  const color = pickColor(prompt) || COLORS.teal;
  const pages = [["index.html", "Home"], ["about.html", "About"], ["contact.html", "Contact"]];
  const blurb = esc(prompt.slice(0, 160));
  const files = {
    "index.html": page(name, "Home", `    <section class="hero">
      <div class="wrap">
        <h1>Welcome to ${esc(name)}</h1>
        <p>${blurb}</p>
        <a class="btn" href="contact.html">Get in touch</a>
      </div>
    </section>
    <section class="wrap grid">
      <article class="card"><img src="https://picsum.photos/seed/quality/600/400" alt="Our work"><h2>Quality you can trust</h2><p>[Describe your main service here.]</p></article>
      <article class="card"><img src="https://picsum.photos/seed/people/600/400" alt="Our team"><h2>Friendly service</h2><p>[Tell visitors why customers choose you.]</p></article>
      <article class="card"><img src="https://picsum.photos/seed/city/600/400" alt="Our location"><h2>Easy to find</h2><p>[Your address or area.]</p></article>
    </section>`, pages),
    "about.html": page(name, "About", `    <section class="wrap prose">
      <h1>About ${esc(name)}</h1>
      <p>[Share your story: when you started, what you do, and who you serve.]</p>
    </section>`, pages),
    "contact.html": page(name, "Contact", `    <section class="wrap prose">
      <h1>Contact us</h1>
      <p>Phone: [Your phone number]<br>Email: [Your email]</p>
      <form action="#" class="form">
        <label>Name <input name="name" required></label>
        <label>Message <textarea name="message" rows="4" required></textarea></label>
        <button class="btn" type="submit">Send</button>
        <p class="note">Connect a form service to receive these messages.</p>
      </form>
    </section>`, pages),
    "styles.css": `:root { --brand: ${color}; --ink: #1d1d1f; --bg: #fafaf7; }
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; color: var(--ink); background: var(--bg); line-height: 1.6; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 0 20px; }
.site-header { background: #fff; border-bottom: 1px solid #eee; }
.site-header .wrap { display: flex; justify-content: space-between; align-items: center; min-height: 64px; flex-wrap: wrap; gap: 8px; }
.logo { font-weight: 800; color: var(--brand); text-decoration: none; font-size: 1.2rem; }
nav a { margin-left: 16px; color: var(--ink); text-decoration: none; }
nav a:hover { color: var(--brand); }
.hero { background: var(--brand); color: #fff; padding: 72px 0; }
.hero h1 { font-size: clamp(2rem, 5vw, 3rem); margin: 0 0 12px; }
.btn { display: inline-block; background: #fff; color: var(--brand); padding: 12px 22px; border-radius: 8px; font-weight: 700; text-decoration: none; border: 0; cursor: pointer; }
.form .btn { background: var(--brand); color: #fff; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; padding: 48px 20px; }
.card { background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,.06); }
.card img { width: 100%; height: 160px; object-fit: cover; display: block; }
.card h2, .card p { margin: 12px 16px; }
.prose { padding: 48px 20px; max-width: 720px; }
.form label { display: block; margin: 12px 0; }
.form input, .form textarea { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 8px; font: inherit; }
.note { font-size: .85rem; color: #666; }
.site-footer { padding: 24px 0; color: #666; border-top: 1px solid #eee; margin-top: 40px; }
`,
    "script.js": `document.querySelector(".form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  alert("Thanks! Connect a form service to receive messages.");
});
`,
  };
  return { summary: `Built a three-page site for ${name} (practice model).`, files };
}

function editSite(prompt, files) {
  const color = pickColor(prompt);
  const css = files["styles.css"];
  if (color && css) {
    return {
      summary: `Changed the main colour (practice model).`,
      files: { "styles.css": css.replace(/--brand:\s*[^;]+;/, `--brand: ${color};`) },
    };
  }
  const index = files["index.html"];
  if (index) {
    const note = `    <section class="wrap prose"><h2>Update</h2><p>${esc(prompt.slice(0, 200))}</p></section>\n  </main>`;
    return { summary: "Added your note to the home page (practice model).", files: { "index.html": index.replace("  </main>", note) } };
  }
  return buildSite(prompt);
}

function toReply({ summary, files }) {
  return `${summary}\n${Object.entries(files)
    .map(([p, c]) => `<<<FILE ${p}>>>\n${c}<<<END FILE>>>`)
    .join("\n")}\n`;
}

export async function* stream({ messages, signal }) {
  const last = messages[messages.length - 1].content;
  let reply;
  if (last.startsWith("### MODE:")) {
    reply = JSON.stringify(mockJsonReply(last, messages), null, 1);
  } else if (last.startsWith("Current site:")) {
    const [, siteText, change] = last.match(/^Current site:\n([\s\S]*)\n\nChange requested:\n([\s\S]*)$/) || [];
    const files = {};
    const re = /<<<FILE ([^>]+)>>>\n([\s\S]*?)\n<<<END FILE>>>/g;
    let m;
    while ((m = re.exec(siteText || ""))) files[m[1]] = m[2];
    reply = toReply(editSite(change || "", files));
  } else {
    reply = toReply(buildSite(last.replace(/^Build this website:\n/, "")));
  }
  const delay = Number(process.env.MOCK_DELAY_MS ?? 5);
  for (let i = 0; i < reply.length; i += 400) {
    if (signal?.aborted) return;
    if (delay) await new Promise((r) => setTimeout(r, delay));
    yield reply.slice(i, i + 400);
  }
}
