"use client";

import React, { useState } from "react";
import { AlertTriangle, ArrowUpRight, Check, Monitor, Smartphone } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { ExtractedSiteData, HeroBlueprint } from "@/lib/audit/types";

interface HeroPreviewPanelProps {
  extracted: ExtractedSiteData;
  blueprint: HeroBlueprint;
}

export function HeroPreviewPanel({ extracted, blueprint }: HeroPreviewPanelProps) {
  const { locale, dict } = useLanguage();
  const [mode, setMode] = useState<"after" | "before">("after");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

  const accent = blueprint.accentColorHex || "#0B7A4B";

  return (
    <div id="preview" className="lg:sticky lg:top-28 space-y-4 print-break-inside-avoid">
      <div className="rounded-lg border border-hairline bg-surface overflow-hidden shadow-[0_10px_30px_rgba(9,14,17,0.06)] print-surface">
        {/* Panel Header */}
        <div className="px-5 py-4 border-b border-hairline space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold tracking-[-0.015em] text-ink-light">
                {dict.report.previewTitle}
              </h2>
              <p className="text-xs text-muted-light mt-0.5">
                {dict.report.previewSubtitle}
              </p>
            </div>
            <span
              className="inline-flex items-center gap-1.5 font-mono text-[10px] px-2 py-0.5 rounded border border-hairline bg-daylight text-ink-light shrink-0"
              title="Extracted brand accent color"
            >
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/10"
                style={{ backgroundColor: accent }}
              />
              {accent}
            </span>
          </div>

          {/* Toggles: Before/After + Desktop/Mobile */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Before and After preview mode"
              className="inline-flex items-center rounded-md border border-hairline bg-daylight p-0.5"
            >
              <button
                type="button"
                onClick={() => setMode("before")}
                className={`min-h-[36px] px-3 rounded font-mono text-xs transition-colors cursor-pointer ${
                  mode === "before"
                    ? "bg-surface text-ink-light font-semibold shadow-sm"
                    : "text-muted-light hover:text-ink-light"
                }`}
              >
                {dict.report.beforeTab}
              </button>
              <button
                type="button"
                onClick={() => setMode("after")}
                className={`min-h-[36px] px-3 rounded font-mono text-xs transition-colors cursor-pointer ${
                  mode === "after"
                    ? "bg-obsidian text-mint-dark font-semibold"
                    : "text-muted-light hover:text-ink-light"
                }`}
              >
                {dict.report.afterTab}
              </button>
            </div>

            <div
              role="group"
              aria-label="Preview viewport width"
              className="inline-flex items-center rounded-md border border-hairline bg-daylight p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                aria-label={dict.report.desktopToggle}
                className={`min-h-[36px] px-2.5 rounded inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                  viewport === "desktop"
                    ? "bg-surface text-ink-light shadow-sm"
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
                className={`min-h-[36px] px-2.5 rounded inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                  viewport === "mobile"
                    ? "bg-surface text-ink-light shadow-sm"
                    : "text-muted-light hover:text-ink-light"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{dict.report.mobileToggle}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Preview Canvas */}
        <div className="p-4 sm:p-5 bg-daylight daylight-grid flex justify-center">
          <div
            className={`w-full transition-all duration-300 rounded-lg border border-hairline-strong bg-surface overflow-hidden shadow-[0_14px_34px_rgba(9,14,17,0.08)] ${
              viewport === "mobile" ? "max-w-[340px]" : "max-w-full"
            }`}
          >
            {/* Browser URL bar */}
            <div className="px-3.5 py-2 border-b border-hairline bg-[#F1F4F2] flex items-center justify-between gap-2 font-mono text-[10px] text-muted-light">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2 h-2 rounded-full bg-hairline-strong" />
                <span className="w-2 h-2 rounded-full bg-hairline-strong" />
                <span className="w-2 h-2 rounded-full bg-hairline-strong" />
              </div>
              <span className="truncate px-2 py-0.5 rounded bg-surface border border-hairline text-ink-light/80">
                {extracted.domain}
              </span>
              <span
                className={`shrink-0 uppercase tracking-[0.08em] font-semibold ${
                  mode === "after" ? "text-mint-light" : "text-critical"
                }`}
              >
                {mode === "after" ? "AFTER" : "BEFORE"}
              </span>
            </div>

            {mode === "before" ? (
              /* BEFORE: Actual extracted structural snapshot */
              <div className="p-5 sm:p-6 space-y-5 bg-[#FAFAFA]">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-dashed border-hairline-strong">
                  <span className="text-xs font-semibold text-ink-light/70 truncate">
                    {extracted.brandName}
                  </span>
                  <span className="font-mono text-[10px] text-muted-light shrink-0">
                    nav={extracted.navItems.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light">
                    {dict.report.beforeExtractedTitle}
                  </div>
                  <div className="text-xs font-mono px-2.5 py-1.5 rounded bg-surface border border-hairline text-ink-light">
                    {extracted.title || "(missing)"}
                  </div>
                </div>

                {extracted.h1s.length === 0 ? (
                  <div className="rounded-md border border-critical/40 bg-critical/8 p-3.5 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-critical shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-critical">
                        {dict.report.beforeMissingH1}
                      </div>
                      <p className="text-[11px] font-mono text-muted-light">
                        h1_count = 0 · images_missing_alt = {extracted.imagesMissingAlt}/
                        {extracted.imagesTotal}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light">
                      DOM &lt;h1&gt;
                    </span>
                    <div className="text-lg font-bold text-ink-light leading-tight">
                      {extracted.h1s[0]}
                    </div>
                  </div>
                )}

                <p className="text-xs leading-relaxed text-muted-light border-l-2 border-hairline-strong pl-3">
                  {extracted.heroSnippet || extracted.metaDescription || "—"}
                </p>

                <div className="pt-2 space-y-2">
                  <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light">
                    {dict.report.beforeDetectedCtas}
                  </div>
                  {extracted.ctaTexts.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {extracted.ctaTexts.slice(0, 4).map((cta) => (
                        <span
                          key={cta}
                          className="px-2.5 py-1 rounded border border-hairline-strong bg-surface text-xs text-ink-light/80"
                        >
                          {cta}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs font-mono text-critical">
                      {dict.report.beforeNoCta}
                    </div>
                  )}
                </div>

                {/* Diagnostic pins summary */}
                <div className="pt-3 border-t border-hairline flex flex-wrap gap-1.5 font-mono text-[10px]">
                  {!extracted.hasWhatsAppLink && (
                    <span className="px-2 py-0.5 rounded bg-critical/10 text-critical border border-critical/25">
                      NO WHATSAPP
                    </span>
                  )}
                  {!extracted.hasPhoneLink && (
                    <span className="px-2 py-0.5 rounded bg-critical/10 text-critical border border-critical/25">
                      NO TEL: LINK
                    </span>
                  )}
                  {extracted.imagesMissingAlt > 0 && (
                    <span className="px-2 py-0.5 rounded bg-high/10 text-[#9a5504] border border-high/25">
                      {extracted.imagesMissingAlt} NO ALT
                    </span>
                  )}
                  {!extracted.hasSchemaOrg && (
                    <span className="px-2 py-0.5 rounded bg-daylight text-muted-light border border-hairline-strong">
                      NO SCHEMA
                    </span>
                  )}
                </div>
              </div>
            ) : (
              /* AFTER: High-craft redesigned editorial Hero grounded in real site data */
              <div className="bg-surface">
                {/* Redesigned Header */}
                <div className="px-5 py-3.5 border-b border-hairline flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="text-xs font-semibold tracking-[-0.015em] text-ink-light truncate">
                      {blueprint.brandName}
                    </span>
                  </div>
                  {viewport === "desktop" && (
                    <div className="hidden sm:flex items-center gap-3.5 text-[11px] text-muted-light">
                      {blueprint.navItems.slice(0, 4).map((item) => (
                        <span key={item} className="truncate max-w-[82px]">
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                  <span
                    className="shrink-0 text-[10px] font-semibold px-2.5 py-1 rounded text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {blueprint.primaryCta[locale]}
                  </span>
                </div>

                {/* Redesigned Editorial Hero Body */}
                <div className="p-5 sm:p-7 space-y-5">
                  <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded bg-daylight border border-hairline font-mono text-[9.5px] tracking-[0.12em] uppercase text-muted-light">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="truncate max-w-[260px]">
                      {blueprint.eyebrow[locale]}
                    </span>
                  </div>

                  <h3
                    className={`font-serif leading-[1.02] tracking-[-0.02em] text-ink-light ${
                      viewport === "mobile" ? "text-[30px]" : "text-[34px] sm:text-[38px]"
                    }`}
                  >
                    {blueprint.headlineStart[locale]}{" "}
                    <em className="italic font-normal" style={{ color: accent }}>
                      {blueprint.headlineItalic[locale]}
                    </em>
                  </h3>

                  <p className="text-[13px] leading-relaxed text-muted-light max-w-md">
                    {blueprint.subheadline[locale]}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <span
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 rounded-md text-xs font-semibold text-white"
                      style={{ backgroundColor: accent }}
                    >
                      <span>{blueprint.primaryCta[locale]}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                    <span className="inline-flex items-center min-h-[38px] px-4 py-2 rounded-md text-xs font-semibold border border-hairline-strong text-ink-light bg-daylight/60">
                      {blueprint.secondaryCta[locale]}
                    </span>
                  </div>

                  {/* Grounded Capability Hairline Strip */}
                  <div
                    className={`pt-4 border-t border-hairline grid gap-2.5 ${
                      viewport === "mobile" ? "grid-cols-1" : "grid-cols-3"
                    }`}
                  >
                    {blueprint.capabilities.slice(0, 3).map((cap) => (
                      <div
                        key={cap.en}
                        className="flex items-start gap-1.5 text-[11px] leading-snug text-ink-light"
                      >
                        <Check
                          className="w-3.5 h-3.5 shrink-0 mt-0.5"
                          style={{ color: accent }}
                        />
                        <span>{cap[locale]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Honesty footer */}
        <div className="px-5 py-3 border-t border-hairline bg-surface flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-muted-light">
          <span>{dict.report.afterGroundNote}</span>
          <span className="text-mint-light">{dict.report.afterNoFakeNote}</span>
        </div>
      </div>
    </div>
  );
}
