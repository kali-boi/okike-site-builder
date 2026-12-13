# OKIKE Site Builder (first version)

Chat about the website you want, in plain words. The chat sits on the left and the live preview on the right. The AI asks when something is unclear, sketches a plan you can change, builds the site from a design kit, and keeps changing it as you talk. Click any part of the preview to change just that part, restyle it instantly, add your logo and photos, and download it as a .zip.

Runs entirely on free tiers: free AI models on Groq (with OpenRouter free models as an optional fallback) and free hosting (Vercel Hobby). Claude and paid credits plug in later by changing config, not code.

**Setup steps:** see [SETUP.md](SETUP.md).

## What it does
- **Natural conversation:** say things like "make it warmer" or "add a page for our prices". A fast free model on Groq reads the whole conversation (the last 20 messages) and decides what to do: answer, ask one question, plan, build, change the site, or just restyle it.
- **Built in small parts:** Groq's free plan allows 8,000 tokens a minute per model, so a build writes one page per request, spread across four free Groq models, and a change first decides which pages change and then redoes only those. Every request is sized to fit before it's sent. If the free models are all busy, it waits 20 seconds and tries once more; pages already written are kept.
- **Plan step:** the AI first reads the description and writes a plan: name, look, colours, tone, pages and their sections, contact details. It asks one question if something essential is missing. You change it in the chat or under Design, then say "build it".
- **Design kit:** 6 looks (Modern, Classic, Bold, Warm, Minimal, Elegant) and 21 ready section templates (hero, menu, pricing, gallery, reviews, opening hours, FAQ, contact and more). The AI fills in the sections as JSON instead of writing raw HTML, so sites look polished, work on phones and don't break.
- **Click to edit:** press Select, click any part of the page, and describe the change in the chat. Only that section is redone. Move sections up or down, remove them, or add a new one that the AI writes.
- **Style and details:** change the look, colours, name, phone, WhatsApp, email, address and hours instantly, with no AI call. Upload a logo and up to 8 photos; they're shrunk in the browser and go into the site and the .zip.
- **Auto-check:** after every change it fixes broken links, adds a missing hero or empty-page placeholder, fixes hard-to-read colours, and lists what's left to fill in (placeholders, missing WhatsApp number, contact details).
- Live preview with page tabs, phone and desktop views, and working links between pages.
- Ask for changes in plain words; the AI only rewrites the files that change. Undo up to 15 steps.
- See the code, and download everything as a .zip ready for any host.
- Sites are saved in the browser. Free tier limit per visitor per day (`FREE_RUNS_PER_DAY`).
- If one free model is busy or out of quota, it tries the next free one automatically.

## How it's built
- No frameworks and no dependencies to run. Plain Node.js server for local use; the same handlers run as Vercel functions in `api/`.
- `models.config.js` is the one list of AI models. Each has a tier (free or paid), a credit cost, and fallbacks.
- `lib/providers/` has one small file per AI provider: Groq, OpenRouter, Gemini (not used now), Claude (official SDK, off for now) and an offline practice model.
- `lib/limits.js` holds the free-tier counter and the `chargeCredits` hook for paid credits.
- Preview runs in a sandboxed frame so generated code can't touch the app.
- `public/shared/kit.js` is the design kit (looks, sections, renderer). `site.js` cleans whatever JSON the AI returns into a safe shape. `check.js` is the auto-check. The same files run in the browser and in tests, and the kit's section list is what the AI is told about (`lib/prompt.js`).
- Planning has its own daily allowance (3 times the build allowance) and chat messages another (6 times), so talking and trying plans doesn't use up builds. Page builds and page edits share a third allowance (10 times).
- Sites made with the first version still open and can be edited the old way.

## Not in this version (next phases of the plan)
- Accounts, saved sites in a database, credit balances (Supabase).
- Paystack checkout for credits.
- One-click publishing to a subdomain (Cloudflare Pages).
- The free-tier counter is in memory, so on Vercel it isn't shared between server copies yet.
