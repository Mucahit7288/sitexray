export function getPublicSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : "") ||
    "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export const siteConfig = {
  name: "SiteXray",
  tagline: {
    en: "Evidence-backed website teardown & live Hero redesign.",
    tr: "Kanıtlı web sitesi analizi ve canlı Hero yeniden tasarımı.",
  },
  url: getPublicSiteUrl(),
  contact: {
    email: "Mucahit7288@gmail.com",
    whatsappNumber: "905511348473",
    defaultSenderName: "SiteXray Studio",
    defaultSenderRole: {
      en: "Web Conversion & Engineering",
      tr: "Web Dönüşüm & Mühendislik",
    },
  },
  githubUrl: "https://github.com/Mucahit7288/sitexray",
  sampleReports: [
    {
      id: "sample-clinic",
      label: { en: "Aura Dental", tr: "Aura Dental" },
      domain: "auradental-istanbul.example",
      sector: { en: "Dental Clinic", tr: "Diş Kliniği" },
      score: 54,
    },
    {
      id: "sample-hotel",
      label: { en: "Bosphorus Terrace", tr: "Bosphorus Terrace" },
      domain: "bosphorusterrace.example",
      sector: { en: "Boutique Hotel", tr: "Butik Otel" },
      score: 62,
    },
  ],
  rateLimit: {
    maxRequests: 12,
    windowMs: 60_000,
  },
  audit: {
    fetchTimeoutMs: 7_500,
    maxHtmlBytes: 1_500_000,
    maxRedirects: 3,
    pageSpeedTimeoutMs: 18_000,
    screenshotTimeoutMs: 10_000,
    aiTimeoutMs: 12_000,
    geminiModel: "gemini-3.5-flash-lite",
  },
} as const;
