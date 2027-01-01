import { siteConfig } from "@/config/site";
import type { ExtractedSiteData, PageSpeedMetrics } from "./types";

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function buildFallbackMetrics(extracted: ExtractedSiteData): PageSpeedMetrics {
  const htmlKb = extracted.htmlBytes / 1024;
  const estLcp = Math.round(
    extracted.responseTimeMs * 1.45 +
      htmlKb * 4.2 +
      extracted.scriptsCount * 110 +
      extracted.stylesheetsCount * 95
  );
  const estFcp = Math.round(estLcp * 0.68);
  const penalty =
    (extracted.responseTimeMs > 1200 ? 22 : extracted.responseTimeMs > 700 ? 12 : 4) +
    (htmlKb > 250 ? 14 : htmlKb > 120 ? 7 : 0) +
    (extracted.scriptsCount > 18 ? 16 : extracted.scriptsCount > 10 ? 8 : 0) +
    (extracted.imagesMissingAlt > 4 ? 5 : 0);

  return {
    source: "fallback",
    performanceScore: clamp(96 - penalty, 22, 96),
    lcpMs: Math.max(900, Math.min(estLcp, 8500)),
    fcpMs: Math.max(550, Math.min(estFcp, 5200)),
    cls: extracted.imagesTotal > 8 ? 0.14 : 0.06,
    inpMs: null,
    note: {
      en: "Estimated from live HTTP TTFB, HTML payload & asset counts (PageSpeed API key not set).",
      tr: "Canlı HTTP TTFB, HTML boyutu ve varlık sayılarından tahmin edildi (PageSpeed API anahtarı tanımlı değil).",
    },
  };
}

export async function fetchPageSpeedMetrics(
  extracted: ExtractedSiteData
): Promise<PageSpeedMetrics> {
  const apiKey = process.env.PAGESPEED_API_KEY?.trim();
  if (!apiKey) {
    return buildFallbackMetrics(extracted);
  }

  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", extracted.finalUrl);
  endpoint.searchParams.set("strategy", "mobile");
  endpoint.searchParams.set("category", "performance");
  endpoint.searchParams.set("key", apiKey);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), siteConfig.audit.pageSpeedTimeoutMs);

  try {
    const res = await fetch(endpoint.toString(), { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) {
      return buildFallbackMetrics(extracted);
    }

    const data = await res.json();
    const scoreRaw = data?.lighthouseResult?.categories?.performance?.score;
    const audits = data?.lighthouseResult?.audits;

    if (typeof scoreRaw !== "number" || !audits) {
      return buildFallbackMetrics(extracted);
    }

    const rawShot = audits["final-screenshot"]?.details?.data;
    const mobileScreenshotDataUrl =
      typeof rawShot === "string" &&
      rawShot.startsWith("data:image/") &&
      rawShot.length < 90_000
        ? rawShot
        : null;

    return {
      source: "live",
      performanceScore: clamp(scoreRaw * 100, 0, 100),
      lcpMs: Math.round(Number(audits["largest-contentful-paint"]?.numericValue || 2500)),
      fcpMs: Math.round(Number(audits["first-contentful-paint"]?.numericValue || 1500)),
      cls: Number(Number(audits["cumulative-layout-shift"]?.numericValue || 0).toFixed(3)),
      inpMs:
        typeof audits["interaction-to-next-paint"]?.numericValue === "number"
          ? Math.round(audits["interaction-to-next-paint"].numericValue)
          : null,
      mobileScreenshotDataUrl,
      note: {
        en: "Live Google PageSpeed Insights v5 (mobile Lighthouse run).",
        tr: "Canlı Google PageSpeed Insights v5 (mobil Lighthouse ölçümü).",
      },
    };
  } catch {
    clearTimeout(timer);
    return buildFallbackMetrics(extracted);
  }
}
