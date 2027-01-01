"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Mail, MessageCircle, Send } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { siteConfig } from "@/config/site";
import { buildOutreachDrafts } from "@/lib/audit/outreach";
import type { AuditReport } from "@/lib/audit/types";

interface OutreachPanelProps {
  report: AuditReport;
}

export function OutreachPanel({ report }: OutreachPanelProps) {
  const { locale, dict } = useLanguage();
  const [channel, setChannel] = useState<"whatsapp" | "email">("whatsapp");
  const [senderName, setSenderName] = useState<string>(siteConfig.contact.defaultSenderName);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const drafts = useMemo(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : siteConfig.url;
    const reportUrl = `${origin.replace(/\/+$/, "")}/report/${report.id}`;
    return buildOutreachDrafts({
      brandName: report.extracted.brandName,
      domain: report.extracted.domain,
      overallScore: report.overallScore,
      findings: report.findings,
      reportUrl,
      senderName,
    });
  }, [report, senderName]);

  const activeDraft = drafts[locale];

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(activeDraft.whatsapp)}`;
  const emailHref = `mailto:?subject=${encodeURIComponent(
    activeDraft.emailSubject
  )}&body=${encodeURIComponent(activeDraft.emailBody)}`;

  return (
    <section
      id="outreach"
      className="no-print rounded-lg border border-obsidian-line bg-obsidian text-ink-dark overflow-hidden shadow-[0_20px_50px_rgba(9,14,17,0.18)]"
    >
      <div className="p-5 sm:p-7 border-b border-obsidian-line flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <p className="font-mono text-[11px] tracking-[0.14em] text-mint-dark uppercase">
            {dict.report.outreachEyebrow}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl leading-[1.06] tracking-[-0.015em] text-ink-dark">
            {dict.report.outreachTitleStart}{" "}
            <em className="italic text-mint-dark font-normal">
              {dict.report.outreachTitleItalic}
            </em>
          </h2>
          <p className="text-sm leading-relaxed text-muted-dark">
            {dict.report.outreachSubtitle}
          </p>
        </div>

        {/* Channel Switch + Sender Name */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 shrink-0">
          <div className="space-y-1">
            <label
              htmlFor="sender-name-input"
              className="block font-mono text-[10px] uppercase tracking-[0.1em] text-muted-dark"
            >
              {dict.report.senderNameLabel}
            </label>
            <input
              id="sender-name-input"
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="min-h-[42px] w-full sm:w-48 px-3 rounded-md bg-obsidian-surface border border-obsidian-line text-xs font-mono text-ink-dark focus:outline-none focus:border-mint-dark"
            />
          </div>

          <div
            role="tablist"
            aria-label="Outreach channel"
            className="inline-flex rounded-md border border-obsidian-line bg-obsidian-surface p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={channel === "whatsapp"}
              onClick={() => setChannel("whatsapp")}
              className={`min-h-[38px] px-3.5 rounded inline-flex items-center gap-1.5 font-mono text-xs transition-colors cursor-pointer ${
                channel === "whatsapp"
                  ? "bg-mint-dark text-obsidian font-semibold"
                  : "text-muted-dark hover:text-ink-dark"
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              {dict.report.whatsappTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={channel === "email"}
              onClick={() => setChannel("email")}
              className={`min-h-[38px] px-3.5 rounded inline-flex items-center gap-1.5 font-mono text-xs transition-colors cursor-pointer ${
                channel === "email"
                  ? "bg-mint-dark text-obsidian font-semibold"
                  : "text-muted-dark hover:text-ink-dark"
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              {dict.report.emailTab}
            </button>
          </div>
        </div>
      </div>

      {/* Pitch Preview & One-Click Copy Controls */}
      <div className="p-5 sm:p-7 space-y-4">
        {channel === "email" && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-dark">
                {dict.report.subjectLabel}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(activeDraft.emailSubject, "subject")}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-mint-dark hover:underline cursor-pointer"
              >
                {copiedKey === "subject" ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    {dict.common.copied}
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    {dict.report.copySubject}
                  </>
                )}
              </button>
            </div>
            <div className="rounded-md border border-obsidian-line bg-[#060A0C] px-4 py-2.5 font-mono text-xs text-ink-dark">
              {activeDraft.emailSubject}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-dark">
            {dict.report.messageLabel} · {locale.toUpperCase()}
          </div>
          <pre className="rounded-md border border-obsidian-line bg-[#060A0C] p-4 sm:p-5 font-mono text-[12.5px] leading-[1.7] text-ink-dark/95 whitespace-pre-wrap break-words">
            {channel === "whatsapp" ? activeDraft.whatsapp : activeDraft.emailBody}
          </pre>
        </div>

        {/* Primary Action Row */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {channel === "whatsapp" ? (
            <>
              <button
                type="button"
                onClick={() => handleCopy(activeDraft.whatsapp, "wa")}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md bg-mint-dark text-obsidian font-semibold text-sm hover:bg-[#49eba9] active:scale-[0.98] transition-all cursor-pointer"
              >
                {copiedKey === "wa" ? (
                  <>
                    <Check className="w-4 h-4" />
                    {dict.report.pitchCopied}
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    {dict.report.copyWhatsapp}
                  </>
                )}
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md border border-obsidian-line bg-obsidian-surface text-ink-dark text-sm font-medium hover:border-mint-dark/60 transition-colors"
              >
                <Send className="w-4 h-4 text-mint-dark" />
                {dict.report.openWhatsapp}
              </a>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    `Subject: ${activeDraft.emailSubject}\n\n${activeDraft.emailBody}`,
                    "email"
                  )
                }
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md bg-mint-dark text-obsidian font-semibold text-sm hover:bg-[#49eba9] active:scale-[0.98] transition-all cursor-pointer"
              >
                {copiedKey === "email" ? (
                  <>
                    <Check className="w-4 h-4" />
                    {dict.report.pitchCopied}
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    {dict.report.copyEmail}
                  </>
                )}
              </button>
              <a
                href={emailHref}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md border border-obsidian-line bg-obsidian-surface text-ink-dark text-sm font-medium hover:border-mint-dark/60 transition-colors"
              >
                <Mail className="w-4 h-4 text-mint-dark" />
                {dict.report.openEmail}
              </a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
