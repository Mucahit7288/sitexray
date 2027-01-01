# PROJECT_SPEC.md — SiteXray

> **Status:** v1.0 (Active Build — Design Style #2 Confirmed)
> **Workspace:** `sitexray`
> **Related Companion Venture:** **Runway** (developed in a separate session)

## 1. Product Identity & Vision

- **Name:** **SiteXray**
- **One-liner:** Paste any business website URL → get an evidence-backed **conversion, speed & SEO teardown**, a **live redesigned Hero preview**, and **one-click copyable WhatsApp & Email outreach pitches** in under 30 seconds.
- **Dual-Engine Business Model:**
  1. **Fast Cashflow (Outreach & Web Builds):** Scan local & UK/global SMB websites (clinics, hotels, trades, agencies, SaaS). Instead of cold-pitching *"I build websites"*, send the prospect a shareable live **SiteXray report + redesigned preview link** with a ready-to-send WhatsApp/Email message.
  2. **Scalable SaaS & Open-Core Showcase:** Open-source the deterministic core audit engine (`src/lib/audit/`) on GitHub while keeping the white-label preview/outreach workflow ready to expand.

## 2. Target Audience

- **Primary (Day 1 — Direct Use & Outreach):** Freelance web developers & studios closing SMB redesign deals (Turkey + UK/Global).
- **Secondary (Report Viewers — Business Owners):** Non-technical founders/managers receiving a SiteXray link who need plain-language revenue-leak insights, monospace evidence, and a visual "after" preview.
- **Tertiary (GitHub / Technical Reviewers):** Engineers evaluating clean full-stack architecture, SSRF-safe server auditing, structured AI output, and unit tests.

## 3. Confirmed Visual Direction — Design Style #2

Synthesized from live Awwwards benchmarks:
1. **Ethiack** (`https://ethiack.com/` · Site of the Day) — monospace telemetry rails, coordinate-pinned diagnostic alert pills over dimmed target frames, sharp dark-to-light contrast flips.
2. **Finzu** (`https://www.finzu.ai/` · Nominee) — editorial serif + geometric sans + tabular mono figures, 4-column top-hairline metric strip, split accordion & sticky evidence workspace.

### Surface Architecture
- **Top Strip & Hero Chapter (Dark Obsidian):** `#090E11` ground, `#0F161B` card surface, `#1E2A31` hairline, `#F2F6F4` ink, `#8EA1A8` muted ink, `#2FE59B` diagnostic mint accent.
- **Primary Report & Working Workspace (Crisp Daylight Off-White):** `#F7F9F8` ground, `#FFFFFF` elevated cards, `#E1E7E4` hairline, `#0E171B` ink, `#4F6269` muted ink, `#0B7A4B` accessible mint accent.
- **Semantic Severity Tokens:** Critical `#E03A3A`, High `#D97706`, Quick Win `#0B7A4B`.

### Typography Pairing
- **Display Serif:** `Instrument Serif` (normal + italic emphasis words)
- **UI & Body Sans:** `Plus Jakarta Sans`
- **Telemetry & Evidence:** `JetBrains Mono` (tabular numerals)

## 4. Core Functional Scope (MVP)

1. **Interactive Landing & Instant Scanner (`/`)**
   - Dark `#090E11` diagnostic hero with instant URL scanner input, live monospace step-by-step progress log, and zero-signup Sample Scan launches (`Aura Dental`, `Bosphorus Terrace`).
   - Elevated rounded diagnostic stage with coordinate-pinned alert pills (`SAMPLE SCAN`).
   - Crisp `#F7F9F8` workspace featuring 4-column thin-hairline rubric strip (`Performance 25%`, `Mobile UX 25%`, `Conversion & CTA 30%`, `SEO & Trust 20%`), split *"Shows Its Working"* accordion + sticky monospace evidence panel, dual-engine summary, and honest footer.
2. **Shareable Audit Report (`/report/[id]`) — 3 Spacious Sequential Chapters**
   - **Dark `#090E11` Top Diagnostic Strip:** 3-chapter progress rail (`01. Site Analysis` · `02. Before & After` · `03. WhatsApp & Email`), scanned domain & provenance badges (`Live Scan` / `Sample Scan`, `PageSpeed Live` / `Estimated Speed`, `Gemini` / `Built-in Copy`), overall score (`/100`), plain-language executive summary, share link copy, Print/PDF export, and *"Request Redesign"* drawer trigger.
   - **Chapter 01 — Site Analysis (`#analysis`):** 4-column thin-hairline score cards (`Loading Speed`, `Mobile Experience`, `Lead Conversion`, `Google & Trust`) + spacious 2-column plain-language findings grid (no developer jargon in customer-facing titles; exact DOM proof tucked inside collapsible *"Show technical proof"* toggles) + single collapsed developer telemetry drawer (`HTTP / Server Telemetry` & raw DOM signals).
   - **Sector-Aware Audit Engine (`src/lib/audit/sector.ts`):** Classifies every target into `cafe-restaurant`, `hotel-hospitality`, `clinic-medical`, `ecommerce-retail`, `saas-platform`, or `local-service`. Never flags irrelevant WhatsApp links on cafes, e-commerce stores, or tech platforms; guards JS SPA shells (`youtube.com`, etc.) against false mobile viewport alarms; trusts live Google Lighthouse mobile scores when available.
   - **Real Media & Live Screenshot Pipeline (`html-extractor.ts`, `pagespeed.ts`, `screenshot.ts`):** Extracts target brand `logoUrl` and high-res `galleryImages`, captures live desktop screenshots (Microlink) and mobile screenshots (Google PageSpeed `final-screenshot`) in parallel.
   - **Photo-Led Awwwards Redesign Showcase (`HeroPreviewPanel.tsx`):** Renders real `Before` screenshots + brand-voice `After` concepts using **Full-Bleed Atmospheric Photo Hero** (cafes, hotels, e-commerce) or **60/40 Editorial Photo Split** (clinics, platforms, services) paired with an **Unequal Photo Bento Grid** (`sectionCards` grounded strictly in real site sections).
   - **Chapter 03 — Client View (`?view=client`) vs. Sales Mode:**
     - **Sales Mode (default):** Shows `Satış Modu / Müşteri Görünümü` preview toggle, `Copy Client Link` (`?view=client&lang=...`), and the dark `OutreachPanel` (`WhatsApp` & `Cold Email` drafts pre-filled with the private client URL).
     - **Client View (`?view=client`):** Locks out agency navigation (`New Scan`, `Sample Report`, `Sales Pitch`, `Sales Mode` toggle) and replaces Chapter 03 with the executive `ClientCtaBand` wired to real WhatsApp (`+90 551 134 84 73`), Gmail (`Mucahit7288@gmail.com`), and PDF print export.
   - **Dynamic WhatsApp / LinkedIn OG Image (`/report/[id]/opengraph-image.tsx`):** Server-rendered `1200×630` PNG card showing brand name, domain, overall score badge, 4-category scores, and preview badge.
3. **Signature Motion & Route Transitions (`TransitionProvider` + `LanguageProvider`)**
   - **`New Scan` (`xray-shutter`):** 5-strip alternating obsidian X-Ray film shutter + sweeping mint laser bar.
   - **`Sample Report` / Report Cards (`slide-curtain`):** Two-layer mint ribbon + obsidian editorial slide wipe.
   - **`SiteXray` Logo (`aperture-home`):** Diamond-iris `clip-path` + optical reticle reveal (non-blocking scan pulse when already on `/`).
   - **`EN ↔ TR` Switch (`lang-wave`):** View Transitions API circular wave ripple originating from the clicked button with luminous mint wave crest ring (diagonal wave fallback when unsupported).
3. **Open-Core Audit Engine (`src/lib/audit/`)**
   - `url-safety.ts` — URL normalization, strict SSRF guard (protocol/port/credentials/private IPv4 & IPv6/DNS lookup), manual redirect validation, timeout & byte limits.
   - `html-extractor.ts` — Cheerio signal extraction (title, meta, H1/H2, CTAs, WhatsApp/tel/mailto/forms, viewport, a11y alt coverage, schema, brand & accent hex, monospace telemetry).
   - `pagespeed.ts` — Google PageSpeed Insights v5 adapter with transparent HTTP-telemetry fallback.
   - `scorer.ts` — Deterministic 0–100 rubric across 4 categories with bilingual evidence-backed findings.
   - `ai-teardown.ts` — `@google/genai` (`interactions.create`, `gemini-helium`, structured JSON schema) with Zod validation and deterministic fallback.
   - `outreach.ts` — Bilingual WhatsApp & Cold Email pitch generator.
   - `store.ts` & `rate-limit.ts` — Pluggable persistent store (**Upstash Redis / Vercel KV** → **Supabase Postgres** → local `.data/reports/` or `/tmp` fallback) + in-memory cache + IP sliding-window limiter.
   - `GET /api/health` — Boolean capability & active storage driver health check (zero secrets exposed).
4. **Bilingual Support (`EN` / `TR`)**
   - Instant client-side `EN / TR` switcher persisted in `localStorage` and supported via `?lang=tr|en`.

## 5. Tech Stack & Commands

- Next.js (App Router) + React 19 + TypeScript + Tailwind CSS v4
- Framer Motion + `lucide-react` + `cheerio` + `zod` + `@google/genai`
- Vitest for unit testing
- Windows PowerShell note: use `npm.cmd` / `npx.cmd`.

## 6. Motion & Ergonomics Rules (Arayüz Skilli)

- Single config source: `src/config/site.ts`.
- Custom 60fps `requestAnimationFrame` ease-in-out scroll glide (no CSS `scroll-behavior: smooth`).
- No blanket `0.01ms !important` reduced-motion overrides.
- Outer-wrapper `useInView` + revealed latch so fast scrolls never deadlock headings at `opacity: 0`.
- Cursor-reactive hover polish gated behind `@media (hover: hover) and (pointer: fine)`.
- Clean mobile layout (`390×844`): `0` horizontal overflow, `>= 44×44px` tap targets, safe-area padding.

## 7. Security & Honesty Guardrails

- Strict SSRF protection before any server-side `fetch`.
- `GEMINI_API_KEY` and `PAGESPEED_API_KEY` server-side only.
- Transparent badges when a report is Sample/Demo or when PageSpeed/AI used deterministic fallback.
- Zero fabricated testimonials, fake metrics, or invented client quotes.
