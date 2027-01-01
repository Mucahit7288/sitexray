import { siteConfig } from "@/config/site";
import type { AuditFinding, OutreachDraft } from "./types";

export interface OutreachInput {
  brandName: string;
  domain: string;
  overallScore: number;
  findings: AuditFinding[];
  reportUrl: string;
  senderName?: string;
}

export function buildClientShareUrl(
  baseReportUrl: string,
  lang: "en" | "tr"
): string {
  const cleanBase = baseReportUrl.split("?")[0].split("#")[0].replace(/\/+$/, "");
  return `${cleanBase}?view=client&lang=${lang}`;
}

export function buildOutreachDrafts(input: OutreachInput): {
  en: OutreachDraft;
  tr: OutreachDraft;
} {
  const sender = input.senderName?.trim() || siteConfig.contact.defaultSenderName;
  const topFindings = input.findings.slice(0, 2);
  const enClientUrl = buildClientShareUrl(input.reportUrl, "en");
  const trClientUrl = buildClientShareUrl(input.reportUrl, "tr");

  const enBullets =
    topFindings.length > 0
      ? topFindings.map((f) => `• ${f.title.en}`).join("\n")
      : "• A few quick conversion & speed wins on mobile";

  const trBullets =
    topFindings.length > 0
      ? topFindings.map((f) => `• ${f.title.tr}`).join("\n")
      : "• Mobilde birkaç hızlı dönüşüm ve hız iyileştirmesi";

  const en: OutreachDraft = {
    whatsapp: [
      `Hi ${input.brandName} team — I ran a quick technical & conversion X-ray on ${input.domain} (${input.overallScore}/100).`,
      ``,
      `Two quick things costing mobile inquiries:`,
      enBullets,
      ``,
      `I put together your private client report + a live redesigned Hero concept using your own brand here:`,
      `${enClientUrl}`,
      ``,
      `Happy to walk you through it in 5 minutes if useful. — ${sender}`,
    ].join("\n"),
    emailSubject: `Quick X-ray + redesigned Hero preview for ${input.domain} (${input.overallScore}/100)`,
    emailBody: [
      `Hi ${input.brandName} team,`,
      ``,
      `Instead of sending a generic pitch, I ran a quick conversion, speed, and SEO teardown on ${input.domain} — it currently scores ${input.overallScore}/100.`,
      ``,
      `Top opportunities found:`,
      enBullets,
      ``,
      `You can review your private report (plus a live Before/After Hero preview built around your real brand) here:`,
      `${enClientUrl}`,
      ``,
      `If you'd like these fixes implemented or want to discuss a fast redesign, just reply to this email.`,
      ``,
      `Best,`,
      sender,
    ].join("\n"),
  };

  const tr: OutreachDraft = {
    whatsapp: [
      `Merhaba ${input.brandName} ekibi — ${input.domain} için kısa bir hız ve dönüşüm röntgeni çıkardım (${input.overallScore}/100).`,
      ``,
      `Mobilde talep kaybettirebilecek iki somut bulgu:`,
      trBullets,
      ``,
      `Size özel hazırlanmış raporu ve kendi markanızla çizilmiş yeni Hero önizlemesini burada görebilirsiniz:`,
      `${trClientUrl}`,
      ``,
      `İsterseniz 5 dakikada üzerinden geçebiliriz. — ${sender}`,
    ].join("\n"),
    emailSubject: `${input.domain} için özel analiz ve yeni Hero önizlemesi (${input.overallScore}/100)`,
    emailBody: [
      `Merhaba ${input.brandName} ekibi,`,
      ``,
      `Genel bir tanıtım mesajı göndermek yerine ${input.domain} üzerinde hızlı bir dönüşüm, hız ve Google görünürlük analizi yaptım — mevcut skorunuz ${input.overallScore}/100.`,
      ``,
      `Öne çıkan iki fırsat:`,
      trBullets,
      ``,
      `Size özel hazırlanan raporu ve kendi markanızla oluşturulan Before/After Hero önizlemesini bu bağlantıdan inceleyebilirsiniz:`,
      `${trClientUrl}`,
      ``,
      `Bu maddelerin hızla düzeltilmesini veya yenileme sürecini konuşmak isterseniz bu e-postayı yanıtlamanız yeterli.`,
      ``,
      `İyi çalışmalar,`,
      sender,
    ].join("\n"),
  };

  return { en, tr };
}
