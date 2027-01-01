"use client";

import React from "react";
import { AlertTriangle, ArrowUpRight, Terminal } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { TransitionLink } from "@/components/motion/TransitionProvider";

export function DiagnosticStage() {
  const { dict } = useLanguage();

  return (
    <TransitionLink
      href="/report/sample-clinic"
      variant="slide-curtain"
      className="hover-lift group block rounded-xl border border-obsidian-line bg-obsidian-surface p-4 sm:p-5 shadow-[0_28px_70px_rgba(0,0,0,0.5)]"
    >
      {/* Top browser/telemetry strip */}
      <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b border-obsidian-line">
        <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-muted-dark min-w-0">
          <Terminal className="w-3.5 h-3.5 text-mint-dark shrink-0" />
          <span className="truncate">{dict.landing.stageDomain}</span>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-mint-dark/12 border border-mint-dark/30 font-mono text-[10px] tracking-[0.1em] text-mint-dark">
          {dict.landing.stageBadge}
        </span>
      </div>

      {/* Dimmed wireframe stage with coordinate-pinned alert pills */}
      <div className="relative rounded-lg border border-obsidian-line bg-[#060A0C] p-4 sm:p-5 min-h-[260px] flex flex-col justify-between overflow-hidden">
        {/* Background wireframe mock */}
        <div className="space-y-3 opacity-30 select-none pointer-events-none" aria-hidden="true">
          <div className="flex items-center justify-between">
            <div className="h-2.5 w-24 rounded bg-muted-dark/50" />
            <div className="flex gap-2">
              <div className="h-2 w-10 rounded bg-muted-dark/40" />
              <div className="h-2 w-10 rounded bg-muted-dark/40" />
              <div className="h-2 w-10 rounded bg-muted-dark/40" />
            </div>
          </div>
          <div className="pt-4 space-y-2">
            <div className="h-5 w-3/4 rounded bg-muted-dark/45" />
            <div className="h-5 w-1/2 rounded bg-muted-dark/35" />
            <div className="h-2.5 w-2/3 rounded bg-muted-dark/25 mt-3" />
          </div>
          <div className="pt-4 grid grid-cols-3 gap-2">
            <div className="h-14 rounded bg-muted-dark/20 border border-obsidian-line" />
            <div className="h-14 rounded bg-muted-dark/20 border border-obsidian-line" />
            <div className="h-14 rounded bg-muted-dark/20 border border-obsidian-line" />
          </div>
        </div>

        {/* Coordinate-pinned diagnostic alert pills */}
        <div className="absolute top-5 left-4 sm:left-6 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-obsidian border border-critical/60 text-[#ff9b9b] font-mono text-[10px] tracking-[0.08em] shadow-lg">
          <AlertTriangle className="w-3 h-3 text-critical" />
          <span>{dict.landing.stagePins.topLeft}</span>
        </div>

        <div className="absolute top-20 right-4 sm:right-6 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-obsidian border border-high/60 text-[#fcd34d] font-mono text-[10px] tracking-[0.08em] shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-high" />
          <span>{dict.landing.stagePins.right}</span>
        </div>

        <div className="absolute bottom-14 left-4 sm:left-6 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-obsidian border border-critical/60 text-[#ff9b9b] font-mono text-[10px] tracking-[0.08em] shadow-lg">
          <AlertTriangle className="w-3 h-3 text-critical" />
          <span>{dict.landing.stagePins.bottomLeft}</span>
        </div>

        {/* Bottom monospace readout */}
        <div className="relative z-10 mt-auto pt-6 flex items-end justify-between gap-4 font-mono text-[10px] text-muted-dark">
          <span>HTTP 200 · TTFB 842ms · 186.4 KB</span>
          <span className="text-mint-dark inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
            {dict.common.sampleReport}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* Floating Style 02 bottom score strip inside stage */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-px bg-obsidian-line rounded-md overflow-hidden border border-obsidian-line">
        <div className="bg-obsidian px-3 py-2.5">
          <div className="font-mono text-[10px] text-muted-dark uppercase">
            {dict.landing.stageScoreLabel}
          </div>
          <div className="font-mono text-xl font-semibold text-ink-dark tabular-nums">
            54<span className="text-xs text-muted-dark">/100</span>
          </div>
        </div>
        <div className="bg-obsidian px-3 py-2.5">
          <div className="font-mono text-[10px] text-muted-dark uppercase">TTFB</div>
          <div className="font-mono text-xl font-semibold text-[#fcd34d] tabular-nums">
            842<span className="text-xs text-muted-dark">ms</span>
          </div>
        </div>
        <div className="bg-obsidian px-3 py-2.5">
          <div className="font-mono text-[10px] text-muted-dark uppercase">H1</div>
          <div className="font-mono text-xl font-semibold text-critical tabular-nums">0</div>
        </div>
        <div className="bg-obsidian px-3 py-2.5">
          <div className="font-mono text-[10px] text-muted-dark uppercase">ALT</div>
          <div className="font-mono text-xl font-semibold text-[#ff9b9b] tabular-nums">
            5<span className="text-xs text-muted-dark">/14</span>
          </div>
        </div>
      </div>
    </TransitionLink>
  );
}
