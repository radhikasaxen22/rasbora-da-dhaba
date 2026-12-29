# Rasbora Da Dhaba

> **Bhook lagi hai? Chef AI se poochho.**

A mobile-first, AI-powered Indian home-kitchen recipe app. Tell it what is already in your fridge and it plates a quick, realistic, beginner-friendly recipe — no signup, no API key required.

## Features

- **Masala Dabba** round spice-box taste selector (8 moods, including *Surprise Me*).
- **Quick-Add Shelf** for common hostel staples (`aloo`, `pyaaz`, `tamatar`, `bread`, `Maggi`, `paneer`, `rice`, `egg`).
- **Availability Check** so each person declares `Haan hai` / `Nahi hai` for items (plus custom items), persisted in localStorage; Chef AI never uses or assumes unavailable items and lists them as `Nahi hai: ...`.
- **Daily special rotation**: *Aaj ka Special* and the mood/suggestion order rotate automatically each local day (date-based), with a highlighted first classic.
- **Tap-to-cook suggestions**: every *Dhaba ke classic* and *Aaj ka mood* card opens a real generated recipe instantly (`dishIdea` guides Chef AI while honoring your available ingredients).
- **Kadhai theatre** animated loading with dropping ingredients, steam, and sizzle.
- **Chef AI** with strict ingredient honesty, allergy/restriction filtering, diet and time limits, hostel-mode equipment constraints, and Hinglish/English/Hindi output.
- **Offline Dhaba Chef** deterministic fallback so the app never breaks when the free AI is busy.
- **Aaj ka Special** chalkboard recipe card, order-parchi interactive ingredient checklist, numbered steps, tips, and substitutions.
- **Cooking Mode** full-screen step-by-step with built-in timers and Wake Lock.
- **Sound Mode** hands-free voice reader (`speechSynthesis`) that reads steps aloud with play/pause, prev/next, repeat, speed, and ingredients reading.
- **Quick Mode** condensed large-text step view for fast cooking.
- **"Did you make it?" check-in** when the recipe is ready; confirming plays a pop-pop Web Audio chime and shows a thank-you popup (`Thank you for using me ❤️ Umeed hai aapko recipe pasand aayi hogi!` · `Made by Radhika ✦`).
- **Share Card** 1080x1350 PNG recipe card with `Made by Radhika ✦` watermark via Web Share API or download.
- **Local saved recipes**, standalone `/recipe` page, print stylesheet, dark mode, and reduced-motion support.
- **Persistent rate limiting + cache** on Vercel via Supabase or Upstash Redis REST, with in-memory fallback for local dev.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3 · Lucide React · Vercel-ready Node API routes.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

By default `AI_PROVIDER=auto` uses the free anonymous **Pollinations** text endpoint with **no API key**. If `AI_API_KEY` is set, it switches to Google Gemini.

## Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `AI_PROVIDER` | No | `auto` | `auto`, `pollinations`, or `gemini` |
| `AI_API_KEY` | No | — | Gemini API key (server-side only) |
| `AI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model name |
| `DAILY_RECIPE_LIMIT` | No | `15` | Free recipes per visitor per UTC day |
| `REQUEST_COOLDOWN_SECONDS` | No | `4` | Minimum seconds between requests per visitor |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | No | — | Persistent quota + cache via Supabase |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | No | — | Persistent quota + cache via Upstash |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | No | — | Same, auto-injected by Vercel Marketplace Upstash KV |
| `NEXT_PUBLIC_APP_URL` | No | `http://localhost:3000` | Metadata base URL for social tags |

Provider selection order: **Supabase → Upstash/KV → in-memory**. In-memory resets on serverless cold starts; connect a Supabase project or a Vercel Marketplace Upstash KV resource for production rate limits.

### Supabase setup

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor. It creates `recipe_usage`, `recipe_cache`, and the atomic `consume_recipe_quota` RPC with RLS enabled and execute restricted to `service_role`.

## API

### `GET /api/health`

```json
{
  "status": "ok",
  "service": "Rasbora Da Dhaba API",
  "aiProvider": "pollinations",
  "aiAvailable": true,
  "rateLimitStore": "memory",
  "dailyLimit": 15
}
```

### `POST /api/generate-recipe`

Request:

```json
{
  "ingredients": ["aloo", "pyaaz", "bread"],
  "taste": "crispy",
  "maxCookTimeMinutes": 20,
  "diet": "vegetarian",
  "language": "hinglish",
  "restrictions": "",
  "hostelMode": true,
  "regenerate": false
}
```

Optional header `x-rdd-visitor` (8–80 `[A-Za-z0-9_-]`) gives the visitor a stable client-generated ID; otherwise the server hashes IP + User-Agent.

Responses: `200` with `{ recipe, remainingToday, dailyLimit, cached, provider }`, `400` for validation/malformed JSON, `413` for oversized body, `415` for non-JSON, `429` for `COOLDOWN` or `DAILY_LIMIT_REACHED`.

## Scripts

```bash
npm run dev        # development server
npm run typecheck  # tsc --noEmit
npm run lint       # next lint
npm run build      # production build
npm run start      # production server
```

## Deploy

Push to GitHub and import into Vercel, or use `vercel` CLI after `vercel login`. Set persistent store env vars (Supabase or Upstash) before going live. Never commit `.env.local` or expose service-role keys to the client.

## Notes

- All AI output is normalized and sanitized; unavailable or conflicting ingredients are moved to `missingOptionalIngredients` rather than claimed as available.
- The free anonymous upstream is best-effort and can rate-limit bursts. When that happens the app serves a deterministic local recipe with a clear notice and short-circuits repeated identical calls for 45 seconds.
