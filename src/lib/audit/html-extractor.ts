import * as cheerio from "cheerio";
import type { ExtractedSiteData } from "./types";

function cleanText(raw: string, maxLen = 180): string {
  const normalized = raw.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}

function isValidHex(color: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(color.trim());
}

function resolveHttpUrl(raw: string | undefined, baseUrl: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return "";
  }
  try {
    const resolved = new URL(trimmed, baseUrl);
    if (resolved.protocol !== "http:" && resolved.protocol !== "https:") {
      return "";
    }
    return resolved.toString();
  } catch {
    return "";
  }
}

function pickBestSrcsetUrl(srcset: string | undefined, baseUrl: string): string {
  if (!srcset) return "";
  const candidates = srcset
    .split(",")
    .map((part) => part.trim().split(/\s+/))
    .map(([url, desc]) => {
      const width = desc && desc.endsWith("w") ? Number.parseInt(desc, 10) : 0;
      return { url: resolveHttpUrl(url, baseUrl), width: Number.isFinite(width) ? width : 0 };
    })
    .filter((c) => c.url);
  if (candidates.length === 0) return "";
  candidates.sort((a, b) => b.width - a.width);
  return candidates[0].url;
}

function isLowValueImageUrl(url: string): boolean {
  const lower = url.toLowerCase();
  if (/\.(svg|ico)(\?|$)/.test(lower)) return true;
  if (
    /(logo|icon|favicon|avatar|emoji|pixel|tracker|spinner|loader|badge|flag|sprite|1x1|blank|placeholder|whatsapp|facebook|instagram|twitter|tiktok|youtube-icon|linkedin|pinterest)/.test(
      lower
    )
  ) {
    return true;
  }
  return false;
}

function extractBrandName(title: string, ogSiteName: string, domain: string): string {
  if (ogSiteName && ogSiteName.trim().length >= 2 && ogSiteName.trim().length <= 42) {
    return cleanText(ogSiteName, 42);
  }
  if (title) {
    const split = title.split(/[|\-–—·:]/).map((s) => s.trim()).filter(Boolean);
    if (split.length > 0 && split[0].length >= 2 && split[0].length <= 42) {
      return split[0];
    }
  }
  const bare = domain.replace(/^www\./, "").split(".")[0] || domain;
  return bare.charAt(0).toUpperCase() + bare.slice(1);
}

