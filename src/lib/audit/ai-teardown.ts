import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import type { SectorInfo } from "./sector";
import type {
  AuditFinding,
  ExtractedSiteData,
  HeroBlueprint,
  HeroSectionCard,
  TeardownOutput,
} from "./types";

const bilingualSchema = z.object({
  en: z.string().min(2).max(280),
  tr: z.string().min(2).max(280),
});

const sectionCardSchema = z.object({
  title: bilingualSchema,
  description: bilingualSchema,
});

const aiResponseSchema = z.object({
  executiveSummary: bilingualSchema,
  eyebrow: bilingualSchema,
  headlineStart: bilingualSchema,
  headlineItalic: bilingualSchema,
  subheadline: bilingualSchema,
  primaryCta: bilingualSchema,
  secondaryCta: bilingualSchema,
  capabilities: z.array(bilingualSchema).min(3).max(4),
  sectionCards: z.array(sectionCardSchema).min(3).max(3),
});

const jsonBilingual = {
  type: "object",
  properties: { en: { type: "string" }, tr: { type: "string" } },
  required: ["en", "tr"],
};

const jsonSchemaForGemini = {
  type: "object",
  properties: {
    executiveSummary: jsonBilingual,
    eyebrow: jsonBilingual,
    headlineStart: jsonBilingual,
    headlineItalic: jsonBilingual,
    subheadline: jsonBilingual,
    primaryCta: jsonBilingual,
    secondaryCta: jsonBilingual,
    capabilities: {
      type: "array",
      items: jsonBilingual,
      minItems: 3,
      maxItems: 4,
    },
    sectionCards: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: jsonBilingual,
          description: jsonBilingual,
        },
        required: ["title", "description"],
      },
      minItems: 3,
      maxItems: 3,
    },
  },
  required: [
    "executiveSummary",
    "eyebrow",
    "headlineStart",
    "headlineItalic",
    "subheadline",
    "primaryCta",
    "secondaryCta",
    "capabilities",
    "sectionCards",
  ],
};

