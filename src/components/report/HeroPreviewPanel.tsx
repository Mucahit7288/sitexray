"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  Camera,
  Check,
  Columns2,
  Mail,
  MessageCircle,
  Monitor,
  Smartphone,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { getFallbackSectorPhotos, getSectorInfo } from "@/lib/audit/sector";
import type { AuditReport } from "@/lib/audit/types";

interface HeroPreviewPanelProps {
  report: AuditReport;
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
  footerBg: string;
  footerInk: string;
}

export function HeroPreviewPanel({ report }: HeroPreviewPanelProps) {
  const { locale, dict } = useLanguage();
  const [mode, setMode] = useState<PreviewMode>("after");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [theme, setTheme] = useState<LuxuryTheme>("editorial");
  const [beforeScroll, setBeforeScroll] = useState({ pct: 0, moved: false });
  const [afterScroll, setAfterScroll] = useState({ pct: 0, moved: false });
  const [logoFailed, setLogoFailed] = useState(false);
  const [desktopShotFailed, setDesktopShotFailed] = useState(false);
  const [mobileShotFailed, setMobileShotFailed] = useState(false);
  const [brokenPhotos, setBrokenPhotos] = useState<Record<string, boolean>>({});

  const { extracted } = report;
  const blueprint = report.teardown.heroBlueprint;
  const sector = report.sector ?? "local-service";
  const sectorInfo = getSectorInfo(sector);
  const heroStyle = report.heroStyle ?? sectorInfo.heroStyle;
  const media = report.media ?? {
    logoUrl: extracted.logoUrl || "",
    galleryImages: extracted.galleryImages || [],
    desktopScreenshotUrl: null,
    mobileScreenshotDataUrl: null,
  };

  const fallbackPhotos = getFallbackSectorPhotos(sector);
  const validRealPhotos = (media.galleryImages || []).filter(
    (url) => url && !brokenPhotos[url]
  );
  const usingRealPhotos = validRealPhotos.length > 0;
  const photos = usingRealPhotos
    ? [...validRealPhotos, ...fallbackPhotos]
    : fallbackPhotos;

  const brandAccent = blueprint.accentColorHex || "#0B7A4B";
  const isCompact = mode === "compare" || viewport === "mobile";

  const themes: Record<LuxuryTheme, ThemePalette> = {
    editorial: {
      pageBg: "#FFFFFF",
      headerBg: "rgba(255,255,255,0.92)",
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
      footerBg: "#060A0C",
      footerInk: "#8EA1A8",
    },
    obsidian: {
      pageBg: "#090E11",
      headerBg: "rgba(9,14,17,0.92)",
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
      footerBg: "#040709",
      footerInk: "#6F8188",
    },
    boutique: {
      pageBg: "#FAF6F0",
      headerBg: "rgba(250,246,240,0.94)",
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

  const markBrokenPhoto = (url: string) => {
    setBrokenPhotos((prev) => ({ ...prev, [url]: true }));
  };

  // Sector-aware honest gap labels (NEVER complain about WhatsApp on cafes/tech platforms!)
  const gapLabels: string[] = [];
  if (sectorInfo.expectsDirectWhatsApp && !extracted.hasWhatsAppLink) {
    gapLabels.push(locale === "tr" ? "WhatsApp butonu yok" : "No WhatsApp button");
  }
  if (sectorInfo.expectsDirectWhatsApp && !extracted.hasPhoneLink) {
    gapLabels.push(locale === "tr" ? "Tek tıkla arama yok" : "No tap-to-call link");
  }
  if (extracted.imagesMissingAlt > 0) {
    gapLabels.push(
      locale === "tr"
        ? `${extracted.imagesMissingAlt} fotoğraf tanımsız`
        : `${extracted.imagesMissingAlt} unlabeled photos`
    );
  }
  if (!extracted.ogImage) {
    gapLabels.push(locale === "tr" ? "Paylaşım kapak fotosu yok" : "No share cover photo");
  }
  if (extracted.h1s.length === 0 && !extracted.isLikelySpaShell) {
    gapLabels.push(locale === "tr" ? "Ana başlık eksik" : "Missing main headline");
  }

  // Backward-compatible sectionCards fallback for older stored reports
  const sectionCards =
    blueprint.sectionCards && blueprint.sectionCards.length >= 3
      ? blueprint.sectionCards.slice(0, 3)
      : (extracted.h2s.length >= 3
          ? extracted.h2s.slice(0, 3)
          : blueprint.navItems.slice(0, 3)
        ).map((topic) => ({
          title: { en: topic, tr: topic },
          description: {
            en: `Explore ${topic.toLowerCase()} with clear visual hierarchy at ${blueprint.brandName}.`,
            tr: `${blueprint.brandName} bünyesindeki ${topic.toLowerCase()} deneyimini net bir görsel düzenle keşfedin.`,
          },
        }));

  const frameHeightClass =
    mode === "compare"
      ? "h-[540px] sm:h-[600px]"
      : viewport === "mobile"
        ? "h-[580px]"
        : "h-[580px] sm:h-[640px]";

  const renderChromeBar = (
    tag: "before" | "after",
    pct: number,
    isPhoneFrame: boolean
  ) => (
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
      className={`no-print pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-obsidian/90 border border-obsidian-line text-ink-dark font-mono text-[10px] tracking-[0.04em] shadow-lg transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      }`}
    >
      <span className="whitespace-nowrap">{dict.report.scrollHint}</span>
      <ArrowDown className="w-3 h-3 text-mint-dark" />
    </div>
  );

  const activeBeforeScreenshot =
    viewport === "mobile" && mode !== "compare"
      ? !mobileShotFailed && media.mobileScreenshotDataUrl
        ? media.mobileScreenshotDataUrl
        : !desktopShotFailed && media.desktopScreenshotUrl
          ? media.desktopScreenshotUrl
          : null
      : !desktopShotFailed && media.desktopScreenshotUrl
        ? media.desktopScreenshotUrl
        : !mobileShotFailed && media.mobileScreenshotDataUrl
          ? media.mobileScreenshotDataUrl
          : null;

  const isMobileShotShown =
    activeBeforeScreenshot !== null &&
    activeBeforeScreenshot === media.mobileScreenshotDataUrl;

  const renderBeforeCard = (compact: boolean) => (
    <div className="relative rounded-xl border border-hairline-strong bg-surface overflow-hidden shadow-[0_14px_38px_rgba(9,14,17,0.07)] flex flex-col">
      {renderChromeBar(
        "before",
        beforeScroll.pct,
        viewport === "mobile" && mode !== "compare"
      )}

      <div
        onScroll={(e) => handleScroll(e, setBeforeScroll)}
        className={`${frameHeightClass} overflow-y-auto mono-scroll bg-[#FAFAFA]`}
      >
        {/* LIVE REAL SCREENSHOT OF TARGET SITE */}
        {activeBeforeScreenshot ? (
          <div className="relative border-b border-hairline bg-obsidian">
            <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-obsidian/85 backdrop-blur border border-mint-dark/40 font-mono text-[9.5px] tracking-[0.1em] text-mint-dark uppercase">
              <Camera className="w-3 h-3" />
              <span>
                {locale === "tr" ? "CANLI EKRAN GÖRÜNTÜSÜ" : "LIVE CAPTURE"}
              </span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeBeforeScreenshot}
              alt={`${extracted.brandName} current website screenshot`}
              onError={() => {
                if (isMobileShotShown) setMobileShotFailed(true);
                else setDesktopShotFailed(true);
              }}
              className="w-full h-auto block object-cover object-top"
            />
          </div>
        ) : (
          /* Fallback structured card when no live screenshot is available (e.g. sample fixtures) */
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

            {extracted.h1s.length === 0 && !extracted.isLikelySpaShell ? (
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
              <div
                className={`font-bold text-ink-light leading-tight ${
                  compact ? "text-xl" : "text-2xl sm:text-3xl"
                }`}
              >
                {extracted.h1s[0] || extracted.title}
              </div>
            )}

            <p className="text-sm leading-relaxed text-muted-light border-l-2 border-hairline-strong pl-4">
              {extracted.heroSnippet || extracted.metaDescription || "—"}
            </p>
          </div>
        )}

        {/* Diagnostic summary strip below screenshot */}
        <div
          className={`space-y-4 pb-16 ${
            compact ? "p-5 sm:p-6" : "p-6 sm:p-8"
          }`}
        >
          <div className="space-y-1">
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light">
              {dict.report.beforeExtractedTitle}
            </div>
            <div className="text-sm font-medium px-3 py-2 rounded-md bg-surface border border-hairline text-ink-light">
              {extracted.title ||
                (locale === "tr" ? "(Başlık bulunamadı)" : "(No title found)")}
            </div>
          </div>

          {gapLabels.length > 0 && (
            <div className="space-y-2">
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

          {extracted.h2s.length > 0 && (
            <div className="space-y-2 pt-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light">
                {dict.report.beforeSectionsTitle}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {extracted.h2s.slice(0, 5).map((h2) => (
                  <span
                    key={h2}
                    className="px-2.5 py-1 rounded bg-surface border border-hairline text-xs text-ink-light/80"
                  >
                    {h2}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {renderScrollHint(!beforeScroll.moved)}
    </div>
  );

  const renderBrandMark = () => {
    if (media.logoUrl && !logoFailed) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={media.logoUrl}
          alt={blueprint.brandName}
          onError={() => setLogoFailed(true)}
          className="h-7 w-auto max-w-[120px] object-contain shrink-0 rounded-sm bg-white/90 px-1 py-0.5"
        />
      );
    }
    return (
      <span
        className="w-3 h-3 rounded-sm shrink-0"
        style={{ backgroundColor: accent }}
      />
    );
  };

  const renderAfterCard = (compact: boolean) => (
    <div
      className="relative rounded-xl border overflow-hidden shadow-[0_24px_60px_rgba(9,14,17,0.16)] flex flex-col transition-colors duration-300"
      style={{ backgroundColor: t.pageBg, borderColor: t.border }}
    >
      {renderChromeBar(
        "after",
        afterScroll.pct,
        viewport === "mobile" && mode !== "compare"
      )}

      <div
        onScroll={(e) => handleScroll(e, setAfterScroll)}
        className={`${frameHeightClass} overflow-y-auto mono-scroll transition-colors duration-300`}
        style={{ backgroundColor: t.pageBg }}
      >
        {/* Sticky Editorial Header with REAL Logo */}
        <div
          className={`sticky top-0 z-20 backdrop-blur-md border-b flex items-center justify-between gap-3 transition-colors duration-300 ${
            compact ? "px-5 py-3" : "px-7 sm:px-10 py-3.5"
          }`}
          style={{ backgroundColor: t.headerBg, borderColor: t.border }}
        >
          <div className="inline-flex items-center gap-2.5 min-w-0">
            {renderBrandMark()}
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
                ? "text-[10.5px] px-2.5 py-1.5 max-w-[155px] truncate"
                : "text-xs px-4 py-2"
            }`}
            style={{ backgroundColor: accent, color: t.ctaText }}
          >
            {blueprint.primaryCta[locale]}
          </span>
        </div>

        {/* 1. SECTOR-MATCHED PHOTO-LED HERO */}
        {heroStyle === "fullbleed" ? (
          /* FULL-BLEED ATMOSPHERIC SCRIM HERO (Cafes, Hotels, Restaurants, E-Commerce) */
          <div
            className={`relative overflow-hidden flex items-end ${
              compact ? "min-h-[390px]" : "min-h-[460px] sm:min-h-[500px]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photos[0]}
              alt={blueprint.brandName}
              onError={() => markBrokenPhoto(photos[0])}
              className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
            />
            {/* Cinematic multi-stop dark scrim */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  theme === "boutique"
                    ? "linear-gradient(180deg, rgba(28,24,21,0.22) 0%, rgba(28,24,21,0.58) 55%, rgba(28,24,21,0.88) 100%)"
                    : "linear-gradient(180deg, rgba(9,14,17,0.18) 0%, rgba(9,14,17,0.56) 52%, rgba(9,14,17,0.90) 100%)",
              }}
            />
            <div
              className={`relative z-10 w-full ${
                compact ? "p-6 space-y-4" : "p-8 sm:p-12 lg:p-14 space-y-5"
              }`}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 backdrop-blur-md border border-white/25 font-mono text-[10px] tracking-[0.14em] uppercase text-white/95">
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: theme === "boutique" ? "#E2BE96" : "#2FE59B",
                  }}
                />
                <span className="truncate max-w-[260px]">
                  {blueprint.eyebrow[locale]}
                </span>
              </div>

              <h3
                className={`font-serif leading-[0.98] tracking-[-0.02em] text-white max-w-3xl ${
                  compact
                    ? "text-[34px] sm:text-[40px]"
                    : "text-[46px] sm:text-[58px] lg:text-[66px]"
                }`}
              >
                {blueprint.headlineStart[locale]}{" "}
                <em
                  className="italic font-normal"
                  style={{
                    color: theme === "boutique" ? "#E8C7A2" : "#2FE59B",
                  }}
                >
                  {blueprint.headlineItalic[locale]}
                </em>
              </h3>

              <p
                className={`leading-relaxed text-white/85 max-w-xl ${
                  compact ? "text-xs sm:text-sm" : "text-[15px] sm:text-base"
                }`}
              >
                {blueprint.subheadline[locale]}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md text-sm font-semibold shadow-lg"
                  style={{
                    backgroundColor: theme === "boutique" ? "#C6A07C" : "#2FE59B",
                    color: "#090E11",
                  }}
                >
                  <span>{blueprint.primaryCta[locale]}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </span>
                <span className="inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-md text-sm font-semibold border border-white/35 bg-white/10 backdrop-blur text-white">
                  {blueprint.secondaryCta[locale]}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* ASYMMETRICAL 60/40 EDITORIAL PHOTO SPLIT (Clinics, Platforms, Services) */
          <div
            className={`border-b transition-colors duration-300 ${
              compact ? "p-5 sm:p-7" : "p-7 sm:p-12 lg:p-14"
            }`}
            style={{ borderColor: t.border }}
          >
            <div
              className={`grid gap-8 items-center ${
                compact ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12 lg:gap-10"
              }`}
            >
              <div className={compact ? "space-y-4" : "lg:col-span-7 space-y-5"}>
                <div
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded border font-mono text-[10px] tracking-[0.12em] uppercase max-w-full"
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
                  <span className="break-words leading-snug">
                    {blueprint.eyebrow[locale]}
                  </span>
                </div>

                <h3
                  className={`font-serif leading-[1.01] tracking-[-0.02em] ${
                    compact
                      ? "text-[34px] sm:text-[38px]"
                      : "text-[44px] sm:text-[54px] lg:text-[60px]"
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

                <div className="pt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {blueprint.capabilities.slice(0, 3).map((cap) => (
                    <span
                      key={cap.en}
                      className="inline-flex items-center gap-1.5 text-xs font-medium"
                      style={{ color: t.ink }}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
                      {cap[locale]}
                    </span>
                  ))}
                </div>
              </div>

              <div className={compact ? "" : "lg:col-span-5"}>
                <div
                  className="relative rounded-2xl overflow-hidden border shadow-[0_20px_50px_rgba(9,14,17,0.14)] aspect-[4/4.3]"
                  style={{ borderColor: t.border }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photos[0]}
                    alt={blueprint.brandName}
                    onError={() => markBrokenPhoto(photos[0])}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 via-black/30 to-transparent">
                    <div className="font-mono text-[10px] tracking-[0.12em] text-white/80 uppercase">
                      {report.sectorLabel?.[locale] || sectorInfo.label[locale]}
                    </div>
                    <div className="text-sm font-semibold text-white">
                      {blueprint.brandName}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. UNEQUAL AWWWARDS PHOTO BENTO GRID (3 REAL BRAND SECTIONS + REAL PHOTOS) */}
        <div
          className={`border-b space-y-6 transition-colors duration-300 ${
            compact ? "p-5 sm:p-7" : "p-7 sm:p-12"
          }`}
          style={{ backgroundColor: t.bandBg, borderColor: t.border }}
        >
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-1">
              <div
                className="font-mono text-[10px] uppercase tracking-[0.14em]"
                style={{ color: accent }}
              >
                {blueprint.brandName}
              </div>
              <h4
                className="font-serif text-2xl sm:text-3xl"
                style={{ color: t.ink }}
              >
                {dict.report.afterSectionsTitle}
              </h4>
            </div>
          </div>

          <div
            className={`grid gap-4 ${
              compact ? "grid-cols-1" : "grid-cols-1 md:grid-cols-12"
            }`}
          >
            {/* Feature Wide Photo Tile (spans 7 cols on desktop) */}
            <article
              className={`rounded-xl overflow-hidden border flex flex-col ${
                compact ? "" : "md:col-span-7"
              }`}
              style={{ backgroundColor: t.cardBg, borderColor: t.border }}
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-obsidian/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photos[1] || photos[0]}
                  alt={sectionCards[0].title[locale]}
                  onError={() => markBrokenPhoto(photos[1] || photos[0])}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 sm:p-6 space-y-2">
                <div
                  className="font-mono text-[10px] tracking-[0.12em]"
                  style={{ color: accent }}
                >
                  01
                </div>
                <h5
                  className="font-serif text-2xl leading-tight"
                  style={{ color: t.ink }}
                >
                  {sectionCards[0].title[locale]}
                </h5>
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: t.muted }}
                >
                  {sectionCards[0].description[locale]}
                </p>
              </div>
            </article>

            {/* Right Stacked Photo Pair (spans 5 cols on desktop) */}
            <div
              className={`grid gap-4 ${compact ? "grid-cols-1" : "md:col-span-5"}`}
            >
              {sectionCards.slice(1, 3).map((card, i) => {
                const imgUrl = photos[i + 2] || photos[i % photos.length];
                return (
                  <article
                    key={`${card.title.en}-${i}`}
                    className="rounded-xl overflow-hidden border grid grid-cols-12"
                    style={{ backgroundColor: t.cardBg, borderColor: t.border }}
                  >
                    <div className="col-span-5 relative min-h-[120px] bg-obsidian/10 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgUrl}
                        alt={card.title[locale]}
                        onError={() => markBrokenPhoto(imgUrl)}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                    <div className="col-span-7 p-4 flex flex-col justify-center gap-1.5">
                      <span
                        className="font-mono text-[10px] tracking-[0.12em]"
                        style={{ color: accent }}
                      >
                        0{i + 2}
                      </span>
                      <h5
                        className="text-sm sm:text-base font-semibold leading-snug"
                        style={{ color: t.ink }}
                      >
                        {card.title[locale]}
                      </h5>
                      <p
                        className="text-[11.5px] leading-relaxed line-clamp-3"
                        style={{ color: t.muted }}
                      >
                        {card.description[locale]}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. Sector-Appropriate Brand Conversion Band */}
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
              {sectorInfo.expectsDirectWhatsApp
                ? dict.report.afterContactTitle
                : locale === "tr"
                  ? `${blueprint.brandName} deneyimini keşfedin`
                  : `Experience ${blueprint.brandName}`}
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-md text-xs font-semibold"
              style={{ backgroundColor: accent, color: t.ctaText }}
            >
              {sectorInfo.expectsDirectWhatsApp ? (
                <MessageCircle className="w-4 h-4" />
              ) : (
                <ArrowUpRight className="w-4 h-4" />
              )}
              {blueprint.primaryCta[locale]}
            </span>
            <span
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-md border text-xs font-medium"
              style={{
                borderColor: "rgba(255,255,255,0.18)",
                color: t.contactInk,
              }}
            >
              <Mail
                className="w-3.5 h-3.5"
                style={{ color: theme === "boutique" ? "#D6B08E" : "#2FE59B" }}
              />
              {blueprint.secondaryCta[locale]}
            </span>
          </div>
        </div>

        {/* 4. Clean Brand Footer */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] pb-16 ${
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
              {dict.report.themes.label} ·{" "}
              {heroStyle === "fullbleed"
                ? locale === "tr"
                  ? "Tam Ekran Fotoğraf"
                  : "Full-Bleed Photo"
                : locale === "tr"
                  ? "Editoryal Split"
                  : "Editorial Split"}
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
          <span>
            {usingRealPhotos
              ? locale === "tr"
                ? `Taranan sitenin ${validRealPhotos.length} gerçek fotoğrafı${media.logoUrl && !logoFailed ? " ve logosu" : ""} kullanıldı`
                : `Using ${validRealPhotos.length} real extracted photos${media.logoUrl && !logoFailed ? " & logo" : ""} from the site`
              : locale === "tr"
                ? "Sektör referans fotoğraf seti kullanıldı (sitede uygun fotoğraf bulunamadı)"
                : "Using curated sector reference photography (no usable site photos found)"}
          </span>
          <span className="text-mint-light">{dict.report.afterNoFakeNote}</span>
        </div>
      </div>
    </section>
  );
}
