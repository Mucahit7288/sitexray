import { describe, expect, it } from "vitest";
import { buildOutreachDrafts } from "@/lib/audit/outreach";
import { scoreAudit } from "@/lib/audit/scorer";
import type { ExtractedSiteData, PageSpeedMetrics } from "@/lib/audit/types";

const basePs: PageSpeedMetrics = {
  source: "fallback",
  performanceScore: 70,
  lcpMs: 2600,
  fcpMs: 1700,
  cls: 0.05,
  inpMs: null,
  note: { en: "fallback", tr: "fallback" },
};

const strongSite: ExtractedSiteData = {
  url: "https://strong.example",
  finalUrl: "https://strong.example/",
  domain: "strong.example",
  statusCode: 200,
  responseTimeMs: 210,
  htmlBytes: 42_000,
  title: "Strong Studio — Fast Web Design & Engineering",
  metaDescription: "We design and build fast, high-converting websites for growing service brands.",
  h1s: ["Websites built to convert mobile traffic"],
  h2s: ["Services", "Process", "Contact"],
  wordCount: 380,
  viewportMeta: "width=device-width, initial-scale=1",
  langAttr: "en",
  canonicalUrl: "https://strong.example/",
  ogTitle: "Strong Studio",
  ogImage: "https://strong.example/og.png",
  hasHttps: true,
  hasSchemaOrg: true,
  hasFavicon: true,
  imagesTotal: 6,
  imagesMissingAlt: 0,
  scriptsCount: 3,
  stylesheetsCount: 1,
  linksTotal: 15,
  buttonsCount: 3,
  formsCount: 1,
  ctaTexts: ["Book a Call"],
  hasPhoneLink: true,
  hasEmailLink: true,
  hasWhatsAppLink: true,
  navItems: ["Services", "Work", "Contact"],
  heroSnippet: "Fast web engineering focused on qualified leads.",
  brandName: "Strong Studio",
  accentColorHex: "#0B7A4B",
  logoUrl: "",
  galleryImages: [],
  isLikelySpaShell: false,
  serverHeaders: { "content-encoding": "br" },
  domEvidenceSnippets: [],
};

const weakSite: ExtractedSiteData = {
  ...strongSite,
  url: "http://weak.example",
  finalUrl: "http://weak.example/",
  domain: "weak.example",
  responseTimeMs: 1450,
  htmlBytes: 340_000,
  title: "Home",
  metaDescription: "",
  h1s: [],
  wordCount: 45,
  viewportMeta: "",
  langAttr: "",
  ogImage: "",
  hasHttps: false,
  hasSchemaOrg: false,
  imagesTotal: 10,
  imagesMissingAlt: 8,
  scriptsCount: 22,
  buttonsCount: 0,
  formsCount: 0,
  ctaTexts: [],
  hasPhoneLink: false,
  hasWhatsAppLink: false,
  brandName: "Weak Site",
  logoUrl: "",
  galleryImages: [],
  isLikelySpaShell: false,
};

describe("scorer & outreach", () => {
  it("scores strong sites clearly higher than weak sites", () => {
    const strong = scoreAudit(strongSite, basePs);
    const weak = scoreAudit(weakSite, basePs);

    expect(strong.overallScore).toBeGreaterThanOrEqual(85);
    expect(weak.overallScore).toBeLessThan(45);
    expect(strong.categories).toHaveLength(4);
    expect(weak.findings.length).toBeGreaterThan(5);
  });

  it("sorts findings critical -> high -> quick-win", () => {
    const weak = scoreAudit(weakSite, basePs);
    const rank = { critical: 0, high: 1, "quick-win": 2 };
    for (let i = 1; i < weak.findings.length; i++) {
      expect(rank[weak.findings[i].severity]).toBeGreaterThanOrEqual(
        rank[weak.findings[i - 1].severity]
      );
    }
  });

  it("builds bilingual EN and TR WhatsApp & Email outreach drafts with real data", () => {
    const weak = scoreAudit(weakSite, basePs);
    const drafts = buildOutreachDrafts({
      brandName: "Weak Site",
      domain: "weak.example",
      overallScore: weak.overallScore,
      findings: weak.findings,
      reportUrl: "https://sitexray.dev/report/weak-123",
      senderName: "Alex",
    });

    expect(drafts.en.whatsapp).toContain("weak.example");
    expect(drafts.en.whatsapp).toContain(`${weak.overallScore}/100`);
    expect(drafts.en.whatsapp).toContain(
      "https://sitexray.dev/report/weak-123?view=client&lang=en"
    );
    expect(drafts.en.emailSubject).toContain("weak.example");
    expect(drafts.tr.whatsapp).toContain("weak.example");
    expect(drafts.tr.whatsapp).toContain(
      "https://sitexray.dev/report/weak-123?view=client&lang=tr"
    );
    expect(drafts.tr.emailBody).toContain("Alex");
  });

  it("writes client-friendly finding titles without raw HTML/protocol jargon", () => {
    const weak = scoreAudit(weakSite, basePs);
    for (const finding of weak.findings) {
      expect(finding.title.en).not.toMatch(/<h1>|TTFB|JSON-LD|og:image/i);
      expect(finding.title.tr).not.toMatch(/<h1>|TTFB|JSON-LD|og:image/i);
      expect(finding.domEvidence.length).toBeGreaterThan(5);
    }
  });
});
