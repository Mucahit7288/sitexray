# aitakip.md — SiteXray Live Progress Tracker

> Last updated: 2027-01-01

## Phase Overview

- [x] **Phase 0:** Project naming agreed (`SiteXray`; companion app `Runway`). Initial `PROJECT_SPEC.md` & `aitakip.md` created.
- [x] **Phase 1:** Live benchmark analysis of 2 high-craft websites completed (`ethiack.com` & `finzu.ai` via `awwwards.com/websites/`).
- [x] **Phase 2:** Design Style #2 confirmed by user (dark `#090E11` top strip + crisp `#F7F9F8` workspace, 4-column hairline score cards, left monospace DOM/server evidence, right sticky Before/After Hero preview, EN+TR toggle, one-click WhatsApp/Email sales pitch).
- [x] **Phase 3:** Scaffold Next.js App Router + TypeScript + Tailwind v4 + Framer Motion + Vitest.
- [x] **Phase 4:** Implement open-core audit engine (`url-safety`, `html-extractor`, `pagespeed`, `scorer`, `ai-teardown`, `outreach`, `store`, `rate-limit`) + unit tests.
- [x] **Phase 5:** Build SiteXray landing page, live scanner flow, shareable `/report/[id]` view, Before/After Hero preview, WhatsApp/Email outreach panel, print/PDF styles, and enquiry drawer.
- [x] **Phase 6:** Live browser verification on desktop (`1440×900`) and mobile (`390×844`), fixes applied, README & GitHub Actions CI added.

## Decisions Log

| Date | Decision | Rationale |
| :--- | :--- | :--- |
| 2026-12-31 | Named web audit + preview product **SiteXray** | Immediately communicates "X-ray of your website" in both TR & EN; strong for sales outreach and GitHub showcase. |
| 2026-12-31 | Benchmarks selected: **Ethiack** + **Finzu** | Ethiack contributes diagnostic monospace rail, alert pins & dark/light flips; Finzu contributes editorial serif hierarchy, hairline metrics & split sticky evidence panel. |
| 2027-01-01 | Confirmed **Design Style #2** + **EN/TR** + **Outreach Pitch** | Sharp dark obsidian top strip (`#090E11`) paired with crisp daylight workspace (`#F7F9F8`), 4-col hairline cards, monospace evidence left, sticky Before/After preview right, one-click copyable WhatsApp/Email sales pitch. |
| 2027-01-01 | Gemini SDK: `@google/genai` `interactions.create` + `gemini-helium` | Current non-deprecated SDK and model with structured JSON output + deterministic offline fallback. |
| 2027-01-01 | GitHub branch-per-task workflow | Created `https://github.com/Mucahit7288/sitexray` with dedicated `feat/*` & `chore/*` branches merged via `--no-ff` into `main`. |

## Branch History

- `main` — Initial docs & repo config (`fb52dd2`)
- `feat/nextjs-scaffold-tokens` — Next.js App Router, Style 02 tokens, EN/TR i18n (`bf8ebeb`)
- `feat/open-core-audit-engine` — SSRF-safe audit engine, API routes, 11 Vitest tests (`339cbfd`)
- `feat/landing-and-motion` — Style 02 landing scanner & Arayüz Skilli motion system (`cf57a43`)
- `feat/diagnostic-report-workspace` — `/report/[id]` workspace, Before/After preview, EN/TR outreach generator (`4aab5ff`)
- `chore/verification-docs-ci` — Live verification fixes, README, GitHub Actions CI & final tracker (`0688de2`)
- `feat/report-chapter-flow-plain-copy` — Restructured `/report/[id]` into 3 spacious sequential chapters + plain client-friendly TR/EN findings (`65b5252`)
- `feat/motion-transitions-scrollable-preview` — Added 4 distinct transitions (`xray-shutter`, `slide-curtain`, `aperture-home`, `EN↔TR` circular wave ripple) + scrollable full-page Desktop/Mobile/Compare Before & After previews (`6b95bc1`)
- `chore/update-contact-config` — Configured real WhatsApp (`+90 551 134 84 73`) and Gmail (`Mucahit7288@gmail.com`) in `src/config/site.ts`; prepared gitignored `.env.local` (`88aa770`)
- `feat/client-view-og-luxury-themes` — Added Client View (`?view=client`), dynamic `1200×630` OG PNG, and 3 Luxury Themes (`72c0d38`)
- `feat/vercel-persistent-storage` — Added pluggable Upstash Redis / Vercel KV + Supabase Postgres adapters, `vercel.json`, `metadataBase`, and `GET /api/health` (`fbc283a`)
- `fix/scan-speed-timeouts` — Switched Gemini to `gemini-3.5-flash-lite` (`830ms`), added parallel execution & hard timeouts (`18a9b24`)
- `feat/sector-aware-photo-redesign` — Added sector-aware rubric (`sector.ts` eliminating irrelevant WhatsApp warnings & SPA false positives), real logo + photo extraction (`html-extractor.ts`), live Desktop/Mobile screenshot capture (`screenshot.ts` + PageSpeed `final-screenshot`), brand-voice Gemini prompt + `sectionCards`, and Awwwards photo-led Full-Bleed / Split Hero + unequal Bento Grid previews

