"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, AlertTriangle, Server, Terminal, Zap } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { AuditFinding, ExtractedSiteData, PageSpeedMetrics, Severity } from "@/lib/audit/types";

interface EvidencePanelProps {
  extracted: ExtractedSiteData;
  pageSpeed: PageSpeedMetrics;
  findings: AuditFinding[];
}

type FilterKey = "all" | Severity;

export function EvidencePanel({
  extracted,
  pageSpeed,
  findings,
}: EvidencePanelProps) {
  const { locale, dict } = useLanguage();
  const [filter, setFilter] = useState<FilterKey>("all");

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
        Icon: AlertCircle,
      };
    }
    if (severity === "high") {
      return {
        label: dict.common.high,
        badge: "bg-high/10 text-[#9a5504] border-high/30",
        Icon: AlertTriangle,
      };
    }
    return {
      label: dict.common.quickWin,
      badge: "bg-mint-light/10 text-mint-light border-mint-light/25",
      Icon: Zap,
    };
  };

  return (
    <div id="telemetry" className="space-y-6">
      {/* Monospace DOM & Server Telemetry Block */}
      <div className="rounded-lg border border-hairline bg-surface overflow-hidden print-break-inside-avoid print-surface">
        <div className="px-5 py-4 border-b border-hairline flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-[-0.015em] text-ink-light flex items-start gap-2 leading-snug">
              <Terminal className="w-4 h-4 text-mint-light shrink-0 mt-0.5" />
              <span>{dict.report.evidenceTitle}</span>
            </h2>
            <p className="text-xs text-muted-light mt-1">
              {dict.report.evidenceSubtitle}
            </p>
          </div>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] px-2 py-0.5 rounded bg-daylight border border-hairline text-muted-light">
            HTTP {extracted.statusCode}
          </span>
        </div>

        {/* Server telemetry key/value grid */}
        <div className="p-4 bg-daylight/70 border-b border-hairline">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-light mb-2.5">
            <Server className="w-3 h-3 text-mint-light" />
            <span>{dict.report.serverBlockTitle}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] tabular-nums">
            <div className="rounded border border-hairline bg-surface px-2.5 py-2">
              <div className="text-[10px] text-muted-light">TTFB</div>
              <div className="font-semibold text-ink-light mt-0.5">
                {extracted.responseTimeMs}ms
              </div>
            </div>
            <div className="rounded border border-hairline bg-surface px-2.5 py-2">
              <div className="text-[10px] text-muted-light">HTML</div>
              <div className="font-semibold text-ink-light mt-0.5">{htmlKb} KB</div>
            </div>
            <div className="rounded border border-hairline bg-surface px-2.5 py-2">
              <div className="text-[10px] text-muted-light">
                {pageSpeed.source === "live" ? "LCP (LIVE)" : "LCP (EST)"}
              </div>
              <div className="font-semibold text-ink-light mt-0.5">
                {(pageSpeed.lcpMs / 1000).toFixed(1)}s
              </div>
            </div>
            <div className="rounded border border-hairline bg-surface px-2.5 py-2">
              <div className="text-[10px] text-muted-light">SCRIPTS</div>
              <div className="font-semibold text-ink-light mt-0.5">
                {extracted.scriptsCount} js / {extracted.stylesheetsCount} css
              </div>
            </div>
          </div>
        </div>

        {/* Raw monospace DOM evidence log */}
        <div className="bg-obsidian text-ink-dark p-4">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-mint-dark mb-2.5">
            {dict.report.domBlockTitle}
          </div>
          <pre className="font-mono text-[11.5px] leading-[1.7] text-ink-dark/90 overflow-x-auto mono-scroll">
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

      {/* Filterable Findings List */}
      <div className="rounded-lg border border-hairline bg-surface overflow-hidden print-surface">
        <div className="px-5 py-4 border-b border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-[-0.015em] text-ink-light">
              {dict.report.findingsTitle}{" "}
              <span className="font-mono text-xs text-muted-light font-normal">
                ({findings.length})
              </span>
            </h2>
            <p className="text-xs text-muted-light mt-0.5">
              {dict.report.findingsSubtitle}
            </p>
          </div>

          <div
            className="no-print flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filter findings by severity"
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
                  className={`min-h-[34px] px-2.5 rounded border font-mono text-[11px] transition-colors cursor-pointer ${
                    active
                      ? "bg-obsidian text-ink-dark border-obsidian"
                      : "bg-daylight text-muted-light border-hairline hover:border-hairline-strong hover:text-ink-light"
                  }`}
                >
                  {btn.label} ({btn.count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-hairline">
          {filteredFindings.length === 0 ? (
            <div className="p-6 text-sm text-muted-light font-mono">
              {dict.report.noFindingsForFilter}
            </div>
          ) : (
            filteredFindings.map((finding) => {
              const meta = severityStyles(finding.severity);
              const Icon = meta.Icon;
              return (
                <article
                  key={finding.id}
                  className="p-5 space-y-3 print-break-inside-avoid"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono text-[10px] uppercase tracking-[0.06em] ${meta.badge}`}
                      >
                        <Icon className="w-3 h-3" />
                        {meta.label}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-light">
                        {dict.report.categories[finding.category].title}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] px-2 py-0.5 rounded bg-daylight border border-hairline text-muted-light">
                      {dict.report.effortLabel}: {finding.effort}
                    </span>
                  </div>

                  <h3 className="text-[15px] font-semibold text-ink-light leading-snug">
                    {finding.title[locale]}
                  </h3>

                  {/* Monospace DOM evidence pill */}
                  <div className="rounded border border-hairline bg-daylight px-3 py-2 overflow-x-auto mono-scroll">
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-light mb-0.5">
                      {dict.report.domEvidenceLabel}
                    </div>
                    <code className="font-mono text-[11.5px] text-ink-light whitespace-nowrap">
                      {finding.domEvidence}
                    </code>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light mb-1">
                        {dict.report.impactLabel}
                      </div>
                      <p className="text-xs leading-relaxed text-muted-light">
                        {finding.impact[locale]}
                      </p>
                    </div>
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-mint-light mb-1">
                        {dict.report.fixLabel}
                      </div>
                      <p className="text-xs leading-relaxed text-ink-light">
                        {finding.fix[locale]}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
