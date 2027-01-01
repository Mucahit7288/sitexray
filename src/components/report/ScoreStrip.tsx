"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import type { CategoryScore } from "@/lib/audit/types";

interface ScoreStripProps {
  categories: CategoryScore[];
}

export function ScoreStrip({ categories }: ScoreStripProps) {
  const { locale, dict } = useLanguage();

  const statusMeta = (status: CategoryScore["status"]) => {
    if (status === "strong") {
      return {
        label: dict.report.scoreStatus.strong,
        topBorder: "border-t-mint-light",
        badge: "bg-mint-light/10 text-mint-light border-mint-light/25",
        bar: "bg-mint-light",
      };
    }
    if (status === "needs-work") {
      return {
        label: dict.report.scoreStatus.needsWork,
        topBorder: "border-t-high",
        badge: "bg-high/10 text-[#9a5504] border-high/30",
        bar: "bg-high",
      };
    }
    return {
      label: dict.report.scoreStatus.critical,
      topBorder: "border-t-critical",
      badge: "bg-critical/10 text-critical border-critical/30",
      bar: "bg-critical",
    };
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-hairline bg-surface rounded-lg overflow-hidden shadow-[0_1px_2px_rgba(9,14,17,0.03)] print-break-inside-avoid print-surface">
      {categories.map((cat) => {
        const meta = statusMeta(cat.status);
        const copy = dict.report.categories[cat.key];
        return (
          <div
            key={cat.key}
            className={`p-5 border-r border-b border-hairline border-t-2 ${meta.topBorder} flex flex-col justify-between gap-4`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold tracking-[-0.01em] text-ink-light">
                  {copy.title}
                </h3>
                <p className="text-[11px] font-mono text-muted-light mt-0.5">
                  {copy.subtitle} · {cat.weight}%
                </p>
              </div>
              <span
                className={`shrink-0 px-2 py-0.5 rounded border font-mono text-[10px] uppercase tracking-[0.06em] ${meta.badge}`}
              >
                {meta.label}
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-1 font-mono tabular-nums">
                <span className="text-3xl font-semibold text-ink-light tracking-[-0.03em]">
                  {cat.score}
                </span>
                <span className="text-xs text-muted-light">/100</span>
              </div>
              <div className="mt-2.5 h-1.5 w-full rounded-full bg-daylight overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${meta.bar}`}
                  style={{ width: `${cat.score}%` }}
                />
              </div>
              <p className="mt-2.5 font-mono text-[11px] text-muted-light truncate">
                {cat.metricSummary[locale]}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