## Verification Results

- `.env.local` verified (`GEMINI_API_KEY` & `PAGESPEED_API_KEY` active — strictly gitignored, never committed).
- `GET /api/health` → `200 {"ok":true,"service":"sitexray","storage":"local-fs","capabilities":{"gemini":true,"pagespeed":true},"siteUrl":"http://localhost:3000"}`
- `npx.cmd tsc --noEmit` → **0 errors**
- `npm.cmd test` → **4/4 files, 16/16 tests passed** (includes Upstash Redis & Supabase PostgREST round-trip tests)
- `npm.cmd run build` → **clean production build** (`/` 8.81 kB, `/report/[id]` 17.2 kB, `/api/health`, `/report/[id]/opengraph-image`)
- **Dynamic OG PNG (`GET /report/sample-clinic/opengraph-image`):** `HTTP 200`, `image/png`, `69,868` bytes, valid PNG magic `89504e47`.
- **Live Browser — Client View & Luxury Themes (`1440×900` & `390×844`):**
  - `0` console errors, `0px` horizontal overflow across Desktop & Mobile.
  - Verified `Satış Modu` / `Müşteri Görünümü` toggle, outreach draft client URL (`?view=client&lang=tr`), locked Client View hiding all agency controls & showing `ClientCtaBand` (`wa.me/905511348473`, `mailto:Mucahit7288@gmail.com`), and all 3 luxury themes (`Aydınlık Editoryal`, `Koyu Lüks`, `Sıcak Butik`) — **PASS**.

## Issues Caught & Fixed

1. **Windows/Node `v26.14.0` `dns.lookup` returning `ENOTFOUND` on `example.com`:** Added c-ares `dns.resolve4` / `dns.resolve6` fallback in `src/lib/audit/url-safety.ts` (still validating every resolved IP against private/reserved CIDR guards). Note: direct outbound `fetch('https://example.com')` from this host hit `UND_ERR_CONNECT_TIMEOUT` (ISP/network condition).
2. **`Reveal` cards partially faded during fast anchor smooth glide:** Tightened duration (`0.36s`), capped stagger delay (`0.12s`), added `resize` listener, and expanded passed-viewport latch threshold (`rect.top <= window.innerHeight * 1.05`).
3. **Multi-line heading icon alignment on mobile (`EvidencePanel.tsx`):** Switched `inline-flex items-center` to `flex items-start gap-2` with `mt-0.5 shrink-0` so the `Terminal` icon aligns cleanly with line 1.

## Environment Notes

- Working directory: `c:\Users\muham\OneDrive\Desktop\PROJELER\sitexray`
- GitHub repo: `https://github.com/Mucahit7288/sitexray`
- Node `v26.14.0`, npm `11.21.3`, git `2.55.0.windows.5`
- Windows PowerShell blocks `npm.ps1` / `npx.ps1` → always use `npm.cmd` and `npx.cmd`.

## Files Created (Key Modules)

- `src/config/site.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/report/[id]/page.tsx`
- `src/app/api/scan/route.ts`, `src/app/api/reports/[id]/route.ts`
- `src/lib/audit/` (`types`, `url-safety`, `html-extractor`, `pagespeed`, `scorer`, `ai-teardown`, `outreach`, `store`, `rate-limit`, `runner`)
- `src/lib/demo/sample-reports.ts`, `src/lib/i18n/` (`types`, `dictionaries`), `src/lib/smooth-scroll.ts`
- `src/components/` (`LanguageProvider`, `SiteHeader`, `motion/*`, `landing/*`, `report/*`)
- `tests/audit/` (`url-safety.test.ts`, `html-extractor.test.ts`, `scorer.test.ts`)
- `README.md`, `.github/workflows/ci.yml`
