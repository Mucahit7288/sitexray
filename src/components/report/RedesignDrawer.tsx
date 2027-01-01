"use client";

import React, { useEffect } from "react";
import { Mail, MessageCircle, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { siteConfig } from "@/config/site";

interface RedesignDrawerProps {
  open: boolean;
  onClose: () => void;
  domain: string;
  overallScore: number;
  reportId: string;
}

export function RedesignDrawer({
  open,
  onClose,
  domain,
  overallScore,
  reportId,
}: RedesignDrawerProps) {
  const { dict } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const message = `SiteXray Redesign Brief: ${domain} (Score: ${overallScore}/100) — Report: ${reportId}`;
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
  const emailUrl = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
    `Redesign request for ${domain}`
  )}&body=${encodeURIComponent(message)}`;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label={dict.common.close}
        onClick={onClose}
        className="fixed inset-0 bg-obsidian/70 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={dict.report.drawer.title}
        className="relative z-10 w-full max-w-md h-full bg-surface border-l border-hairline shadow-2xl flex flex-col justify-between p-6 overflow-y-auto"
      >
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-hairline">
            <div>
              <h2 className="font-serif text-3xl text-ink-light">
                {dict.report.drawer.title}
              </h2>
              <p className="text-sm text-muted-light mt-1.5 leading-relaxed">
                {dict.report.drawer.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={dict.common.close}
              className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-hairline hover:bg-daylight text-ink-light shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div className="rounded border border-hairline bg-daylight p-3">
              <div className="text-[10px] text-muted-light uppercase tracking-[0.1em]">
                {dict.report.drawer.domainLabel}
              </div>
              <div className="text-xs font-semibold text-ink-light mt-1 truncate">
                {domain}
              </div>
            </div>
            <div className="rounded border border-hairline bg-daylight p-3">
              <div className="text-[10px] text-muted-light uppercase tracking-[0.1em]">
                {dict.report.drawer.scoreLabel}
              </div>
              <div className="text-xs font-semibold text-ink-light mt-1 tabular-nums">
                {overallScore}/100
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-4 rounded-md bg-obsidian text-mint-dark font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-obsidian-elevated transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              {dict.report.drawer.whatsappCta}
            </a>
            <a
              href={emailUrl}
              className="w-full min-h-[48px] px-4 rounded-md border border-hairline-strong bg-surface text-ink-light font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-daylight transition-colors"
            >
              <Mail className="w-4 h-4" />
              {dict.report.drawer.emailCta}
            </a>
          </div>
        </div>

        <p className="font-mono text-[10px] text-muted-light pt-6 border-t border-hairline">
          {dict.report.drawer.note}
        </p>
      </aside>
    </div>
  );
}