function defaultSectorCopy(
  extracted: ExtractedSiteData,
  sectorInfo: SectorInfo
): {
  headlineStart: { en: string; tr: string };
  headlineItalic: { en: string; tr: string };
  primaryCta: { en: string; tr: string };
  secondaryCta: { en: string; tr: string };
  capabilities: Array<{ en: string; tr: string }>;
  sectionCards: HeroSectionCard[];
} {
  const realTopics =
    extracted.h2s.length >= 3
      ? extracted.h2s.slice(0, 3)
      : extracted.navItems.length >= 3
        ? extracted.navItems.slice(0, 3)
        : null;

  switch (sectorInfo.sector) {
    case "cafe-restaurant":
      return {
        headlineStart: {
          en: "Crafted roasts & bold",
          tr: "Özenle kavrulmuş kahve ve",
        },
        headlineItalic: {
          en: "cafe moments.",
          tr: "özgür atmosfer.",
        },
        primaryCta: { en: "Explore Menu", tr: "Menüyü Keşfet" },
        secondaryCta: { en: "Find a Branch", tr: "Şubelerimiz" },
        capabilities: [
          { en: "Signature espresso & cold brews", tr: "Özel kavrum & soğuk demlemeler" },
          { en: "Online beans & merch store", tr: "Online kahve & ürün mağazası" },
          { en: "Franchise & concept spaces", tr: "Konsept mekanlar & franchise" },
        ],
        sectionCards: [
          {
            title: { en: realTopics?.[0] || "Our Concepts", tr: realTopics?.[0] || "Konseptlerimiz" },
            description: {
              en: `Discover the signature spaces and welcoming atmosphere of ${extracted.brandName}.`,
              tr: `${extracted.brandName} mekanlarında sizi bekleyen sıcak ve özgün konseptleri keşfedin.`,
            },
          },
          {
            title: { en: realTopics?.[1] || "Online Store", tr: realTopics?.[1] || "Online Mağaza" },
            description: {
              en: "Freshly roasted beans, brewing gear, and everyday favorites delivered straight to you.",
              tr: "Taze kavrulmuş kahve çekirdekleri ve seçkin ürünler doğrudan kapınızda.",
            },
          },
          {
            title: { en: realTopics?.[2] || "Join Our Story", tr: realTopics?.[2] || "Bize Katılın" },
            description: {
              en: `Explore franchise opportunities and grow with ${extracted.brandName}.`,
              tr: `${extracted.brandName} ailesine katılın, franchise ve iş birliği olanaklarını inceleyin.`,
            },
          },
        ],
      };

    case "hotel-hospitality":
      return {
        headlineStart: {
          en: "Calm stays shaped by",
          tr: "Zarif detaylarla sakin bir",
        },
        headlineItalic: {
          en: "quiet luxury.",
          tr: "konaklama deneyimi.",
        },
        primaryCta: { en: "Check Availability", tr: "Müsaitlik Gör" },
        secondaryCta: { en: "Explore Suites", tr: "Süitleri İncele" },
        capabilities: [
          { en: "Direct best-rate booking", tr: "Doğrudan rezervasyon avantajı" },
          { en: "Curated dining & terrace", tr: "Teras & gastronomi deneyimi" },
          { en: "Personal concierge support", tr: "WhatsApp resepsiyon desteği" },
        ],
        sectionCards: [
          {
            title: { en: realTopics?.[0] || "Suites & Rooms", tr: realTopics?.[0] || "Odalar & Süitler" },
            description: {
              en: `Thoughtfully designed rooms for restful stays at ${extracted.brandName}.`,
              tr: `${extracted.brandName} çatısı altında dinginlik ve konfor sunan özel odalar.`,
            },
          },
          {
            title: { en: realTopics?.[1] || "Dining & Terrace", tr: realTopics?.[1] || "Teras & Lezzet" },
            description: {
              en: "Seasonal breakfast and signature evenings overlooking the view.",
              tr: "Manzaraya eşlik eden özenli kahvaltı ve akşam seçkisi.",
            },
          },
          {
            title: { en: realTopics?.[2] || "Location & Concierge", tr: realTopics?.[2] || "Konum & Ulaşım" },
            description: {
              en: "Effortless arrival planning and direct guest support whenever needed.",
              tr: "Kolay ulaşım yönlendirmesi ve her an ulaşabileceğiniz misafir desteği.",
            },
          },
        ],
      };

    case "clinic-medical":
      return {
        headlineStart: {
          en: "Specialist care built around",
          tr: "Uzmanlık ve güven odaklı",
        },
        headlineItalic: {
          en: "lasting comfort.",
          tr: "kişisel bakım.",
        },
        primaryCta: { en: "Book Consultation", tr: "Randevu Al" },
        secondaryCta: { en: "Our Treatments", tr: "Tedavilerimiz" },
        capabilities: [
          { en: "One-on-one specialist assessment", tr: "Birebir uzman değerlendirmesi" },
          { en: "Direct WhatsApp scheduling", tr: "Hızlı WhatsApp randevu hattı" },
          { en: "Transparent treatment planning", tr: "Şeffaf tedavi planlaması" },
        ],
        sectionCards: [
          {
            title: { en: realTopics?.[0] || "Treatments", tr: realTopics?.[0] || "Tedaviler" },
            description: {
              en: `Modern clinical solutions tailored calmly to each patient at ${extracted.brandName}.`,
              tr: `${extracted.brandName} ekibinden her danışana özel planlanan modern uygulamalar.`,
            },
          },
          {
            title: { en: realTopics?.[1] || "Our Specialists", tr: realTopics?.[1] || "Uzman Ekip" },
            description: {
              en: "Experienced practitioners focused on clear communication and comfort.",
              tr: "Açık iletişim ve hasta konforunu önceleyen deneyimli uzman kadro.",
            },
          },
          {
            title: { en: realTopics?.[2] || "Clinic Visit", tr: realTopics?.[2] || "Klinik Ziyareti" },
            description: {
              en: "Calm, welcoming environment with easy appointment coordination.",
              tr: "Sakin klinik ortamı ve telefonla/WhatsApp'la kolay randevu süreci.",
            },
          },
        ],
      };

    case "ecommerce-retail":
      return {
        headlineStart: {
          en: "Everyday essentials crafted for",
          tr: "Her anınıza eşlik eden",
        },
        headlineItalic: {
          en: "modern living.",
          tr: "seçkin koleksiyon.",
        },
        primaryCta: { en: "Shop Collection", tr: "Koleksiyonu Keşfet" },
        secondaryCta: { en: "Best Sellers", tr: "Çok Satanlar" },
        capabilities: [
          { en: "Curated flagship releases", tr: "Özenle seçilmiş koleksiyon" },
          { en: "Fast doorstep delivery", tr: "Hızlı ve güvenli teslimat" },
          { en: "Simple mobile checkout", tr: "Mobilde kolay sipariş akışı" },
        ],
        sectionCards: [
          {
            title: { en: realTopics?.[0] || "New Arrivals", tr: realTopics?.[0] || "Yeni Gelenler" },
            description: {
              en: `Latest drops and seasonal highlights from ${extracted.brandName}.`,
              tr: `${extracted.brandName} dünyasından en yeni parçalar ve sezon seçkisi.`,
            },
          },
          {
            title: { en: realTopics?.[1] || "Signature Line", tr: realTopics?.[1] || "Öne Çıkanlar" },
            description: {
              en: "Customer favorites designed for durability and clean aesthetics.",
              tr: "Günlük kullanım ve zamansız tasarım odaklı favori ürünler.",
            },
          },
          {
            title: { en: realTopics?.[2] || "Brand Story", tr: realTopics?.[2] || "Hikayemiz" },
            description: {
              en: "How our materials, craft, and details come together.",
              tr: "Malzeme seçimi, üretim özeni ve marka yaklaşımımız.",
            },
          },
        ],
      };

    default:
      return {
        headlineStart: {
          en: `${extracted.brandName}, built for`,
          tr: `${extracted.brandName} ile`,
        },
        headlineItalic: {
          en: "clarity & momentum.",
          tr: "net ve hızlı deneyim.",
        },
        primaryCta: {
          en: extracted.ctaTexts[0] || "Explore Now",
          tr: extracted.ctaTexts[0] || "Hemen Keşfet",
        },
        secondaryCta: { en: "Learn More", tr: "Detayları Gör" },
        capabilities: [
          { en: "Focused visual hierarchy", tr: "Net ve modern görsel düzen" },
          { en: "Fast mobile browsing", tr: "Hızlı mobil kullanım deneyimi" },
          { en: "Direct navigation paths", tr: "Doğrudan erişim ve keşif" },
        ],
        sectionCards: [
          {
            title: { en: realTopics?.[0] || "Core Experience", tr: realTopics?.[0] || "Öne Çıkanlar" },
            description: {
              en: `Explore the primary offerings and highlights of ${extracted.brandName}.`,
              tr: `${extracted.brandName} tarafından sunulan temel içerik ve hizmetleri keşfedin.`,
            },
          },
          {
            title: { en: realTopics?.[1] || "How It Works", tr: realTopics?.[1] || "Nasıl Çalışır" },
            description: {
              en: "Clear, scannable steps helping new visitors get started quickly.",
              tr: "Yeni ziyaretçilerin aradığını hızla bulmasını sağlayan sade yapı.",
            },
          },
          {
            title: { en: realTopics?.[2] || "Connect", tr: realTopics?.[2] || "İletişim" },
            description: {
              en: `Stay updated and connect directly with ${extracted.brandName}.`,
              tr: `${extracted.brandName} ekibine ve güncellemelerine kolayca ulaşın.`,
            },
          },
        ],
      };
  }
}

