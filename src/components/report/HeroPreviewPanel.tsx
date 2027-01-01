"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  Check,
  Columns2,
  Mail,
  MessageCircle,
  Monitor,
  Phone,
  Smartphone,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { ExtractedSiteData, HeroBlueprint } from "@/lib/audit/types";

interface HeroPreviewPanelProps {
  extracted: ExtractedSiteData;
  blueprint: HeroBlueprint;
}

type PreviewMode = "after" | "before" | "compare";
type LuxuryTheme = "editorial" | "obsidian" | "boutique";

interface ThemePalette {
  pageBg: string;
  headerBg: string;
  bandBg: string;
  cardBg: string;
  border: string;
  ink: string;
  muted: string;
  accent: string;
  ctaText: string;
  swatch: string;
  contactBg: string;
  contactInk: string;
  contactMuted: string;
  footerBg: string;
  footerInk: string;
}

export function HeroPreviewPanel({ extracted, blueprint }: HeroPreviewPanelProps) {
  const { locale, dict } = useLanguage();
  const [mode, setMode] = useState<PreviewMode>("after");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [theme, setTheme] = useState<LuxuryTheme>("editorial");
  const [beforeScroll, setBeforeScroll] = useState({ pct: 0, moved: false });
  const [afterScroll, setAfterScroll] = useState({ pct: 0, moved: false });

  const brandAccent = blueprint.accentColorHex || "#0B7A4B";
  const isCompact = mode === "compare" || viewport === "mobile";

  const themes: Record<LuxuryTheme, ThemePalette> = {
    editorial: {
      pageBg: "#FFFFFF",
      headerBg: "rgba(255,255,255,0.95)",
      bandBg: "#F7F9F8",
      cardBg: "#FFFFFF",
      border: "#E1E7E4",
      ink: "#0E171B",
      muted: "#4F6269",
      accent: brandAccent,
      ctaText: "#FFFFFF",
      swatch: "#FFFFFF",
      contactBg: "#090E11",
      contactInk: "#F2F6F4",
      contactMuted: "#8EA1A8",
      footerBg: "#060A0C",
      footerInk: "#8EA1A8",
    },
    obsidian: {
      pageBg: "#090E11",
      headerBg: "rgba(9,14,17,0.94)",
      bandBg: "#0F161B",
      cardBg: "#141D23",
      border: "#1E2A31",
      ink: "#F2F6F4",
      muted: "#8EA1A8",
      accent: "#2FE59B",
      ctaText: "#090E11",
      swatch: "#090E11",
      contactBg: "#060A0C",
      contactInk: "#F2F6F4",
      contactMuted: "#8EA1A8",
      footerBg: "#040709",
      footerInk: "#6F8188",
    },
    boutique: {
      pageBg: "#FAF6F0",
      headerBg: "rgba(250,246,240,0.95)",
      bandBg: "#F2EAE0",
      cardBg: "#FDFBF8",
      border: "#E2D6C6",
      ink: "#1C1815",
      muted: "#65584D",
      accent: "#8A5A3B",
      ctaText: "#FAF6F0",
      swatch: "#C6A07C",
      contactBg: "#1C1815",
      contactInk: "#FAF6F0",
      contactMuted: "#C2B5A7",
      footerBg: "#14110E",
      footerInk: "#A89B8E",
    },
  };

  const t = themes[theme];
  const accent = t.accent;

  const handleScroll = (
    e: React.UIEvent<HTMLDivElement>,
    setter: React.Dispatch<React.SetStateAction<{ pct: number; moved: boolean }>>
  ) => {
    const el = e.currentTarget;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const pct = Math.min(100, Math.round((el.scrollTop / max) * 100));
    setter({ pct, moved: el.scrollTop > 20 });
  };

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

  const sectionTopics =
    extracted.h2s.length > 0
      ? extracted.h2s.slice(0, 3)
      : blueprint.navItems.slice(0, 3);

  const frameHeightClass =
    mode === "compare"
      ? "h-[520px] sm:h-[560px]"
      : viewport === "mobile"
        ? "h-[560px]"
        : "h-[540px] sm:h-[600px]";

  const renderChromeBar = (tag: "before" | "after", pct: number, isPhoneFrame: boolean) => (
    <div className="shrink-0 relative bg-[#F1F4F2] border-b border-hairline">
      {isPhoneFrame && (
        <div className="px-4 pt-2 pb-1 flex items-center justify-between font-mono text-[9.5px] text-ink-light/70">
          <span>9:41</span>
          <span className="w-16 h-3 rounded-full bg-obsidian/90" />
          <span>5G</span>
        </div>
      )}
      <div className="px-4 py-2.5 flex items-center justify-between gap-2 font-mono text-[10px] text-muted-light">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-hairline-strong" />
          <span className="w-2.5 h-2.5 rounded-full bg-hairline-strong" />
          <span className="w-2.5 h-2.5 rounded-full bg-hairline-strong" />
        </div>
        <span className="truncate px-2.5 py-0.5 rounded bg-surface border border-hairline text-ink-light/80">
          {extracted.domain}
        </span>
        <span
          className={`shrink-0 uppercase tracking-[0.08em] font-semibold ${
            tag === "after" ? "text-mint-light" : "text-critical"
          }`}
        >
          {tag === "after"
            ? locale === "tr"
              ? "YENİ"
              : "AFTER"
            : locale === "tr"
              ? "MEVCUT"
              : "BEFORE"}
        </span>
      </div>
      {/* Scroll progress hairline */}
      <div className="h-[2px] w-full bg-hairline/60 overflow-hidden">
        <div
          className="h-full transition-[width] duration-75"
          style={{
            width: `${pct}%`,
            backgroundColor: tag === "after" ? accent : "#E03A3A",
          }}
        />
      </div>
    </div>
  );

  const renderScrollHint = (visible: boolean) => (
    <div
      aria-hidden={!visible}
      className={`no-print pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-obsidian/90 border border-obsidian-line text-ink-dark font-mono text-[10px] tracking-[0.04em] shadow-lg transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      }`}
    >
      <span className="whitespace-nowrap">{dict.report.scrollHint}</span>
      <ArrowDown className="w-3 h-3 text-mint-dark" />
    </div>
  );

  const renderBeforeCard = (compact: boolean) => (
    <div className="relative rounded-xl border border-hairline-strong bg-surface overflow-hidden shadow-[0_14px_38px_rgba(9,14,17,0.07)] flex flex-col">
      {renderChromeBar("before", beforeScroll.pct, viewport === "mobile" && mode !== "compare")}

      {/* Scrollable full-page current snapshot */}
      <div
        onScroll={(e) => handleScroll(e, setBeforeScroll)}
        className={`${frameHeightClass} overflow-y-auto mono-scroll bg-[#FAFAFA]`}
      >
        {/* 1. Opening screen */}
        <div
          className={`border-b border-dashed border-hairline-strong space-y-5 ${
            compact ? "p-5 sm:p-6" : "p-7 sm:p-10"
          }`}
        >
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
              {extracted.title ||
                (locale === "tr" ? "(Başlık bulunamadı)" : "(No title found)")}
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

          {gapLabels.length > 0 && (
            <div className="pt-2 space-y-2">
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

        {/* 2. Mid-page flat content flow */}
        <div
          className={`border-b border-dashed border-hairline-strong space-y-4 ${
            compact ? "p-5 sm:p-6" : "p-7 sm:p-10"
          }`}
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-light">
            {dict.report.beforeSectionsTitle}
          </div>

          <div className={`grid gap-3 ${compact ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3"}`}>
            {sectionTopics.map((topic, i) => (
              <div
                key={`${topic}-${i}`}
                className="rounded-md border border-dashed border-hairline-strong bg-surface/70 p-4 space-y-2"
              >
                <div className="text-xs font-semibold text-ink-light/70">{topic}</div>
                <div className="h-2 w-full rounded bg-hairline" />
                <div className="h-2 w-4/5 rounded bg-hairline" />
                {extracted.imagesMissingAlt > i && (
                  <span className="inline-block mt-1 font-mono text-[9.5px] px-1.5 py-0.5 rounded bg-high/10 text-[#9a5504] border border-high/25">
                    {locale === "tr" ? "Fotoğraf açıklaması yok" : "Unlabeled photo"}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 3. Bottom contact friction block */}
        <div className={`space-y-4 pb-14 ${compact ? "p-5 sm:p-6" : "p-7 sm:p-10"}`}>
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-light">
            {dict.report.beforeContactTitle}
          </div>
          <div className="rounded-lg border border-dashed border-hairline-strong bg-surface p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border ${
                  extracted.hasWhatsAppLink
                    ? "bg-mint-light/10 text-mint-light border-mint-light/25"
                    : "bg-critical/10 text-critical border-critical/25"
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp:{" "}
                {extracted.hasWhatsAppLink
                  ? locale === "tr"
                    ? "Var"
                    : "Found"
                  : locale === "tr"
                    ? "Yok"
                    : "Missing"}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border ${
                  extracted.hasPhoneLink
                    ? "bg-mint-light/10 text-mint-light border-mint-light/25"
                    : "bg-critical/10 text-critical border-critical/25"
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                {locale === "tr" ? "Tek tık arama" : "Tap-to-call"}:{" "}
                {extracted.hasPhoneLink
                  ? locale === "tr"
                    ? "Var"
                    : "Found"
                  : locale === "tr"
                    ? "Yok"
                    : "Missing"}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-light">
              {locale === "tr"
                ? "Ziyaretçiler sayfayı aşağı kaydırdığında hızlı WhatsApp veya doğrudan arama yönlendirmesi bulamadan çıkabilir."
                : "Visitors scrolling to the bottom may drop off if there is no clear one-tap WhatsApp or phone action."}
            </p>
          </div>
        </div>
      </div>

      {renderScrollHint(!beforeScroll.moved)}
    </div>
  );

  const renderAfterCard = (compact: boolean) => (
    <div
      className="relative rounded-xl border overflow-hidden shadow-[0_22px_55px_rgba(9,14,17,0.14)] flex flex-col transition-colors duration-300"
      style={{ backgroundColor: t.pageBg, borderColor: t.border }}
    >
      {renderChromeBar("after", afterScroll.pct, viewport === "mobile" && mode !== "compare")}

      {/* Scrollable full-page redesigned concept */}
      <div
        onScroll={(e) => handleScroll(e, setAfterScroll)}
        className={`${frameHeightClass} overflow-y-auto mono-scroll transition-colors duration-300`}
        style={{ backgroundColor: t.pageBg }}
      >
        {/* Sticky inside-preview header */}
        <div
          className={`sticky top-0 z-10 backdrop-blur border-b flex items-center justify-between gap-3 transition-colors duration-300 ${
            compact ? "px-5 py-3" : "px-7 sm:px-10 py-3.5"
          }`}
          style={{ backgroundColor: t.headerBg, borderColor: t.border }}
        >
          <div className="inline-flex items-center gap-2.5 min-w-0">
            <span
              className="w-3 h-3 rounded-sm shrink-0"
              style={{ backgroundColor: accent }}
            />
            <span
              className="text-sm font-semibold tracking-[-0.015em] truncate"
              style={{ color: t.ink }}
            >
              {blueprint.brandName}
            </span>
          </div>

          {!compact && (
            <div
              className="hidden md:flex items-center gap-6 text-[13px]"
              style={{ color: t.muted }}
            >
              {blueprint.navItems.slice(0, 4).map((item) => (
                <span key={item} className="truncate max-w-[110px]">
                  {item}
                </span>
              ))}
            </div>
          )}

          <span
            className={`shrink-0 font-semibold rounded-md whitespace-nowrap ${
              compact
                ? "text-[10.5px] px-2.5 py-1.5 max-w-[165px] truncate"
                : "text-xs px-3.5 py-2"
            }`}
            style={{ backgroundColor: accent, color: t.ctaText }}
          >
            {blueprint.primaryCta[locale]}
          </span>
        </div>

        {/* 1. Spacious Editorial Hero */}
        <div
          className={`border-b transition-colors duration-300 ${
            compact ? "p-5 sm:p-7 space-y-6" : "p-7 sm:p-12 lg:p-14"
          }`}
          style={{ borderColor: t.border }}
        >
          <div
            className={`grid gap-8 items-center ${
              compact ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12 lg:gap-12"
            }`}
          >
            <div className={compact ? "space-y-4" : "lg:col-span-7 space-y-6"}>
              <div
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded border font-mono text-[10px] tracking-[0.1em] uppercase max-w-full"
                style={{
                  backgroundColor: t.bandBg,
                  borderColor: t.border,
                  color: t.muted,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: accent }}
                />
                <span className="leading-snug break-words">
                  {blueprint.eyebrow[locale]}
                </span>
              </div>

              <h3
                className={`font-serif leading-[1.02] tracking-[-0.02em] ${
                  compact
                    ? "text-[32px] sm:text-[36px]"
                    : "text-[42px] sm:text-[54px] lg:text-[58px]"
                }`}
                style={{ color: t.ink }}
              >
                {blueprint.headlineStart[locale]}{" "}
                <em className="italic font-normal" style={{ color: accent }}>
                  {blueprint.headlineItalic[locale]}
                </em>
              </h3>

              <p
                className={`leading-relaxed max-w-xl ${
                  compact ? "text-sm" : "text-[15px] sm:text-base"
                }`}
                style={{ color: t.muted }}
              >
                {blueprint.subheadline[locale]}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md text-sm font-semibold shadow-sm"
                  style={{ backgroundColor: accent, color: t.ctaText }}
                >
                  <span>{blueprint.primaryCta[locale]}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </span>
                <span
                  className="inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-md text-sm font-semibold border"
                  style={{
                    borderColor: t.border,
                    backgroundColor: t.bandBg,
                    color: t.ink,
                  }}
                >
                  {blueprint.secondaryCta[locale]}
                </span>
              </div>
            </div>

            <div className={compact ? "" : "lg:col-span-5"}>
              <div
                className="rounded-xl border p-5 space-y-3.5 transition-colors duration-300"
                style={{ backgroundColor: t.bandBg, borderColor: t.border }}
              >
                <div
                  className="flex items-center justify-between gap-2 pb-3 border-b"
                  style={{ borderColor: t.border }}
                >
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.1em]"
                    style={{ color: t.muted }}
                  >
                    {dict.report.afterChecklistTitle}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded font-mono text-[9px] tracking-[0.06em] shrink-0"
                    style={{ backgroundColor: accent, color: t.ctaText }}
                  >
                    {dict.report.afterBadge}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {blueprint.capabilities.slice(0, 3).map((cap, idx) => (
                    <div
                      key={cap.en}
                      className="flex items-center gap-3 rounded-lg border px-3.5 py-2.5"
                      style={{ backgroundColor: t.cardBg, borderColor: t.border }}
                    >
                      <span
                        className="w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0"
                        style={{ backgroundColor: accent, color: t.ctaText }}
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </span>
                      <div className="min-w-0">
                        <div
                          className="text-xs sm:text-sm font-medium leading-snug"
                          style={{ color: t.ink }}
                        >
                          {cap[locale]}
                        </div>
                        <div
                          className="font-mono text-[10px] mt-0.5"
                          style={{ color: t.muted }}
                        >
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

        {/* 2. Structured Mid-Page Section Flow */}
        <div
          className={`border-b space-y-5 transition-colors duration-300 ${
            compact ? "p-5 sm:p-7" : "p-7 sm:p-12"
          }`}
          style={{ backgroundColor: t.bandBg, borderColor: t.border }}
        >
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-1">
              <div
                className="font-mono text-[10px] uppercase tracking-[0.12em]"
                style={{ color: t.muted }}
              >
                {dict.report.afterSectionsTitle}
              </div>
              <h4
                className="font-serif text-2xl sm:text-3xl"
                style={{ color: t.ink }}
              >
                {blueprint.brandName}
              </h4>
            </div>
          </div>

          <div
            className={`grid gap-4 ${
              compact ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3"
            }`}
          >
            {sectionTopics.map((topic, idx) => (
              <div
                key={`${topic}-${idx}`}
                className="rounded-lg border p-5 space-y-3"
                style={{ backgroundColor: t.cardBg, borderColor: t.border }}
              >
                <span
                  className="font-mono text-[10px] tracking-[0.12em]"
                  style={{ color: accent }}
                >
                  0{idx + 1}
                </span>
                <div
                  className="text-base font-semibold"
                  style={{ color: t.ink }}
                >
                  {topic}
                </div>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: t.muted }}
                >
                  {locale === "tr"
                    ? `${blueprint.brandName} için net başlık, kısa açıklama ve doğrudan iletişim bağlantısı içeren düzenli bölüm.`
                    : `Clear heading, concise copy, and direct inquiry link organized cleanly for ${blueprint.brandName}.`}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 3. High-Contrast Direct Contact Band */}
        <div
          className={`transition-colors duration-300 ${
            compact
              ? "p-6 space-y-4"
              : "p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          }`}
          style={{ backgroundColor: t.contactBg, color: t.contactInk }}
        >
          <div className="space-y-2 max-w-md">
            <div
              className="font-mono text-[10px] uppercase tracking-[0.14em]"
              style={{ color: theme === "boutique" ? "#D6B08E" : "#2FE59B" }}
            >
              {extracted.domain}
            </div>
            <h4 className="font-serif text-2xl sm:text-3xl leading-tight">
              {dict.report.afterContactTitle}
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-md text-xs font-semibold"
              style={{ backgroundColor: accent, color: t.ctaText }}
            >
              <MessageCircle className="w-4 h-4" />
              {blueprint.primaryCta[locale]}
            </span>
            <span
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-md border text-xs font-medium"
              style={{ borderColor: "rgba(255,255,255,0.18)", color: t.contactInk }}
            >
              <Mail
                className="w-3.5 h-3.5"
                style={{ color: theme === "boutique" ? "#D6B08E" : "#2FE59B" }}
              />
              {locale === "tr" ? "E-posta" : "Email"}
            </span>
          </div>
        </div>

        {/* 4. Clean Brand Footer */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] pb-14 ${
            compact ? "px-5 py-4" : "px-8 sm:px-12 py-5"
          }`}
          style={{ backgroundColor: t.footerBg, color: t.footerInk }}
        >
          <span>© {blueprint.brandName}</span>
          <span>{blueprint.navItems.slice(0, 4).join(" · ")}</span>
        </div>
      </div>

      {renderScrollHint(!afterScroll.moved)}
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

      {/* Full-Width Scrollable Cinema Showcase Stage */}
      <div className="rounded-xl border border-hairline bg-surface overflow-hidden shadow-[0_8px_28px_rgba(9,14,17,0.05)] print-surface">
        {/* 3 Luxury Aesthetic Theme Switcher */}
        {mode !== "before" && (
          <div className="no-print px-5 sm:px-8 py-3 border-b border-hairline bg-surface flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-light">
              {dict.report.themes.label}
            </span>
            <div
              role="group"
              aria-label="Luxury redesign theme"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: "editorial", label: dict.report.themes.editorial },
                  { id: "obsidian", label: dict.report.themes.obsidian },
                  { id: "boutique", label: dict.report.themes.boutique },
                ] as const
              ).map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTheme(item.id)}
                    className={`inline-flex items-center gap-2 min-h-[34px] px-3 rounded-md border font-mono text-[11px] transition-colors cursor-pointer ${
                      active
                        ? "bg-obsidian text-ink-dark border-obsidian"
                        : "bg-daylight text-muted-light border-hairline hover:border-hairline-strong hover:text-ink-light"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: themes[item.id].swatch }}
                    />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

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
