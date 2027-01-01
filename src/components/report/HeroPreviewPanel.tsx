"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Columns2,
  Monitor,
  Smartphone,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { ExtractedSiteData, HeroBlueprint } from "@/lib/audit/types";

interface HeroPreviewPanelProps {
  extracted: ExtractedSiteData;
  blueprint: HeroBlueprint;
}

type PreviewMode = "after" | "before" | "compare";

export function HeroPreviewPanel({ extracted, blueprint }: HeroPreviewPanelProps) {
  const { locale, dict } = useLanguage();
  const [mode, setMode] = useState<PreviewMode>("after");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

  const accent = blueprint.accentColorHex || "#0B7A4B";
  const isCompact = mode === "compare" || viewport === "mobile";

  const gapLabels: string[] = [];
  if (!extracted.hasWhatsAppLink) {
    gapLabels.push(locale === "tr" ? "WhatsApp butonu yok" : "No WhatsApp button");
  }
  if (!extracted.hasPhoneLink) {
    gapLabels.push(locale === "tr" ? "Tek tıkla arama yok" : "No tap-to-call link");
  }
  if (extracted.imagesMissingAlt > 0) {
    gapLabels.push(
      locale === "tr"
        ? `${extracted.imagesMissingAlt} fotoğraf tanımsız`
        : `${extracted.imagesMissingAlt} unlabeled photos`
    );
  }
  if (!extracted.hasSchemaOrg) {
    gapLabels.push(locale === "tr" ? "İşletme kartı eksik" : "Missing business card");
  }

  const renderBeforeCard = (compact: boolean) => (
    <div className="rounded-xl border border-hairline-strong bg-surface overflow-hidden shadow-[0_14px_38px_rgba(9,14,17,0.07)] h-full flex flex-col">
      {/* Browser Bar */}
      <div className="px-4 py-2.5 border-b border-hairline bg-[#F1F4F2] flex items-center justify-between gap-2 font-mono text-[10px] text-muted-light">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-hairline-strong" />
          <span className="w-2.5 h-2.5 rounded-full bg-hairline-strong" />
          <span className="w-2.5 h-2.5 rounded-full bg-hairline-strong" />
        </div>
        <span className="truncate px-2.5 py-0.5 rounded bg-surface border border-hairline text-ink-light/80">
          {extracted.domain}
        </span>
        <span className="shrink-0 uppercase tracking-[0.08em] font-semibold text-critical">
          {locale === "tr" ? "MEVCUT" : "BEFORE"}
        </span>
      </div>

      {/* Snapshot Body */}
      <div
        className={`flex-1 bg-[#FAFAFA] flex flex-col justify-between ${
          compact ? "p-5 sm:p-6 space-y-5" : "p-7 sm:p-10 space-y-7"
        }`}
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-dashed border-hairline-strong">
            <span className="text-sm font-semibold text-ink-light/75 truncate">
              {extracted.brandName}
            </span>
            <span className="font-mono text-[10px] text-muted-light shrink-0">
              {extracted.navItems.length}{" "}
              {locale === "tr" ? "menü öğesi" : "menu items"}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light">
              {dict.report.beforeExtractedTitle}
            </div>
            <div className="text-sm font-medium px-3 py-2 rounded-md bg-surface border border-hairline text-ink-light">
              {extracted.title || (locale === "tr" ? "(Başlık bulunamadı)" : "(No title found)")}
            </div>
          </div>

          {extracted.h1s.length === 0 ? (
            <div className="rounded-lg border border-critical/40 bg-critical/8 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-critical shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-critical">
                  {dict.report.beforeMissingH1}
                </div>
                <p className="text-xs leading-relaxed text-muted-light">
                  {locale === "tr"
                    ? "Yeni ziyaretçiler sayfa açılır açılmaz ne sunduğunuzu net bir başlıkta göremiyor."
                    : "New visitors don't see a strong headline explaining what you offer right when the page loads."}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light">
                {locale === "tr" ? "Mevcut ana başlık" : "Current opening headline"}
              </span>
              <div
                className={`font-bold text-ink-light leading-tight ${
                  compact ? "text-xl" : "text-2xl sm:text-3xl"
                }`}
              >
                {extracted.h1s[0]}
              </div>
            </div>
          )}

          <p className="text-sm leading-relaxed text-muted-light border-l-2 border-hairline-strong pl-4">
            {extracted.heroSnippet || extracted.metaDescription || "—"}
          </p>

          <div className="space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light">
              {dict.report.beforeDetectedCtas}
            </div>
            {extracted.ctaTexts.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {extracted.ctaTexts.slice(0, 4).map((cta) => (
                  <span
                    key={cta}
                    className="px-3 py-1.5 rounded-md border border-hairline-strong bg-surface text-xs font-medium text-ink-light/85"
                  >
                    {cta}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-xs font-medium text-critical">
                {dict.report.beforeNoCta}
              </div>
            )}
          </div>
        </div>

        {/* Plain-language missing points */}
        {gapLabels.length > 0 && (
          <div className="pt-4 border-t border-hairline space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light">
              {dict.report.beforeGapsLabel}
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-medium">
              {gapLabels.map((label) => (
                <span
                  key={label}
                  className="px-2.5 py-1 rounded-md bg-critical/10 text-critical border border-critical/25"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderAfterCard = (compact: boolean) => (
    <div className="rounded-xl border border-hairline-strong bg-surface overflow-hidden shadow-[0_22px_55px_rgba(9,14,17,0.11)] h-full flex flex-col">
      {/* Browser Bar */}
      <div className="px-4 py-2.5 border-b border-hairline bg-[#F1F4F2] flex items-center justify-between gap-2 font-mono text-[10px] text-muted-light">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-hairline-strong" />
          <span className="w-2.5 h-2.5 rounded-full bg-hairline-strong" />
          <span className="w-2.5 h-2.5 rounded-full bg-hairline-strong" />
        </div>
        <span className="truncate px-2.5 py-0.5 rounded bg-surface border border-hairline text-ink-light/80">
          {extracted.domain}
        </span>
        <span className="shrink-0 uppercase tracking-[0.08em] font-semibold text-mint-light">
          {locale === "tr" ? "YENİ" : "AFTER"}
        </span>
      </div>

      {/* Redesigned Navigation Bar */}
      <div
        className={`border-b border-hairline flex items-center justify-between gap-3 ${
          compact ? "px-5 py-3.5" : "px-7 sm:px-10 py-4"
        }`}
      >
        <div className="inline-flex items-center gap-2.5 min-w-0">
          <span
            className="w-3 h-3 rounded-sm shrink-0"
            style={{ backgroundColor: accent }}
          />
          <span className="text-sm font-semibold tracking-[-0.015em] text-ink-light truncate">
            {blueprint.brandName}
          </span>
        </div>

        {!compact && (
          <div className="hidden md:flex items-center gap-6 text-[13px] text-muted-light">
            {blueprint.navItems.slice(0, 4).map((item) => (
              <span key={item} className="truncate max-w-[110px]">
                {item}
              </span>
            ))}
          </div>
        )}

        <span
          className="shrink-0 text-xs font-semibold px-3.5 py-2 rounded-md text-white"
          style={{ backgroundColor: accent }}
        >
          {blueprint.primaryCta[locale]}
        </span>
      </div>

      {/* Spacious Editorial Hero Body */}
      <div
        className={`flex-1 flex flex-col justify-center ${
          compact ? "p-5 sm:p-7 space-y-6" : "p-7 sm:p-12 lg:p-14"
        }`}
      >
        <div
          className={`grid gap-8 items-center ${
            compact ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12 lg:gap-12"
          }`}
        >
          {/* Hero Left: Big Serif Headline + CTA */}
          <div className={compact ? "space-y-5" : "lg:col-span-7 space-y-6"}>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-daylight border border-hairline font-mono text-[10px] tracking-[0.12em] uppercase text-muted-light">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: accent }}
              />
              <span className="truncate max-w-[300px]">
                {blueprint.eyebrow[locale]}
              </span>
            </div>

            <h3
              className={`font-serif leading-[1.01] tracking-[-0.02em] text-ink-light ${
                compact
                  ? "text-[34px] sm:text-[38px]"
                  : "text-[42px] sm:text-[54px] lg:text-[60px]"
              }`}
            >
              {blueprint.headlineStart[locale]}{" "}
              <em className="italic font-normal" style={{ color: accent }}>
                {blueprint.headlineItalic[locale]}
              </em>
            </h3>

            <p
              className={`leading-relaxed text-muted-light max-w-xl ${
                compact ? "text-sm" : "text-[15px] sm:text-base"
              }`}
            >
              {blueprint.subheadline[locale]}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span
                className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-md text-sm font-semibold text-white shadow-sm"
                style={{ backgroundColor: accent }}
              >
                <span>{blueprint.primaryCta[locale]}</span>
                <ArrowUpRight className="w-4 h-4" />
              </span>
              <span className="inline-flex items-center min-h-[46px] px-5 py-2.5 rounded-md text-sm font-semibold border border-hairline-strong text-ink-light bg-daylight/60">
                {blueprint.secondaryCta[locale]}
              </span>
            </div>
          </div>

          {/* Hero Right: Grounded Visual Action & Benefit Card */}
          <div className={compact ? "" : "lg:col-span-5"}>
            <div className="rounded-xl border border-hairline bg-daylight p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-hairline">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-light">
                  {dict.report.afterChecklistTitle}
                </span>
                <span
                  className="px-2 py-0.5 rounded font-mono text-[9.5px] tracking-[0.08em] text-white"
                  style={{ backgroundColor: accent }}
                >
                  {dict.report.afterBadge}
                </span>
              </div>

              <div className="space-y-3">
                {blueprint.capabilities.slice(0, 3).map((cap, idx) => (
                  <div
                    key={cap.en}
                    className="flex items-center gap-3 rounded-lg bg-surface border border-hairline px-3.5 py-3"
                  >
                    <span
                      className="w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: accent }}
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-ink-light leading-snug">
                        {cap[locale]}
                      </div>
                      <div className="font-mono text-[10px] text-muted-light mt-0.5">
                        0{idx + 1} · {blueprint.navItems[idx] || blueprint.brandName}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section id="preview" className="space-y-6 print-break-inside-avoid">
      {/* Chapter 02 Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <p className="font-mono text-[11px] tracking-[0.14em] text-mint-light uppercase">
            {dict.report.chapter2Eyebrow}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] leading-[1.06] tracking-[-0.015em] text-ink-light">
            {dict.report.chapter2TitleStart}{" "}
            <em className="italic text-mint-light font-normal">
              {dict.report.chapter2TitleItalic}
            </em>
          </h2>
          <p className="text-sm sm:text-[15px] leading-relaxed text-muted-light">
            {dict.report.chapter2Subtitle}
          </p>
        </div>

        {/* Mode & Viewport Controls */}
        <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
          <span
            className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-2 rounded-md border border-hairline bg-surface text-ink-light"
            title="Extracted brand accent color"
          >
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/10"
              style={{ backgroundColor: accent }}
            />
            {accent}
          </span>

          <div
            role="tablist"
            aria-label="Preview view mode"
            className="inline-flex items-center rounded-md border border-hairline bg-surface p-0.5 shadow-sm"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "after"}
              onClick={() => setMode("after")}
              className={`min-h-[38px] px-3.5 rounded font-mono text-xs transition-colors cursor-pointer ${
                mode === "after"
                  ? "bg-obsidian text-mint-dark font-semibold"
                  : "text-muted-light hover:text-ink-light"
              }`}
            >
              {dict.report.afterTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "before"}
              onClick={() => setMode("before")}
              className={`min-h-[38px] px-3.5 rounded font-mono text-xs transition-colors cursor-pointer ${
                mode === "before"
                  ? "bg-obsidian text-ink-dark font-semibold"
                  : "text-muted-light hover:text-ink-light"
              }`}
            >
              {dict.report.beforeTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "compare"}
              onClick={() => setMode("compare")}
              className={`hidden md:inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded font-mono text-xs transition-colors cursor-pointer ${
                mode === "compare"
                  ? "bg-obsidian text-mint-dark font-semibold"
                  : "text-muted-light hover:text-ink-light"
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              {dict.report.compareTab}
            </button>
          </div>

          {mode !== "compare" && (
            <div
              role="group"
              aria-label="Preview viewport width"
              className="inline-flex items-center rounded-md border border-hairline bg-surface p-0.5 shadow-sm"
            >
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                aria-label={dict.report.desktopToggle}
                className={`min-h-[38px] px-2.5 rounded inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                  viewport === "desktop"
                    ? "bg-daylight text-ink-light font-semibold"
                    : "text-muted-light hover:text-ink-light"
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{dict.report.desktopToggle}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                aria-label={dict.report.mobileToggle}
                className={`min-h-[38px] px-2.5 rounded inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                  viewport === "mobile"
                    ? "bg-daylight text-ink-light font-semibold"
                    : "text-muted-light hover:text-ink-light"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{dict.report.mobileToggle}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Full-Width Cinema Showcase Stage */}
      <div className="rounded-xl border border-hairline bg-surface overflow-hidden shadow-[0_8px_28px_rgba(9,14,17,0.05)] print-surface">
        <div className="p-4 sm:p-8 lg:p-10 bg-daylight daylight-grid flex justify-center">
          {mode === "compare" ? (
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {renderBeforeCard(true)}
              {renderAfterCard(true)}
            </div>
          ) : (
            <div
              className={`w-full transition-all duration-300 ${
                viewport === "mobile" ? "max-w-[390px]" : "max-w-full"
              }`}
            >
              {mode === "before"
                ? renderBeforeCard(isCompact)
                : renderAfterCard(isCompact)}
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-hairline bg-surface flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-light">
          <span>{dict.report.afterGroundNote}</span>
          <span className="text-mint-light">{dict.report.afterNoFakeNote}</span>
        </div>
      </div>
    </section>
  );
}