export function buildDeterministicTeardown(
  extracted: ExtractedSiteData,
  sectorInfo: SectorInfo,
  overallScore: number,
  findings: AuditFinding[]
): TeardownOutput {
  const topIssueEn = findings[0]?.title.en || "visual hierarchy and metadata polish";
  const topIssueTr = findings[0]?.title.tr || "görsel hiyerarşi ve paylaşım kartı eksikleri";
  const navItems =
    extracted.navItems.length >= 2
      ? extracted.navItems.slice(0, 4)
      : ["Home", "Explore", "About", "Contact"];

  const copy = defaultSectorCopy(extracted, sectorInfo);

  const heroBlueprint: HeroBlueprint = {
    brandName: extracted.brandName,
    accentColorHex: extracted.accentColorHex,
    navItems,
    eyebrow: {
      en: `${sectorInfo.label.en.toUpperCase()} · ${extracted.domain.toUpperCase()}`,
      tr: `${sectorInfo.label.tr.toUpperCase()} · ${extracted.domain.toUpperCase()}`,
    },
    headlineStart: copy.headlineStart,
    headlineItalic: copy.headlineItalic,
    subheadline: {
      en:
        extracted.metaDescription ||
        extracted.heroSnippet ||
        `Discover ${extracted.brandName} — thoughtfully designed around quality, atmosphere, and effortless discovery.`,
      tr:
        extracted.metaDescription ||
        extracted.heroSnippet ||
        `${extracted.brandName} dünyasını modern, hızlı ve görsel açıdan güçlü bir deneyimle keşfedin.`,
    },
    primaryCta: copy.primaryCta,
    secondaryCta: copy.secondaryCta,
    capabilities: copy.capabilities,
    sectionCards: copy.sectionCards,
  };

  return {
    source: "deterministic",
    model: "deterministic-fallback",
    executiveSummary: {
      en: `${extracted.domain} (${sectorInfo.label.en}) scored ${overallScore}/100. The clearest opportunity to improve results is: "${topIssueEn}".`,
      tr: `${extracted.domain} (${sectorInfo.label.tr}) genel değerlendirmede ${overallScore}/100 aldı. İlk öncelikli iyileştirme fırsatı: "${topIssueTr}".`,
    },
    heroBlueprint,
  };
}

