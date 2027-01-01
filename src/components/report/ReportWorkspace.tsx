"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  MessageSquare,
  Printer,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { TactileButton } from "@/components/motion/TactileButton";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { ClientCtaBand } from "@/components/report/ClientCtaBand";
import { EvidencePanel } from "@/components/report/EvidencePanel";
import { HeroPreviewPanel } from "@/components/report/HeroPreviewPanel";
import { OutreachPanel } from "@/components/report/OutreachPanel";
import { RedesignDrawer } from "@/components/report/RedesignDrawer";
import { ScoreStrip } from "@/components/report/ScoreStrip";
import { buildClientShareUrl } from "@/lib/audit/outreach";
import type { AuditReport } from "@/lib/audit/types";
import { smoothScrollToId } from "@/lib/smooth-scroll";

interface ReportWorkspaceProps {
  report: AuditReport;
  lockedClientView?: boolean;
}

export function ReportWorkspace({
  report,
  lockedClientView = false,
}: ReportWorkspaceProps) {
  const { locale, dict } = useLanguage();
  const [linkCopied, setLinkCopied] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [previewAsClient, setPreviewAsClient] = useState(lockedClientView);

  const isClientView = lockedClientView || previewAsClient;

  const handleCopyClientLink = async () => {
    const shareUrl = buildClientShareUrl(
      `${window.location.origin}/report/${report.id}`,
      locale
    );
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = shareUrl;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 2000);
  };

  const formattedDate = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(report.createdAt));

  const scoreTone =
    report.overallScore >= 78
      ? "text-mint-dark border-mint-dark/40"
      : report.overallScore >= 55
        ? "text-[#fcd34d] border-high/40"
        : "text-[#ff9b9b] border-critical/40";

  return (
    <div className="min-h-screen flex flex-col bg-daylight text-ink-light">
      <SiteHeader
        clientMode={isClientView}
        onClientCtaClick={() => setDrawerOpen(true)}
      />

      {/* Top Dark #090E11 Diagnostic Strip */}
      <section
        id="verdict"
        className="bg-obsidian obsidian-grid text-ink-dark border-b border-obsidian-line print-dark-header"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12 space-y-6">
          {/* 3-Chapter progress rail + action bar */}
          <div className="no-print flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-obsidian-line">
            <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
              {!isClientView && (
                <>
                  <TransitionLink
                    href="/"
                    variant="xray-shutter"
                    className="inline-flex items-center gap-1.5 text-muted-dark hover:text-ink-dark transition-colors min-h-[34px]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {dict.common.scanAnother}
                  </TransitionLink>
                  <span className="text-obsidian-line hidden sm:inline">|</span>
                </>
              )}
              <button
                type="button"
                onClick={() => smoothScrollToId("analysis", 104)}
                className="text-mint-dark hover:underline cursor-pointer"
              >
                {dict.report.rail.analysis}
              </button>
              <button
                type="button"
                onClick={() => smoothScrollToId("preview", 104)}
                className="text-muted-dark hover:text-ink-dark cursor-pointer"
              >
                {dict.report.rail.preview}
              </button>
              <button
                type="button"
                onClick={() =>
                  smoothScrollToId(isClientView ? "next-steps" : "outreach", 104)
                }
                className="text-muted-dark hover:text-ink-dark cursor-pointer"
              >
                {isClientView
                  ? dict.report.rail.nextSteps
                  : dict.report.rail.outreach}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Sales Mode vs Client View Preview Toggle (hidden on locked ?view=client links) */}
              {!lockedClientView && (
                <div
                  role="group"
                  aria-label="Report audience mode"
                  className="inline-flex items-center rounded-md border border-obsidian-line bg-obsidian-surface p-0.5 font-mono text-[11px]"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewAsClient(false)}
                    className={`min-h-[34px] px-2.5 rounded transition-colors cursor-pointer ${
                      !previewAsClient
                        ? "bg-mint-dark text-obsidian font-semibold"
                        : "text-muted-dark hover:text-ink-dark"
                    }`}
                  >
                    {dict.report.actions.salesMode}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewAsClient(true)}
                    className={`min-h-[34px] px-2.5 rounded inline-flex items-center gap-1 transition-colors cursor-pointer ${
                      previewAsClient
                        ? "bg-mint-dark text-obsidian font-semibold"
                        : "text-muted-dark hover:text-ink-dark"
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    {dict.report.actions.clientPreview}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopyClientLink}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-md border border-obsidian-line bg-obsidian-surface text-xs font-mono text-ink-dark hover:border-mint-dark/60 cursor-pointer"
              >
                {linkCopied ? (
                  <Check className="w-3.5 h-3.5 text-mint-dark" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-muted-dark" />
                )}
                <span>
                  {linkCopied
                    ? dict.report.actions.linkCopied
                    : dict.report.actions.copyLink}
                </span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-md border border-obsidian-line bg-obsidian-surface text-xs font-mono text-ink-dark hover:border-mint-dark/60 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-muted-dark" />
                <span>{dict.report.actions.printPdf}</span>
              </button>

              {!isClientView && (
                <button
                  type="button"
                  onClick={() => smoothScrollToId("outreach", 104)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-md border border-obsidian-line bg-obsidian-surface text-xs font-mono text-mint-dark hover:border-mint-dark/60 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{dict.report.actions.outreachJump}</span>
                </button>
              )}

              <TactileButton
                type="button"
                variant="mint"
                onClick={() => setDrawerOpen(true)}
                className="min-h-[40px] px-3.5 py-1.5 text-xs"
              >
                {dict.report.actions.requestRedesign}
              </TactileButton>
            </div>
          </div>

          {/* Domain, Provenance & Overall Score Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              {/* Honest Provenance Badges */}
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.1em] uppercase">
                <span
                  className={`px-2 py-0.5 rounded border ${
                    report.source === "live"
                      ? "bg-mint-dark/12 border-mint-dark/35 text-mint-dark"
                      : "bg-high/15 border-high/40 text-[#fcd34d]"
                  }`}
                >
                  {report.source === "live"
                    ? dict.report.provenance.liveScan
                    : dict.report.provenance.sampleScan}
                </span>
                <span className="px-2 py-0.5 rounded border border-obsidian-line bg-obsidian-surface text-muted-dark">
                  {report.pageSpeed.source === "live"
                    ? dict.report.provenance.psiLive
                    : dict.report.provenance.psiFallback}
                </span>
                <span className="px-2 py-0.5 rounded border border-obsidian-line bg-obsidian-surface text-muted-dark inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-mint-dark" />
                  {report.teardown.source === "gemini"
                    ? dict.report.provenance.aiLive
                    : dict.report.provenance.aiFallback}
                </span>
                {report.sectorLabel && (
                  <span className="px-2 py-0.5 rounded border border-mint-dark/30 bg-mint-dark/10 text-mint-dark">
                    {report.sectorLabel[locale]}
                  </span>
                )}
                <span className="text-muted-dark">
                  {dict.report.scannedAt}: {formattedDate}
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] leading-[1.02] tracking-[-0.02em] text-ink-dark break-words">
                {report.extracted.brandName}{" "}
                <em className="italic text-mint-dark font-normal text-[0.75em]">
                  ({report.extracted.domain})
                </em>
              </h1>

              <p className="text-sm sm:text-[16px] leading-relaxed text-muted-dark max-w-3xl">
                {report.teardown.executiveSummary[locale]}
              </p>
            </div>

            {/* Overall Tabular Score */}
            <div className="lg:col-span-4 flex lg:justify-end">
              <div
                className={`w-full sm:w-auto min-w-[215px] rounded-lg border bg-obsidian-surface px-6 py-5 ${scoreTone}`}
              >
                <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-muted-dark">
                  {dict.report.overallScore}
                </div>
                <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
                  <span className="text-5xl font-semibold tracking-[-0.03em]">
                    {report.overallScore}
                  </span>
                  <span className="text-base text-muted-dark">/100</span>
                </div>
                <div className="mt-2 font-mono text-[11px] text-muted-dark">
                  {report.findings.length} {dict.report.findingsCount}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Spacious 3-Chapter Sequential Report Flow */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-16 lg:space-y-20">
        {/* CHAPTER 01: SITE ANALYSIS */}
        <section id="analysis" className="space-y-10">
          <ScoreStrip categories={report.categories} />
          <EvidencePanel
            extracted={report.extracted}
            pageSpeed={report.pageSpeed}
            findings={report.findings}
          />
        </section>

        {/* CHAPTER 02: LARGE FULL-WIDTH BEFORE & AFTER HERO SHOWCASE + 3 LUXURY THEMES */}
        <div className="border-t border-hairline pt-12 lg:pt-16">
          <HeroPreviewPanel report={report} />
        </div>

        {/* CHAPTER 03: CLIENT CLOSING CTA (in Client View) OR AGENCY SALES PITCH (in Sales Mode) */}
        <div className="border-t border-hairline pt-12 lg:pt-16">
          {isClientView ? (
            <ClientCtaBand report={report} />
          ) : (
            <OutreachPanel report={report} />
          )}
        </div>
      </main>

      <RedesignDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        domain={report.extracted.domain}
        overallScore={report.overallScore}
        reportId={report.id}
      />
    </div>
  );
}
