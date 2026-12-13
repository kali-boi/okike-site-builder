# Setup: get it running for free

Everything here is free. You only need one free AI key.

## 1. Get a free Groq key (recommended)
1. Sign in at https://console.groq.com (free, no card).
2. Open **API Keys** and press **Create API Key**. Copy it.

Groq's free plan gives each model about 1,000 requests and 200,000 tokens a day, but only 8,000 tokens a minute. So the app builds one page per request, edits only the pages that change, and spreads the pages of a build across four free Groq models (GPT-OSS 120B, GPT-OSS 20B, Llama 3.3 70B and Qwen 3.8 27B). If one is busy it moves to the next by itself, and if all are busy it waits 20 seconds and tries once more.

Gemini was removed: its free plan allows only about 20 requests a day and was often overloaded.

**Optional extra: OpenRouter free models** as a last fallback.
1. Go to https://openrouter.ai/keys, sign up, and press **Create key**.
2. Copy it. Models ending in `:free` cost nothing (they have lower daily limits).

## 2. Run it on your computer

1. Install Node.js 20 or newer from https://nodejs.org.
2. In this folder, copy `.env.example` to a new file called `.env`.
3. Paste your key after `GROQ_API_KEY=` (and optionally `OPENROUTER_API_KEY=`). Save.
4. Run `npm start` and open http://localhost:3000.

No key yet? Run `npm run dev` to try the whole app with the offline practice model.
Run `npm test` to check everything works (no key needed).

## 3. Put it online for free (Vercel)

1. Put this folder in a GitHub repository (Claude can create a private one for you).
2. On https://vercel.com, press **Add New → Project**, pick the repository, and keep the default settings.
3. Under **Environment Variables**, add `GROQ_API_KEY` (and optionally `OPENROUTER_API_KEY`) with your keys.
4. Press **Deploy**. Vercel's free Hobby plan is enough for testing.

Never put your key in the code or in GitHub. It only goes in `.env` (on your computer) or in Vercel's Environment Variables.

## 4. Later: add Claude and paid credits

When paying users can cover the cost:
1. Run `npm install` (this adds Anthropic's official SDK).
2. Add `ANTHROPIC_API_KEY` to your environment.
3. In `models.config.js`, set `enabled: true` on the `claude` entry.
4. Set `CREDITS_ENABLED=true` once the credit balance and Paystack checkout are built (phase 2 and 3 of the plan; the place to plug them in is `chargeCredits` in `lib/limits.js`).

## Your live copy (private)

- Address: https://okike-site-builder.vercel.app (Vercel project "okike-site-builder", team "urscyberprep-2198's projects", Hobby/free plan).
- Vercel Authentication is on for every deployment, so only people signed in to your Vercel account can open it. No custom domain, nothing shared.
- Until a key is added it only offers the offline practice model.

### Add your Groq key (you do this; never paste it in chat)
1. Open vercel.com, sign in, open the project **okike-site-builder**.
2. Go to **Settings → Environment Variables**.
3. Key: `GROQ_API_KEY`. Value: your Groq key. Environments: Production (and Preview if offered). Save. A `GEMINI_API_KEY` there is no longer used and can be deleted.
4. Redeploy: **Deployments → latest → ⋯ → Redeploy**, or ask Claude to redeploy. A new key only takes effect after a redeploy.


## Free stock photos (optional)

Sites can use real photos from Unsplash that match each business, for free.

1. Sign in or sign up at https://unsplash.com, then open https://unsplash.com/oauth/applications and choose **New Application**.
2. Read and accept the API terms yourself, give the app a name (for example "OKIKE Studio") and a one-line description, and create it.
3. On the app's page, copy the **Access Key**. Never use or share the Secret key.
4. In Vercel, open the okike-site-builder project, then Settings > Environment Variables, and add `UNSPLASH_ACCESS_KEY` with that key (Production).
5. Redeploy. New builds and changes then swap placeholder photos for matched ones, and the site footer credits each photographer and Unsplash, as Unsplash requires.

A new Unsplash app allows 50 searches an hour. The builder caches results, so that is enough for testing. Before a public launch, ask Unsplash for production access (1,000 an hour) from the app's page.

An existing `PEXELS_API_KEY` still works if Unsplash isn't set. Pexels has paused new keys.

## Accounts, saved sites and publishing (free)

The builder signs people in with Supabase (free plan) so their sites follow them to any device,
keeps the last 30 versions of each site, and publishes sites to their own link.

- **Database:** tables `sites`, `site_versions` and `published_sites` in your Supabase project.
  Each person can only read and change their own rows. Published pages are read by link name only.
- **Builder settings (Vercel, builder project):** `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SITES_URL`.
- **Published sites:** a second free Vercel project, `okike-sites`, built from the `viewer` folder of
  the same repo, with `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. Its main address is public;
  the builder stays private.

### Your steps (in Supabase, about 2 minutes)

1. Open your project, then **Authentication > URL Configuration**.
2. Set **Site URL** to `https://okike-site-builder.vercel.app` and add the same address under
   **Redirect URLs**. Without this, sign-in links send people to localhost.
3. Supabase's built-in email only sends a few sign-in emails an hour. That's fine while it's just you.

### Optional: Google sign-in

1. In Google Cloud, create an OAuth client (type Web application). Add the callback address Supabase
   shows under **Authentication > Sign In / Providers > Google**.
2. Paste the client ID and secret into that Supabase page and switch Google on.
3. In Vercel (builder project), add `GOOGLE_SIGNIN` = `1` and redeploy. The "Continue with Google"
   button then appears.