export async function generateTeardown(
  extracted: ExtractedSiteData,
  sectorInfo: SectorInfo,
  overallScore: number,
  findings: AuditFinding[]
): Promise<TeardownOutput> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return buildDeterministicTeardown(extracted, sectorInfo, overallScore, findings);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const promptPayload = {
      domain: extracted.domain,
      brandName: extracted.brandName,
      sector: sectorInfo.sector,
      sectorLabel: sectorInfo.label.en,
      title: extracted.title,
      metaDescription: extracted.metaDescription,
      h1: extracted.h1s[0] || null,
      h2s: extracted.h2s.slice(0, 5),
      navItems: extracted.navItems.slice(0, 5),
      heroSnippet: extracted.heroSnippet,
      topFindings: findings.slice(0, 3).map((f) => ({
        severity: f.severity,
        title: f.title.en,
      })),
    };

    const interactionPromise = ai.interactions.create({
      model: siteConfig.audit.geminiModel,
      store: false,
      input: [
        "You are SiteXray's brand director & conversion strategist.",
        "Return strict JSON matching the schema in both English (en) and Turkish (tr).",
        "PART 1 — executiveSummary: Written FROM SiteXray TO the business owner about their real top findings. Plain language only (no DOM, TTFB, H1, JSON-LD jargon, NO hardcoded score numbers). Never suggest WhatsApp unless it fits their sector (never for cafes, tech platforms, or e-commerce).",
        "PART 2 — heroBlueprint (eyebrow, headlineStart, headlineItalic, subheadline, primaryCta, secondaryCta, capabilities, sectionCards):",
        "CRITICAL BRAND-VOICE RULE: Write AS the scanned brand's REAL flagship website speaking directly TO its own real customers (for example, a coffee brand writes invitingly about coffee, concepts, menu, beans & franchise; a hotel writes about rooms, views & stays; a clinic writes calmly about care & appointments).",
        "STRICTLY FORBIDDEN inside heroBlueprint: NEVER write agency/audit meta-copy such as 'View Full Report', 'Tam Raporu İncele', 'Website Growth Opportunity', 'Web Sitesi Büyüme Fırsatı', 'Grow your brand', 'Improve loading speed', 'Optimize SEO', or 'Redesign concept'.",
        "HONESTY RULE: Ground every heading/sectionCard in real brand facts (h2s, navItems, heroSnippet). NEVER invent fake testimonials, fake star ratings, fake review counts, or invented revenue numbers.",
        "sectionCards must be EXACTLY 3 crisp customer-facing sections matching the real website (e.g. Concepts, Shop, Franchise).",
        `DATA: ${JSON.stringify(promptPayload)}`,
      ].join("\n"),
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: jsonSchemaForGemini,
      },
    });

    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(
        () => reject(new Error(`Gemini timeout after ${siteConfig.audit.aiTimeoutMs}ms`)),
        siteConfig.audit.aiTimeoutMs
      );
    });

    const interaction = await Promise.race([
      interactionPromise,
      timeoutPromise,
    ]).finally(() => {
      if (timeoutHandle) clearTimeout(timeoutHandle);
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      return buildDeterministicTeardown(extracted, sectorInfo, overallScore, findings);
    }

    const parsedJson = JSON.parse(rawText);
    const validated = aiResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      return buildDeterministicTeardown(extracted, sectorInfo, overallScore, findings);
    }

    const d = validated.data;
    return {
      source: "gemini",
      model: siteConfig.audit.geminiModel,
      executiveSummary: d.executiveSummary,
      heroBlueprint: {
        brandName: extracted.brandName,
        accentColorHex: extracted.accentColorHex,
        navItems:
          extracted.navItems.length >= 2
            ? extracted.navItems.slice(0, 4)
            : ["Home", "Explore", "About", "Contact"],
        eyebrow: d.eyebrow,
        headlineStart: d.headlineStart,
        headlineItalic: d.headlineItalic,
        subheadline: d.subheadline,
        primaryCta: d.primaryCta,
        secondaryCta: d.secondaryCta,
        capabilities: d.capabilities.slice(0, 3),
        sectionCards: d.sectionCards.slice(0, 3),
      },
    };
  } catch {
    return buildDeterministicTeardown(extracted, sectorInfo, overallScore, findings);
  }
}
