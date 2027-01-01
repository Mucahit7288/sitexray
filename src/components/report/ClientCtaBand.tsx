"use client";

import React from "react";
import { ArrowUpRight, Mail, MessageCircle, Printer } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { siteConfig } from "@/config/site";
import type { AuditReport } from "@/lib/audit/types";

interface ClientCtaBandProps {
  report: AuditReport;
}

export function ClientCtaBand({ report }: ClientCtaBandProps) {
  const { locale, dict } = useLanguage();

  const whatsappMessage =
    locale === "tr"
      ? `Merhaba, ${report.extracted.domain} (${report.overallScore}/100) için hazırladığınız SiteXray raporunu ve yeni tasarım önizlemesini inceledim. Detayları konuşabilir miyiz?`
      : `Hi, I reviewed the SiteXray report and redesigned preview for ${report.extracted.domain} (${report.overallScore}/100). I'd love to discuss next steps.`;

  const emailSubject =
    locale === "tr"
      ? `${report.extracted.domain} — Yeniden tasarım görüşmesi`
      : `${report.extracted.domain} — Redesign discussion`;

  const whatsappHref = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    whatsappMessage
  )}`;
  const emailHref = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
    emailSubject
  )}&body=${encodeURIComponent(whatsappMessage)}`;

  return (
    <section
      id="next-steps"
      className="no-print rounded-xl border border-obsidian-line bg-obsidian obsidian-grid text-ink-dark overflow-hidden shadow-[0_24px_60px_rgba(9,14,17,0.2)]"
    >
      <div className="p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-mint-dark uppercase">
            <span>{dict.report.clientCta.eyebrow}</span>
            <span className="text-obsidian-line">·</span>
            <span className="text-muted-dark">{report.extracted.domain}</span>
          </div>

          <h2 className="font-serif text-4xl sm:text-5xl leading-[1.03] tracking-[-0.02em] text-ink-dark">
            {dict.report.clientCta.titleStart}{" "}
            <em className="italic text-mint-dark font-normal">
              {dict.report.clientCta.titleItalic}
            </em>
          </h2>

          <p className="text-sm sm:text-[15px] leading-relaxed text-muted-dark max-w-xl">
            {dict.report.clientCta.subtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 rounded-md bg-mint-dark text-obsidian font-semibold text-sm hover:bg-[#49eba9] active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{dict.report.clientCta.whatsappCta}</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <a
            href={emailHref}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-md border border-obsidian-line bg-obsidian-surface text-ink-dark font-medium text-sm hover:border-mint-dark/60 transition-colors whitespace-nowrap"
          >
            <Mail className="w-4 h-4 text-mint-dark" />
            <span>{dict.report.clientCta.emailCta}</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-md border border-obsidian-line bg-transparent text-muted-dark font-mono text-xs hover:text-ink-dark hover:border-muted-dark/50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>{dict.report.clientCta.printCta}</span>
          </button>
        </div>
      </div>

      <div className="px-7 sm:px-10 lg:px-12 py-4 border-t border-obsidian-line bg-[#060A0C] flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-muted-dark">
        <span>{dict.report.clientCta.responseNote}</span>
        <span>
          {siteConfig.contact.email} · +90 551 134 84 73
        </span>
      </div>
    </section>
  );
}
