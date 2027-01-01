"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ChevronDown,
  Server,
  Terminal,
  Zap,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type {
  AuditFinding,
  ExtractedSiteData,
  PageSpeedMetrics,
  Severity,
} from "@/lib/audit/types";

interface EvidencePanelProps {
  extracted: ExtractedSiteData;
  pageSpeed: PageSpeedMetrics;
  findings: AuditFinding[];
}

type FilterKey = "all" | Severity;

function formatEffort(effort: AuditFinding["effort"], locale: "en" | "tr"): string {
  if (locale === "tr") {
    if (effort === "15m") return "15 dk";
    if (effort === "1h") return "1 sa";
    return "1 gün";
  }
  return effort;
}

export function EvidencePanel({
  extracted,
  pageSpeed,
  findings,
}: EvidencePanelProps) {
  const { locale, dict } = useLanguage();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [openProofIds, setOpenProofIds] = useState<Record<string, boolean>>({});
  const [techDrawerOpen, setTechDrawerOpen] = useState(false);

  const toggleProof = (id: string) => {
    setOpenProofIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredFindings = useMemo(() => {
    if (filter === "all") return findings;
    return findings.filter((f) => f.severity === filter);
  }, [findings, filter]);

  const counts = useMemo(
    () => ({
      all: findings.length,
      critical: findings.filter((f) => f.severity === "critical").length,
      high: findings.filter((f) => f.severity === "high").length,
      "quick-win": findings.filter((f) => f.severity === "quick-win").length,
    }),
    [findings]
  );

  const htmlKb = (extracted.htmlBytes / 1024).toFixed(1);

  const filterButtons: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: dict.common.all, count: counts.all },
    { key: "critical", label: dict.common.critical, count: counts.critical },
    { key: "high", label: dict.common.high, count: counts.high },
    { key: "quick-win", label: dict.common.quickWin, count: counts["quick-win"] },
  ];

  const severityStyles = (severity: Severity) => {
    if (severity === "critical") {
      return {
        label: dict.common.critical,
        badge: "bg-critical/10 text-critical border-critical/30",
        accentBorder: "border-l-critical",
        Icon: AlertCircle,
      };
    }
    if (severity === "high") {
      return {
        label: dict.common.high,
        badge: "bg-high/10 text-[#9a5504] border-high/30",
        accentBorder: "border-l-high",
        Icon: AlertTriangle,
      };
    }
    return {
      label: dict.common.quickWin,
      badge: "bg-mint-light/10 text-mint-light border-mint-light/25",
      accentBorder: "border-l-mint-light",
      Icon: Zap,
    };
  };

  return (
    <div className="space-y-8">
      {/* Section Heading + Severity Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <p className="font-mono text-[11px] tracking-[0.14em] text-mint-light uppercase">
            {dict.report.chapter1Eyebrow}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl leading-[1.08] tracking-[-0.015em] text-ink-light">
            {dict.report.chapter1TitleStart}{" "}
            <em className="italic text-mint-light font-normal">
              {dict.report.chapter1TitleItalic}
            </em>
          </h2>
          <p className="text-sm sm:text-[15px] leading-relaxed text-muted-light">
            {dict.report.chapter1Subtitle}
          </p>
        </div>

        <div
          className="no-print flex flex-wrap items-center gap-2 shrink-0"
          role="tablist"
          aria-label="Filter findings by priority"
        >
          {filterButtons.map((btn) => {
            const active = filter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(btn.key)}
                className={`min-h-[38px] px-3.5 rounded-md border font-mono text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-obsidian text-ink-dark border-obsidian"
                    : "bg-surface text-muted-light border-hairline hover:border-hairline-strong hover:text-ink-light"
                }`}
              >
                {btn.label} ({btn.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Spacious 2-Column Plain-Language Findings Grid */}
      {filteredFindings.length === 0 ? (
        <div className="rounded-lg border border-hairline bg-surface p-8 text-sm text-muted-light font-mono">
          {dict.report.noFindingsForFilter}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredFindings.map((finding) => {
            const meta = severityStyles(finding.severity);
            const Icon = meta.Icon;
            const isProofOpen = Boolean(openProofIds[finding.id]);
            return (
              <article
                key={finding.id}
                className={`rounded-lg border border-hairline border-l-[3px] ${meta.accentBorder} bg-surface p-6 flex flex-col justify-between gap-5 shadow-[0_1px_2px_rgba(9,14,17,0.03)] print-break-inside-avoid print-surface`}
              >
                <div className="space-y-4">
                  {/* Top row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded border font-mono text-[10px] uppercase tracking-[0.06em] ${meta.badge}`}
                      >
                        <Icon className="w-3 h-3" />
                        {meta.label}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-light">
                        {dict.report.categories[finding.category].title}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] px-2 py-0.5 rounded bg-daylight border border-hairline text-muted-light">
                      {dict.report.effortLabel}: {formatEffort(finding.effort, locale)}
                    </span>
                  </div>

                  {/* Plain-language title */}
                  <h3 className="text-[17px] sm:text-[18px] font-semibold text-ink-light leading-snug tracking-[-0.015em]">
                    {finding.title[locale]}
                  </h3>

                  {/* Why it matters + What to do */}
                  <div className="space-y-3 pt-1">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light mb-1">
                        {dict.report.impactLabel}
                      </div>
                      <p className="text-[13.5px] leading-relaxed text-muted-light">
                        {finding.impact[locale]}
                      </p>
                    </div>
                    <div className="rounded-md bg-daylight/75 border border-hairline p-3.5">
                      <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-mint-light mb-1">
                        {dict.report.fixLabel}
                      </div>
                      <p className="text-[13.5px] leading-relaxed text-ink-light">
                        {finding.fix[locale]}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Collapsible Developer Technical Proof */}
                <div className="pt-2 border-t border-hairline/80">
                  <button
                    type="button"
                    onClick={() => toggleProof(finding.id)}
                    aria-expanded={isProofOpen}
                    className="no-print inline-flex items-center gap-1.5 min-h-[34px] font-mono text-[11px] text-muted-light hover:text-ink-light transition-colors cursor-pointer"
                  >
                    <Terminal className="w-3.5 h-3.5 text-mint-light shrink-0" />
                    <span>
                      {isProofOpen
                        ? dict.report.hideTechProof
                        : dict.report.showTechProof}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isProofOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isProofOpen && (
                    <div className="mt-2.5 rounded border border-obsidian-line bg-obsidian px-3.5 py-2.5 overflow-x-auto mono-scroll">
                      <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint-dark mb-1">
                        {dict.report.techProofLabel}
                      </div>
                      <code className="font-mono text-[11.5px] text-ink-dark/90 whitespace-nowrap">
                        {finding.domEvidence}
                      </code>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Single Collapsible Developer Telemetry Drawer (Collapsed by default) */}
      <div className="rounded-lg border border-hairline bg-surface overflow-hidden print-break-inside-avoid print-surface">
        <button
          type="button"
          onClick={() => setTechDrawerOpen((prev) => !prev)}
          aria-expanded={techDrawerOpen}
          className="w-full px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-daylight/50 transition-colors cursor-pointer"
        >
          <div className="flex items-start gap-3">
            <Terminal className="w-4 h-4 text-mint-light shrink-0 mt-1" />
            <div>
              <div className="text-sm font-semibold text-ink-light">
                {dict.report.techDrawerTitle}
              </div>
              <div className="text-xs text-muted-light mt-0.5">
                {dict.report.techDrawerSubtitle}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 pl-7 sm:pl-0">
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-daylight border border-hairline text-ink-light tabular-nums">
              HTTP {extracted.statusCode}
            </span>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-daylight border border-hairline text-ink-light tabular-nums">
              TTFB {extracted.responseTimeMs}ms
            </span>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-daylight border border-hairline text-ink-light tabular-nums">
              {htmlKb} KB
            </span>
            <ChevronDown
              className={`w-4 h-4 text-muted-light transition-transform duration-200 ${
                techDrawerOpen ? "rotate-180 text-mint-light" : ""
              }`}
            />
          </div>
        </button>

        {techDrawerOpen && (
          <div className="border-t border-hairline">
            {/* Server telemetry key/value grid */}
            <div className="p-5 bg-daylight/70 border-b border-hairline">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-light mb-2.5">
                <Server className="w-3 h-3 text-mint-light" />
                <span>{dict.report.serverBlockTitle}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-[11px] tabular-nums">
                <div className="rounded border border-hairline bg-surface px-3 py-2.5">
                  <div className="text-[10px] text-muted-light">TTFB</div>
                  <div className="font-semibold text-ink-light mt-0.5">
                    {extracted.responseTimeMs}ms
                  </div>
                </div>
                <div className="rounded border border-hairline bg-surface px-3 py-2.5">
                  <div className="text-[10px] text-muted-light">HTML</div>
                  <div className="font-semibold text-ink-light mt-0.5">
                    {htmlKb} KB
                  </div>
                </div>
                <div className="rounded border border-hairline bg-surface px-3 py-2.5">
                  <div className="text-[10px] text-muted-light">
                    {pageSpeed.source === "live" ? "LCP (LIVE)" : "LCP (EST)"}
                  </div>
                  <div className="font-semibold text-ink-light mt-0.5">
                    {(pageSpeed.lcpMs / 1000).toFixed(1)}s
                  </div>
                </div>
                <div className="rounded border border-hairline bg-surface px-3 py-2.5">
                  <div className="text-[10px] text-muted-light">ASSETS</div>
                  <div className="font-semibold text-ink-light mt-0.5">
                    {extracted.scriptsCount} js / {extracted.stylesheetsCount} css
                  </div>
                </div>
              </div>
            </div>

            {/* Raw monospace DOM evidence log */}
            <div className="bg-obsidian text-ink-dark p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-mint-dark mb-2.5">
                {dict.report.domBlockTitle}
              </div>
              <pre className="font-mono text-[12px] leading-[1.75] text-ink-dark/90 overflow-x-auto mono-scroll">
                <code>
                  {[
                    ...extracted.domEvidenceSnippets,
                    `headers: server=${extracted.serverHeaders.server || "hidden"} encoding=${extracted.serverHeaders["content-encoding"] || "none"} cache=${extracted.serverHeaders["cache-control"] || "none"}`,
                  ].join("\n")}
                </code>
              </pre>
              <p className="mt-3 pt-2.5 border-t border-obsidian-line font-mono text-[10px] text-muted-dark">
                {pageSpeed.note[locale]}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
