# SiteXray

Evidence-backed website conversion, speed & SEO teardown with a live redesigned **Before / After Hero preview** and **one-click copyable WhatsApp & Email outreach pitches** (`EN` / `TR`).

Built with **Design Style #2**: dark obsidian diagnostic top strip (`#090E11`) paired with a crisp daylight off-white workspace (`#F7F9F8`), 4-column hairline score cards, left monospace DOM/server evidence, and right sticky Hero preview.

## Features

- **Instant URL Scanner (`/`)** — SSRF-safe server fetch (`http`/`https` only, private/loopback/metadata CIDR blocking, DNS verification, redirect validation, 10s timeout, 1.5 MB limit) plus zero-signup sample scans (`Aura Dental`, `Bosphorus Terrace`).
- **4-Pillar Deterministic Rubric (0–100)** — Transparent scoring across **Performance (25%)**, **Mobile UX (25%)**, **Conversion & CTA (30%)**, and **SEO & Trust (20%)** with exact DOM evidence attached to every deduction.
- **Shareable Diagnostic Report (`/report/[id]`)** — Provenance badges (`LIVE SCAN` / `SAMPLE SCAN`, `PAGESPEED LIVE` / `HTTP TELEMETRY`, `GEMINI HELIUM` / `DETERMINISTIC COPY`), severity filters (`All` / `Critical` / `High` / `Quick Win`), and clean Print/PDF stylesheet.
- **Live Before / After Hero Preview** — Grounded exclusively in the scanned site's real brand name, accent hex, and navigation labels (zero fabricated testimonials or invented metrics), with Desktop & Mobile frame toggles.
- **One-Click Outreach Pitch Generator (`EN` / `TR`)** — Copyable WhatsApp & Cold Email (Subject + Body) messages injected with the real domain, score, top findings, and shareable report link.
- **Optional Gemini & PageSpeed Adapters** — Uses `@google/genai` (`interactions.create` with `gemini-helium` + Zod schema validation) and Google PageSpeed Insights v5 when keys are configured; falls back cleanly and transparently when absent.

## Architecture (Open-Core)

```text
src/
├── app/
│   ├── api/scan/route.ts          # POST live audit runner (Zod + rate limit)
│   ├── api/reports/[id]/route.ts  # GET saved/sample report
│   ├── report/[id]/page.tsx       # Shareable diagnostic workspace
│   └── page.tsx                   # Landing page & instant scanner
├── components/
│   ├── landing/                   # Hero scanner, diagnostic stage, rubric, accordion
│   ├── motion/                    # Outer-wrapper Reveal & tactile roll buttons
│   ├── report/                    # ScoreStrip, EvidencePanel, HeroPreviewPanel, OutreachPanel
│   ├── LanguageProvider.tsx       # EN / TR reactive switcher
│   └── SiteHeader.tsx             # Telemetry rail + sticky nav + mobile drawer
├── config/site.ts                 # Single source of brand, contact & rate-limit config
└── lib/
    ├── audit/                     # Pure open-core audit engine (SSRF guard, Cheerio, scorer, AI, outreach)
    ├── demo/sample-reports.ts     # Honest labeled sample fixtures
    ├── i18n/                      # Typed EN + TR dictionaries
    └── smooth-scroll.ts           # Custom 60fps RAF ease-in-out glide
tests/audit/                       # Vitest unit tests
```

## Local Development

> On Windows PowerShell where script execution is restricted, use `npm.cmd` / `npx.cmd`.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables (All Optional)

| Variable | Purpose |
| :--- | :--- |
| `GEMINI_API_KEY` | Enables Gemini `gemini-helium` structured teardown & Hero copy (deterministic fallback if unset). |
| `PAGESPEED_API_KEY` | Enables live Google PageSpeed Insights v5 mobile vitals (transparent HTTP-telemetry estimate if unset). |
| `NEXT_PUBLIC_SITE_URL` | Base URL embedded in generated WhatsApp/Email outreach links and OpenGraph metadata (auto-resolves Vercel URL if unset). |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Persistent report storage on Vercel (also supports `KV_REST_API_URL` / `KV_REST_API_TOKEN` from Vercel Storage). |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | Alternative Postgres report storage (run `supabase/schema.sql` once in SQL Editor). |

## Deploy to Vercel (3 Steps)

1. Import **`Mucahit7288/sitexray`** at [vercel.com/new](https://vercel.com/new/import?s=https://github.com/Mucahit7288/sitexray).
2. Add `GEMINI_API_KEY` and `PAGESPEED_API_KEY` in **Environment Variables**, then click **Deploy**.
3. Open **Storage → Create Database → Upstash Redis** (free tier) and **Redeploy** so scanned reports persist across serverless cold starts for 90 days (or set `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` after running [supabase/schema.sql](supabase/schema.sql)).
4. Verify live status at `https://<your-domain>/api/health` (`storage`, `capabilities.gemini`, `capabilities.pagespeed`).

## Verification

```bash
npm run typecheck
npm test
npm run build
```

## Git Workflow

Every phase and feature is developed on a dedicated branch (`feat/*`, `chore/*`) and merged into `main` with `--no-ff`.
