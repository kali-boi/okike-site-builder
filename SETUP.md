# Setup: get it running for free

Everything here is free. You only need one free AI key.

## 1. Get a free AI key (pick one, or both)

**Option A: Google Gemini (recommended)**
1. Go to https://aistudio.google.com/apikey and sign in with your Google account.
2. Press **Create API key** and copy it.
3. Free tier limits are shown at https://aistudio.google.com/rate-limit.
   Note: Google may use free-tier requests to improve its products, so don't send private customer data through it.

**Option B: OpenRouter free models**
1. Go to https://openrouter.ai/keys, sign up, and press **Create key**.
2. Copy it. Models ending in `:free` cost nothing (they have lower daily limits).

### Also recommended: a free Groq key
1. Sign in at https://console.groq.com (free, no card).
2. Open **API Keys** and press **Create API Key**. Copy it.

Why both: Gemini Flash writes the best pages, but its free plan only allows about 20 requests a day. Groq allows about 1,000 a day and is very fast, but each request must stay small. With both keys, the app's **Auto** choice sends quick steps (plans, single-section edits) to Groq and saves Gemini for building whole sites. If one is busy or out of quota, it moves to the next free model by itself.

## 2. Run it on your computer

1. Install Node.js 20 or newer from https://nodejs.org.
2. In this folder, copy `.env.example` to a new file called `.env`.
3. Paste your keys after `GEMINI_API_KEY=` and `GROQ_API_KEY=` (or `OPENROUTER_API_KEY=`). Save.
4. Run `npm start` and open http://localhost:3000.

No key yet? Run `npm run dev` to try the whole app with the offline practice model.
Run `npm test` to check everything works (no key needed).

## 3. Put it online for free (Vercel)

1. Put this folder in a GitHub repository (Claude can create a private one for you).
2. On https://vercel.com, press **Add New → Project**, pick the repository, and keep the default settings.
3. Under **Environment Variables**, add `GEMINI_API_KEY` and `GROQ_API_KEY` (and/or `OPENROUTER_API_KEY`) with your keys.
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

### Add your Gemini key (you do this; never paste it in chat)
1. Open vercel.com, sign in, open the project **okike-site-builder**.
2. Go to **Settings → Environment Variables**.
3. Key: `GEMINI_API_KEY`. Value: your Google AI Studio key. Environments: Production (and Preview if offered). Save. Add `GROQ_API_KEY` the same way if you made a Groq key.
4. Redeploy: **Deployments → latest → ⋯ → Redeploy**, or ask Claude to redeploy. A new key only takes effect after a redeploy.
