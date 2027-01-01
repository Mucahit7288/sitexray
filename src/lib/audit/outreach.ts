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

export function buildOutreachDrafts(input: OutreachInput): {
  en: OutreachDraft;
  tr: OutreachDraft;
} {
  const sender = input.senderName?.trim() || siteConfig.contact.defaultSenderName;
  const topFindings = input.findings.slice(0, 2);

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
      `I put together the full evidence report + a live redesigned Hero concept using your own brand here:`,
      `${input.reportUrl}`,
      ``,
      `Happy to walk you through it in 5 minutes if useful. — ${sender}`,
    ].join("\n"),
    emailSubject: `Quick X-ray + redesigned Hero preview for ${input.domain} (${input.overallScore}/100)`,
    emailBody: [
      `Hi ${input.brandName} team,`,
      ``,
      `Instead of sending a generic pitch, I ran a quick conversion, speed, and SEO teardown on ${input.domain} — it currently scores ${input.overallScore}/100.`,
      ``,
      `Top findings backed by live DOM evidence:`,
      enBullets,
      ``,
      `You can review the full diagnostic report (plus a live Before/After Hero preview built around your real brand) here:`,
      `${input.reportUrl}`,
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
      `Tüm teknik kanıtları ve kendi markanızla hazırlanmış yeni Hero önizlemesini burada görebilirsiniz:`,
      `${input.reportUrl}`,
      ``,
      `İsterseniz 5 dakikada üzerinden geçebiliriz. — ${sender}`,
    ].join("\n"),
    emailSubject: `${input.domain} için teknik analiz ve yeni Hero önizlemesi (${input.overallScore}/100)`,
    emailBody: [
      `Merhaba ${input.brandName} ekibi,`,
      ``,
      `Genel bir tanıtım mesajı göndermek yerine ${input.domain} üzerinde hızlı bir dönüşüm, hız ve SEO analizi yaptım — mevcut skorunuz ${input.overallScore}/100.`,
      ``,
      `Canlı DOM kanıtlarıyla öne çıkan bulgular:`,
      trBullets,
      ``,
      `Detaylı raporu ve kendi markanızla hazırlanan Before/After Hero önizlemesini bu bağlantıdan inceleyebilirsiniz:`,
      `${input.reportUrl}`,
      ``,
      `Bu maddelerin hızla düzeltilmesini veya yenileme sürecini konuşmak isterseniz bu e-postayı yanıtlamanız yeterli.`,
      ``,
      `İyi çalışmalar,`,
      sender,
    ].join("\n"),
  };

  return { en, tr };
}
