import type { SiteSector } from "./sector";

export type { SiteSector };

export type CategoryKey = "performance" | "mobile" | "conversion" | "seo";

export type Severity = "critical" | "high" | "quick-win";

export interface BilingualText {
  en: string;
  tr: string;
}

export interface CategoryScore {
  key: CategoryKey;
  weight: number;
  score: number;
  status: "strong" | "needs-work" | "critical";
  metricSummary: BilingualText;
}

export interface AuditFinding {
  id: string;
  category: CategoryKey;
  severity: Severity;
  effort: "15m" | "1h" | "1d";
  title: BilingualText;
  domEvidence: string;
  impact: BilingualText;
  fix: BilingualText;
}

export interface ExtractedSiteData {
  url: string;
  finalUrl: string;
  domain: string;
  statusCode: number;
  responseTimeMs: number;
  htmlBytes: number;
  title: string;
  metaDescription: string;
  h1s: string[];
  h2s: string[];
  wordCount: number;
  viewportMeta: string;
  langAttr: string;
  canonicalUrl: string;
  ogTitle: string;
  ogImage: string;
  hasHttps: boolean;
  hasSchemaOrg: boolean;
  hasFavicon: boolean;
  imagesTotal: number;
  imagesMissingAlt: number;
  scriptsCount: number;
  stylesheetsCount: number;
  linksTotal: number;
  buttonsCount: number;
  formsCount: number;
  ctaTexts: string[];
  hasPhoneLink: boolean;
  hasEmailLink: boolean;
  hasWhatsAppLink: boolean;
  navItems: string[];
  heroSnippet: string;
  brandName: string;
  accentColorHex: string;
  logoUrl: string;
  galleryImages: string[];
  isLikelySpaShell: boolean;
  serverHeaders: Record<string, string>;
  domEvidenceSnippets: string[];
}

export interface PageSpeedMetrics {
  source: "live" | "fallback";
  performanceScore: number;
  lcpMs: number;
  cls: number;
  inpMs: number | null;
  fcpMs: number;
  mobileScreenshotDataUrl?: string | null;
  note: BilingualText;
}

export interface HeroSectionCard {
  title: BilingualText;
  description: BilingualText;
}

export interface HeroBlueprint {
  brandName: string;
  accentColorHex: string;
  navItems: string[];
  eyebrow: BilingualText;
  headlineStart: BilingualText;
  headlineItalic: BilingualText;
  subheadline: BilingualText;
  primaryCta: BilingualText;
  secondaryCta: BilingualText;
  capabilities: BilingualText[];
  sectionCards: HeroSectionCard[];
}

export interface TeardownOutput {
  source: "gemini" | "deterministic";
  model: string;
  executiveSummary: BilingualText;
  heroBlueprint: HeroBlueprint;
}

export interface OutreachDraft {
  whatsapp: string;
  emailSubject: string;
  emailBody: string;
}

export interface ReportMedia {
  logoUrl: string;
  galleryImages: string[];
  desktopScreenshotUrl: string | null;
  mobileScreenshotDataUrl: string | null;
}

export interface AuditReport {
  id: string;
  source: "live" | "sample";
  createdAt: string;
  sector: SiteSector;
  sectorLabel: BilingualText;
  heroStyle: "fullbleed" | "split-editorial";
  overallScore: number;
  categories: CategoryScore[];
  findings: AuditFinding[];
  extracted: ExtractedSiteData;
  media: ReportMedia;
  pageSpeed: PageSpeedMetrics;
  teardown: TeardownOutput;
  outreach: {
    en: OutreachDraft;
    tr: OutreachDraft;
  };
}