function extractAccentColor($: cheerio.CheerioAPI, html: string): string {
  const themeColor = ($('meta[name="theme-color"]').attr("content") || "").trim();
  if (
    isValidHex(themeColor) &&
    !["#ffffff", "#000000", "#f7f9f8", "#090e11"].includes(themeColor.toLowerCase())
  ) {
    return themeColor.toUpperCase();
  }

  const msTile = ($('meta[name="msapplication-TileColor"]').attr("content") || "").trim();
  if (isValidHex(msTile) && !["#ffffff", "#000000"].includes(msTile.toLowerCase())) {
    return msTile.toUpperCase();
  }

  const styleMatches = html.match(
    /--(?:accent|primary|brand)[^:]{0,24}:\s*(#[0-9a-fA-F]{6})/i
  );
  if (styleMatches && styleMatches[1] && isValidHex(styleMatches[1])) {
    const candidate = styleMatches[1].toUpperCase();
    if (candidate !== "#FFFFFF" && candidate !== "#000000") {
      return candidate;
    }
  }

  return "#0B7A4B";
}

function extractLogoUrl($: cheerio.CheerioAPI, baseUrl: string): string {
  const selectors = [
    'img[class*="logo" i]',
    'img[alt*="logo" i]',
    'a[class*="logo" i] img',
    '[class*="brand" i] img',
    "header img",
  ];
  for (const sel of selectors) {
    const imgs = $(sel);
    for (let i = 0; i < imgs.length; i++) {
      const el = imgs.eq(i);
      const raw =
        el.attr("src") || el.attr("data-src") || el.attr("data-lazy-src") || "";
      const url = resolveHttpUrl(raw, baseUrl);
      if (url && !url.toLowerCase().includes("pixel")) {
        return url;
      }
    }
  }
  return "";
}

function extractGalleryImages(
  $: cheerio.CheerioAPI,
  baseUrl: string,
  logoUrl: string,
  ogImage: string
): string[] {
  const priority: string[] = [];
  const regular: string[] = [];
  const seen = new Set<string>();

  const pushCandidate = (rawUrl: string, highPriority: boolean) => {
    const resolved = resolveHttpUrl(rawUrl, baseUrl);
    if (!resolved) return;
    if (logoUrl && resolved === logoUrl) return;
    if (seen.has(resolved)) return;
    if (isLowValueImageUrl(resolved)) return;
    seen.add(resolved);
    if (highPriority) priority.push(resolved);
    else regular.push(resolved);
  };

  if (ogImage) {
    pushCandidate(ogImage, true);
  }

  $("img").each((_, el) => {
    const $el = $(el);
    const widthAttr = Number.parseInt($el.attr("width") || "0", 10);
    const heightAttr = Number.parseInt($el.attr("height") || "0", 10);
    if (
      (widthAttr > 0 && widthAttr < 120) ||
      (heightAttr > 0 && heightAttr < 90)
    ) {
      return;
    }

    const srcsetBest =
      pickBestSrcsetUrl($el.attr("srcset"), baseUrl) ||
      pickBestSrcsetUrl($el.attr("data-srcset"), baseUrl);
    const directSrc =
      $el.attr("data-src") ||
      $el.attr("data-lazy-src") ||
      $el.attr("data-original") ||
      $el.attr("src") ||
      "";
    const candidate = srcsetBest || directSrc;
    if (!candidate) return;

    const hint = `${$el.attr("class") || ""} ${$el.attr("alt") || ""} ${candidate}`.toLowerCase();
    const isHeroLike = /(slider|hero|banner|carousel|cover|featured|main|slide)/.test(hint);
    pushCandidate(candidate, isHeroLike);
  });

  // Also check inline background-image URLs
  $('[style*="background-image"]').each((_, el) => {
    const style = $(el).attr("style") || "";
    const match = style.match(/background-image\s*:\s*url\((['"]?)([^'")]+)\1\)/i);
    if (match && match[2]) {
      pushCandidate(match[2], true);
    }
  });

  return [...priority, ...regular].slice(0, 6);
}

export interface ExtractInput {
  url: string;
  finalUrl: string;
  statusCode: number;
  responseTimeMs: number;
  htmlBytes: number;
  headers: Record<string, string>;
  html: string;
}

export function extractSiteData(input: ExtractInput): ExtractedSiteData {
  const $ = cheerio.load(input.html);
  const parsedFinal = new URL(input.finalUrl);
  const domain = parsedFinal.hostname.replace(/^www\./i, "");

  const title = cleanText($("title").first().text(), 140);
  const metaDescription = cleanText(
    $('meta[name="description"]').attr("content") ||
      $('meta[property="og:description"]').attr("content") ||
      "",
    220
  );
  const ogSiteName = $('meta[property="og:site_name"]').attr("content") || "";
  const ogTitle = cleanText($('meta[property="og:title"]').attr("content") || "", 120);
  const ogImage = resolveHttpUrl(
    $('meta[property="og:image"]').attr("content"),
    input.finalUrl
  );
  const viewportMeta = ($('meta[name="viewport"]').attr("content") || "").trim();
  const langAttr = ($("html").attr("lang") || "").trim();
  const canonicalUrl = ($('link[rel="canonical"]').attr("href") || "").trim();
  const hasFavicon =
    $('link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]').length > 0;
  const hasSchemaOrg = $('script[type="application/ld+json"]').length > 0;
  const hasHttps = parsedFinal.protocol === "https:";

  const h1s: string[] = [];
  $("h1").each((_, el) => {
    const text = cleanText($(el).text(), 140);
    if (text && h1s.length < 4) h1s.push(text);
  });

  const h2s: string[] = [];
  $("h2").each((_, el) => {
    const text = cleanText($(el).text(), 100);
    if (text && h2s.length < 6) h2s.push(text);
  });

  const bodyClone = $("body").clone();
  bodyClone.find("script, style, noscript, svg").remove();
  const bodyText = bodyClone.text().replace(/\s+/g, " ").trim();
  const wordCount = bodyText ? bodyText.split(/\s+/).length : 0;

  let imagesTotal = 0;
  let imagesMissingAlt = 0;
  $("img").each((_, el) => {
    imagesTotal += 1;
    const alt = $(el).attr("alt");
    if (alt === undefined || alt.trim().length === 0) {
      imagesMissingAlt += 1;
    }
  });

  const scriptsCount = $("script").length;
  const stylesheetsCount = $('link[rel="stylesheet"]').length;
  const linksTotal = $("a[href]").length;
  const buttonsCount = $("button, input[type='submit'], input[type='button']").length;
  const formsCount = $("form").length;

  let hasPhoneLink = false;
  let hasEmailLink = false;
  let hasWhatsAppLink = false;
  const ctaSet = new Set<string>();

  const ctaPattern =
    /(book|contact|call|quote|demo|start|free|get|reserve|appointment|schedule|menu|menü|shop|store|mağaza|ürün|şube|franchise|order|sipariş|randevu|teklif|iletişim|ara|hemen|başla|whatsapp|rezervasyon)/i;
  const socialNoisePattern = /^(facebook|instagram|twitter|x|youtube|tiktok|linkedin|pinterest)$/i;

  $("a[href]").each((_, el) => {
    const href = ($(el).attr("href") || "").trim().toLowerCase();
    if (href.startsWith("tel:")) hasPhoneLink = true;
    if (href.startsWith("mailto:")) hasEmailLink = true;
    if (
      href.includes("wa.me/") ||
      href.includes("api.whatsapp.com") ||
      href.includes("whatsapp.com/send")
    ) {
      hasWhatsAppLink = true;
    }
    const text = cleanText($(el).text(), 40);
    if (
      text &&
      text.length >= 2 &&
      !socialNoisePattern.test(text) &&
      ctaPattern.test(text) &&
      ctaSet.size < 6
    ) {
      ctaSet.add(text);
    }
  });

  $("button, input[type='submit']").each((_, el) => {
    const text = cleanText($(el).text() || $(el).attr("value") || "", 40);
    if (
      text &&
      text.length >= 2 &&
      !socialNoisePattern.test(text) &&
      ctaSet.size < 6
    ) {
      ctaSet.add(text);
    }
  });

  const navSet = new Set<string>();
  $("header nav a, nav a, header a").each((_, el) => {
    if (navSet.size >= 5) return;
    const text = cleanText($(el).text(), 22);
    if (
      text &&
      text.length >= 2 &&
      text.length <= 20 &&
      !/^https?:/.test(text) &&
      !socialNoisePattern.test(text)
    ) {
      navSet.add(text);
    }
  });

  const heroSnippet = cleanText(
    $("main p, section p, p").first().text() || metaDescription || bodyText,
    220
  );

  const brandName = extractBrandName(title, ogSiteName, domain);
  const accentColorHex = extractAccentColor($, input.html);
  const logoUrl = extractLogoUrl($, input.finalUrl);
  const galleryImages = extractGalleryImages($, input.finalUrl, logoUrl, ogImage);
  const isLikelySpaShell = scriptsCount >= 20 && h1s.length === 0 && wordCount < 250;

  const domEvidenceSnippets = [
    `<title>${title || "(missing)"}</title>`,
    `<h1>${h1s[0] || "(MISSING H1)"}</h1>  // count=${h1s.length}`,
    `<meta name="viewport" content="${viewportMeta || "(missing)"}">`,
    `<html lang="${langAttr || "(missing)"}">  canonical=${canonicalUrl ? "yes" : "no"}`,
    `images: total=${imagesTotal} missing_alt=${imagesMissingAlt} extracted_gallery=${galleryImages.length} logo=${Boolean(logoUrl)}`,
    `assets: scripts=${scriptsCount} css=${stylesheetsCount} spa_shell=${isLikelySpaShell}`,
    `conversion: buttons=${buttonsCount} forms=${formsCount} tel=${hasPhoneLink} mailto=${hasEmailLink} whatsapp=${hasWhatsAppLink}`,
    `trust: https=${hasHttps} schema_ld_json=${hasSchemaOrg} og_image=${Boolean(ogImage)} favicon=${hasFavicon}`,
  ];

  return {
    url: input.url,
    finalUrl: input.finalUrl,
    domain,
    statusCode: input.statusCode,
    responseTimeMs: input.responseTimeMs,
    htmlBytes: input.htmlBytes,
    title,
    metaDescription,
    h1s,
    h2s,
    wordCount,
    viewportMeta,
    langAttr,
    canonicalUrl,
    ogTitle,
    ogImage,
    hasHttps,
    hasSchemaOrg,
    hasFavicon,
    imagesTotal,
    imagesMissingAlt,
    scriptsCount,
    stylesheetsCount,
    linksTotal,
    buttonsCount,
    formsCount,
    ctaTexts: Array.from(ctaSet),
    hasPhoneLink,
    hasEmailLink,
    hasWhatsAppLink,
    navItems: Array.from(navSet),
    heroSnippet,
    brandName,
    accentColorHex,
    logoUrl,
    galleryImages,
    isLikelySpaShell,
    serverHeaders: input.headers,
    domEvidenceSnippets,
  };
}
