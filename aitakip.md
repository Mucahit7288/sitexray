# aitakip.md — SiteXray Live Progress Tracker

> Last updated: 2027-01-01

## Phase Overview

- [x] **Phase 0:** Project naming agreed (`SiteXray`; companion app `Runway`). Initial `PROJECT_SPEC.md` & `aitakip.md` created.
- [x] **Phase 1:** Live benchmark analysis of 2 high-craft websites completed (`ethiack.com` & `finzu.ai` via `awwwards.com/websites/`).
- [x] **Phase 2:** Design Style #2 confirmed by user (dark `#090E11` top strip + crisp `#F7F9F8` workspace, 4-column hairline score cards, left monospace DOM/server evidence, right sticky Before/After Hero preview, EN+TR toggle, one-click WhatsApp/Email sales pitch).
- [x] **Phase 3:** Scaffold Next.js App Router + TypeScript + Tailwind v4 + Framer Motion + Vitest.
- [x] **Phase 4:** Implement open-core audit engine (`url-safety`, `html-extractor`, `pagespeed`, `scorer`, `ai-teardown`, `outreach`, `store`, `rate-limit`) + unit tests.
- [x] **Phase 5:** Build SiteXray landing page, live scanner flow, shareable `/report/[id]` view, Before/After Hero preview, WhatsApp/Email outreach panel, print/PDF styles, and enquiry drawer.
- [~] **Phase 6:** Live browser verification on desktop (`1440×900`) and mobile (`390×844`), fix any issues, update README & tracker.

## Decisions Log

| Date | Decision | Rationale |
| :--- | :--- | :--- |
| 2026-12-31 | Named web audit + preview product **SiteXray** | Immediately communicates "X-ray of your website" in both TR & EN; strong for sales outreach and GitHub showcase. |
| 2026-12-31 | Benchmarks selected: **Ethiack** + **Finzu** | Ethiack contributes diagnostic monospace rail, alert pins & dark/light flips; Finzu contributes editorial serif hierarchy, hairline metrics & split sticky evidence panel. |
| 2027-01-01 | Confirmed **Design Style #2** + **EN/TR** + **Outreach Pitch** | Sharp dark obsidian top strip (`#090E11`) paired with crisp daylight workspace (`#F7F9F8`), 4-col hairline cards, monospace evidence left, sticky Before/After preview right, one-click copyable WhatsApp/Email sales pitch. |
| 2027-01-01 | Gemini SDK: `@google/genai` `interactions.create` + `gemini-helium` | Current non-deprecated SDK and model with structured JSON output + deterministic offline fallback. |

## Environment Notes

- Working directory: `c:\Users\muham\OneDrive\Desktop\PROJELER\sitexray`
- GitHub repo: `https://github.com/Mucahit7288/sitexray` (branch-per-task workflow)
- Node `v26.14.0`, npm `11.21.3`, git `2.55.0.windows.5`
- Windows PowerShell blocks `npm.ps1` / `npx.ps1` → always use `npm.cmd` and `npx.cmd`.

## Files Created

- `PROJECT_SPEC.md` (v1.0)
- `aitakip.md`

## Issues Caught & Fixed

- *(None yet)*

## Next Steps

1. Finish Phase 3 scaffold & `npm.cmd install`.
2. Build Phase 4 open-core audit engine + Vitest suite.
3. Build Phase 5 Style #2 UI and verify live in browser on desktop & mobile.
