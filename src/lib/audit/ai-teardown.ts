import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import type {
  AuditFinding,
  ExtractedSiteData,
  HeroBlueprint,
  TeardownOutput,
} from "./types";

const bilingualSchema = z.object({
  en: z.string().min(2).max(280),
  tr: z.string().min(2).max(280),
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
});

const jsonSchemaForGemini = {
  type: "object",
  properties: {
    executiveSummary: {
      type: "object",
      properties: { en: { type: "string" }, tr: { type: "string" } },
      required: ["en", "tr"],
    },
    eyebrow: {
      type: "object",
      properties: { en: { type: "string" }, tr: { type: "string" } },
      required: ["en", "tr"],
    },
    headlineStart: {
      type: "object",
      properties: { en: { type: "string" }, tr: { type: "string" } },
      required: ["en", "tr"],
    },
    headlineItalic: {
      type: "object",
      properties: { en: { type: "string" }, tr: { type: "string" } },
      required: ["en", "tr"],
    },
    subheadline: {
      type: "object",
      properties: { en: { type: "string" }, tr: { type: "string" } },
      required: ["en", "tr"],
    },
    primaryCta: {
      type: "object",
      properties: { en: { type: "string" }, tr: { type: "string" } },
      required: ["en", "tr"],
    },
    secondaryCta: {
      type: "object",
      properties: { en: { type: "string" }, tr: { type: "string" } },
      required: ["en", "tr"],
    },
    capabilities: {
      type: "array",
      items: {
        type: "object",
        properties: { en: { type: "string" }, tr: { type: "string" } },
        required: ["en", "tr"],
      },
      minItems: 3,
      maxItems: 4,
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
  ],
};

export function buildDeterministicTeardown(
  extracted: ExtractedSiteData,
  overallScore: number,
  findings: AuditFinding[]
): TeardownOutput {
  const topIssueEn = findings[0]?.title.en || "conversion clarity gaps";
  const topIssueTr = findings[0]?.title.tr || "dönüşüm netliği eksikleri";
  const navItems =
    extracted.navItems.length >= 2
      ? extracted.navItems.slice(0, 4)
      : ["Services", "About", "Work", "Contact"];

  const baseHeadline = extracted.h1s[0] || extracted.brandName;
  const trimmedHeadline =
    baseHeadline.length > 42 ? `${baseHeadline.slice(0, 39).trim()}…` : baseHeadline;

  const heroBlueprint: HeroBlueprint = {
    brandName: extracted.brandName,
    accentColorHex: extracted.accentColorHex,
    navItems,
    eyebrow: {
      en: extracted.domain.toUpperCase(),
      tr: extracted.domain.toUpperCase(),
    },
    headlineStart: {
      en: `${trimmedHeadline}, built for`,
      tr: `${trimmedHeadline} için`,
    },
    headlineItalic: {
      en: "clarity & inquiries.",
      tr: "netlik ve dönüşüm.",
    },
    subheadline: {
      en:
        extracted.metaDescription ||
        extracted.heroSnippet ||
        `A sharper, faster first impression for ${extracted.brandName} with direct mobile contact paths and structured proof.`,
      tr:
        extracted.metaDescription ||
        extracted.heroSnippet ||
        `${extracted.brandName} için mobilde doğrudan iletişim sağlayan, daha hızlı ve net ilk ekran kurgusu.`,
    },
    primaryCta: {
      en: extracted.ctaTexts[0] || "Message on WhatsApp",
      tr: extracted.ctaTexts[0] || "WhatsApp'tan Yaz",
    },
    secondaryCta: {
      en: "Explore Services",
      tr: "Hizmetleri İncele",
    },
    capabilities: [
      { en: "Clear H1 value proposition", tr: "Net H1 değer önerisi" },
      { en: "One-tap mobile contact bar", tr: "Tek dokunuş mobil iletişim" },
      { en: "Fast semantic HTML structure", tr: "Hızlı semantik HTML yapısı" },
    ],
  };

  return {
    source: "deterministic",
    model: "deterministic-fallback",
    executiveSummary: {
      en: `${extracted.domain} scored ${overallScore}/100. The single biggest quick win to get more customer inquiries is fixing: "${topIssueEn}".`,
      tr: `${extracted.domain} genel değerlendirmede ${overallScore}/100 aldı. Daha fazla müşteri talebi almak için ilk öncelikli adım: "${topIssueTr}".`,
    },
    heroBlueprint,
  };
}

export async function generateTeardown(
  extracted: ExtractedSiteData,
  overallScore: number,
  findings: AuditFinding[]
): Promise<TeardownOutput> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return buildDeterministicTeardown(extracted, overallScore, findings);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const promptPayload = {
      domain: extracted.domain,
      brandName: extracted.brandName,
      title: extracted.title,
      metaDescription: extracted.metaDescription,
      h1: extracted.h1s[0] || null,
      h2s: extracted.h2s.slice(0, 4),
      navItems: extracted.navItems.slice(0, 5),
      heroSnippet: extracted.heroSnippet,
      overallScore,
      topFindings: findings.slice(0, 3).map((f) => ({
        severity: f.severity,
        title: f.title.en,
        evidence: f.domEvidence,
      })),
    };

    const interactionPromise = ai.interactions.create({
      model: siteConfig.audit.geminiModel,
      store: false,
      input: [
        "You are SiteXray's conversion & editorial UX strategist writing for a non-technical business owner.",
        "Return strict JSON matching the schema in both English (en) and Turkish (tr).",
        "CRITICAL HONESTY RULE: Use ONLY facts from the extracted site data below. NEVER invent customer reviews, fake star ratings, fake revenue numbers, years in business, or client counts.",
        "PLAIN LANGUAGE RULE: Avoid developer jargon like DOM, TTFB, H1, JSON-LD, viewport, or meta tags in executiveSummary and capabilities.",
        "Do NOT write a hardcoded numeric score like 54/100 inside executiveSummary (scores are displayed separately beside the summary).",
        "Keep headlineStart short (2-5 words) and headlineItalic short (2-3 words).",
        "Keep executiveSummary concise (2 friendly sentences max) highlighting the top 1-2 business opportunities for this domain.",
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
      return buildDeterministicTeardown(extracted, overallScore, findings);
    }

    const parsedJson = JSON.parse(rawText);
    const validated = aiResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      return buildDeterministicTeardown(extracted, overallScore, findings);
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
            : ["Services", "About", "Work", "Contact"],
        eyebrow: d.eyebrow,
        headlineStart: d.headlineStart,
        headlineItalic: d.headlineItalic,
        subheadline: d.subheadline,
        primaryCta: d.primaryCta,
        secondaryCta: d.secondaryCta,
        capabilities: d.capabilities.slice(0, 3),
      },
    };
  } catch {
    return buildDeterministicTeardown(extracted, overallScore, findings);
  }
}
