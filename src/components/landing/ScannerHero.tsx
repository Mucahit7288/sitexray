"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Globe, Loader2, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { DiagnosticStage } from "@/components/landing/DiagnosticStage";
import { TactileButton } from "@/components/motion/TactileButton";
import {
  TransitionLink,
  usePageTransition,
} from "@/components/motion/TransitionProvider";
import { siteConfig } from "@/config/site";

export function ScannerHero() {
  const { locale, dict } = useLanguage();
  const { navigateWithTransition } = usePageTransition();
  const [urlInput, setUrlInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isScanning) return;
    const interval = window.setInterval(() => {
      setStepIndex((prev) =>
        prev < dict.landing.scanSteps.length - 1 ? prev + 1 : prev
      );
    }, 1100);
    return () => window.clearInterval(interval);
  }, [isScanning, dict.landing.scanSteps.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMsg(dict.landing.urlPlaceholder);
      return;
    }

    setIsScanning(true);
    setStepIndex(0);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });

      const rawText = await response.text();
      let payload: { id?: string; error?: string } | null = null;
      try {
        payload = rawText ? (JSON.parse(rawText) as { id?: string; error?: string }) : null;
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.id) {
        const fallbackMsg =
          response.status === 504
            ? "Target site took too long to respond (HTTP 504). Please try again."
            : `HTTP ${response.status} — server returned an unexpected response.`;
        setErrorMsg(payload?.error || fallbackMsg);
        setIsScanning(false);
        return;
      }

      setStepIndex(dict.landing.scanSteps.length - 1);
      navigateWithTransition(`/report/${payload.id}`, "slide-curtain");
    } catch {
      setErrorMsg("Network error while contacting /api/scan.");
      setIsScanning(false);
    }
  };

  return (
    <section className="relative bg-obsidian obsidian-grid text-ink-dark border-b border-obsidian-line overflow-x-clip">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Editorial headline & instant URL scanner */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-obsidian-line bg-obsidian-surface font-mono text-[11px] tracking-[0.12em] text-mint-dark">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{dict.landing.eyebrow}</span>
            </div>

            <h1 className="font-serif text-[46px] sm:text-[62px] lg:text-[68px] leading-[0.98] tracking-[-0.02em] text-ink-dark">
              {dict.landing.headlineStart}{" "}
              <em className="italic text-mint-dark font-normal">
                {dict.landing.headlineItalic}
              </em>{" "}
              {dict.landing.headlineEnd}
            </h1>

            <p className="text-[15px] sm:text-base leading-relaxed text-muted-dark max-w-xl">
              {dict.landing.subtitle}
            </p>

            {/* Instant URL Scanner Form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-lg border border-obsidian-line bg-obsidian-surface p-2 sm:p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1 flex items-center">
                  <Globe className="w-4 h-4 text-muted-dark absolute left-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => {
                      setUrlInput(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={dict.landing.urlPlaceholder}
                    aria-label="Target website URL"
                    disabled={isScanning}
                    className="w-full min-h-[48px] pl-10 pr-3 rounded-md bg-obsidian border border-obsidian-line text-sm font-mono text-ink-dark placeholder:text-muted-dark/60 focus:outline-none focus:border-mint-dark transition-colors disabled:opacity-60"
                  />
                </div>
                <TactileButton
                  type="submit"
                  variant="mint"
                  disabled={isScanning}
                  showArrow={!isScanning}
                  className="sm:w-auto w-full min-h-[48px] px-5 shrink-0"
                >
                  {isScanning ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {dict.landing.scanningCta}
                    </span>
                  ) : (
                    dict.landing.scanCta
                  )}
                </TactileButton>
              </div>

              {/* Live step-by-step monospace console during scan */}
              {isScanning && (
                <div className="mt-2.5 rounded border border-obsidian-line bg-[#060A0C] p-3 font-mono text-[11px] space-y-1.5">
                  {dict.landing.scanSteps.map((step, i) => {
                    const done = i < stepIndex;
                    const active = i === stepIndex;
                    return (
                      <div
                        key={step}
                        className={`flex items-center gap-2 ${
                          done
                            ? "text-mint-dark"
                            : active
                              ? "text-ink-dark"
                              : "text-muted-dark/45"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : active ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-mint-dark" />
                        ) : (
                          <span className="w-3.5 h-3.5 inline-flex items-center justify-center text-[10px]">
                            ·
                          </span>
                        )}
                        <span>{step}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Error banner */}
              {errorMsg && (
                <div className="mt-2.5 flex items-start gap-2 rounded border border-critical/40 bg-critical/10 px-3 py-2 text-xs font-mono text-[#ff9b9b]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-critical" />
                  <span>
                    {dict.landing.scanErrorPrefix} {errorMsg}
                  </span>
                </div>
              )}
            </form>

            {/* Zero-signup Sample Scan launches */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-dark">
                {dict.landing.trySampleLabel}
              </span>
              {siteConfig.sampleReports.map((sample) => (
                <TransitionLink
                  key={sample.id}
                  href={`/report/${sample.id}`}
                  variant="slide-curtain"
                  className="inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-md border border-obsidian-line bg-obsidian-surface hover:border-mint-dark/60 text-xs font-mono text-ink-dark transition-colors"
                >
                  <span>{sample.label[locale]}</span>
                  <span className="text-muted-dark">· {sample.score}/100</span>
                  <ArrowRight className="w-3 h-3 text-mint-dark" />
                </TransitionLink>
              ))}
            </div>

            <p className="font-mono text-[11px] text-muted-dark/80 pt-1">
              {dict.landing.trustNote}
            </p>
          </div>

          {/* Right: Elevated Diagnostic Stage */}
          <div className="lg:col-span-6">
            <DiagnosticStage />
          </div>
        </div>
      </div>
    </section>
  );
}
