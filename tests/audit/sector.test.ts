import { describe, expect, it } from "vitest";
import { scoreAudit } from "@/lib/audit/scorer";
import { detectSiteSector } from "@/lib/audit/sector";
import type { ExtractedSiteData, PageSpeedMetrics } from "@/lib/audit/types";

const baseExtracted: ExtractedSiteData = {
  url: "https://example-business.com",
  finalUrl: "https://example-business.com/",
  domain: "example-business.com",
  statusCode: 200,
  responseTimeMs: 420,
  htmlBytes: 85_000,
  title: "Example Business",
  metaDescription: "Description",
  h1s: [],
  h2s: [],
  wordCount: 220,
  viewportMeta: "width=device-width, initial-scale=1",
  langAttr: "tr",
  canonicalUrl: "https://example-business.com/",
  ogTitle: "Example",
  ogImage: "",
  hasHttps: true,
  hasSchemaOrg: false,
  hasFavicon: true,
  imagesTotal: 10,
  imagesMissingAlt: 4,
  scriptsCount: 8,
  stylesheetsCount: 3,
  linksTotal: 20,
  buttonsCount: 2,
  formsCount: 0,
  ctaTexts: [],
  hasPhoneLink: false,
  hasEmailLink: false,
  hasWhatsAppLink: false,
  navItems: [],
  heroSnippet: "",
  brandName: "Example",
  accentColorHex: "#0B7A4B",
  logoUrl: "",
  galleryImages: [],
  isLikelySpaShell: false,
  serverHeaders: {},
  domEvidenceSnippets: [],
};

const fallbackPs: PageSpeedMetrics = {
  source: "fallback",
  performanceScore: 78,
  lcpMs: 2200,
  fcpMs: 1400,
  cls: 0.05,
  inpMs: null,
  note: { en: "fallback", tr: "fallback" },
};

describe("sector-aware intelligence", () => {
  it("detects Mackbear Coffee as cafe-restaurant and NEVER suggests WhatsApp", () => {
    const cafe: ExtractedSiteData = {
      ...baseExtracted,
      url: "https://mackbearcoffee.com/",
      finalUrl: "https://mackbearcoffee.com/",
      domain: "mackbearcoffee.com",
      brandName: "Mackbear Coffee",
      title: "Mackbear Coffee",
      h2s: ["konseptlerimiz", "shop", "Bize katılmak ister misiniz?"],
      navItems: ["Anasayfa", "Konseptler", "Mağaza", "Ürünler"],
      heroSnippet: "MackBear Coffee CO. kahve tutkusundan güç alan bir enerjiyle...",
      responseTimeMs: 1020,
    };

    const sector = detectSiteSector(cafe);
    expect(sector.sector).toBe("cafe-restaurant");
    expect(sector.expectsDirectWhatsApp).toBe(false);
    expect(sector.heroStyle).toBe("fullbleed");

    const liveHighPs: PageSpeedMetrics = {
      source: "live",
      performanceScore: 93,
      lcpMs: 2400,
      fcpMs: 1200,
      cls: 0.02,
      inpMs: null,
      note: { en: "live", tr: "live" },
    };

    const scored = scoreAudit(cafe, liveHighPs, sector);
    expect(scored.findings.some((f) => f.id === "conv-no-direct-contact")).toBe(false);
    expect(scored.findings.some((f) => f.id === "perf-speed")).toBe(false);
    expect(scored.findings.some((f) => f.id === "conv-cafe-cta")).toBe(true);
    expect(scored.findings.find((f) => f.id === "mobile-img-alt")?.fix.tr).toContain(
      "kahve"
    );
    expect(scored.findings.find((f) => f.id === "mobile-img-alt")?.fix.tr).not.toContain(
      "klinik"
    );
  });

  it("detects YouTube & GitHub as saas-platform and guards SPA shells", () => {
    const yt: ExtractedSiteData = {
      ...baseExtracted,
      domain: "youtube.com",
      brandName: "YouTube",
      title: "YouTube",
      viewportMeta: "",
      scriptsCount: 43,
      wordCount: 90,
      isLikelySpaShell: true,
    };

    const sector = detectSiteSector(yt);
    expect(sector.sector).toBe("saas-platform");
    expect(sector.expectsDirectWhatsApp).toBe(false);

    const scored = scoreAudit(yt, fallbackPs, sector);
    expect(scored.findings.some((f) => f.id === "conv-no-direct-contact")).toBe(false);
    expect(scored.findings.some((f) => f.id === "mobile-viewport")).toBe(false);
    expect(scored.findings.some((f) => f.id === "conv-missing-h1")).toBe(false);
  });

  it("detects dental clinics as clinic-medical where WhatsApp booking DOES matter", () => {
    const clinic: ExtractedSiteData = {
      ...baseExtracted,
      domain: "auradental.example",
      brandName: "Aura Dental",
      title: "Aura Dental & Implant Studio",
      h2s: ["İmplant Tedavisi", "Hekimlerimiz"],
    };

    const sector = detectSiteSector(clinic);
    expect(sector.sector).toBe("clinic-medical");
    expect(sector.expectsDirectWhatsApp).toBe(true);

    const scored = scoreAudit(clinic, fallbackPs, sector);
    expect(scored.findings.some((f) => f.id === "conv-no-direct-contact")).toBe(true);
  });
});
