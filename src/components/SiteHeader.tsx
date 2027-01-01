"use client";

import React, { useState } from "react";
import { Menu, ScanLine, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { TactileButton } from "@/components/motion/TactileButton";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { smoothScrollToId } from "@/lib/smooth-scroll";

interface SiteHeaderProps {
  isLanding?: boolean;
  clientMode?: boolean;
  onClientCtaClick?: () => void;
}

export function SiteHeader({
  isLanding = false,
  clientMode = false,
  onClientCtaClick,
}: SiteHeaderProps) {
  const { locale, setLocale, dict } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!isLanding) return;
    e.preventDefault();
    setMenuOpen(false);
    smoothScrollToId(id, 76);
  };

  const handleLangClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    next: "en" | "tr"
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setLocale(next, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <header className="no-print sticky top-0 z-40 w-full bg-obsidian border-b border-obsidian-line text-ink-dark">
      {/* Thin monospace telemetry strip */}
      <div className="border-b border-obsidian-line/80 bg-[#060A0C]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.12em] text-muted-dark uppercase">
          <span className="inline-flex items-center gap-2 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-mint-dark shrink-0" />
            <span className="truncate">{dict.header.statusLabel}</span>
          </span>
          <span className="hidden md:inline shrink-0 text-muted-dark/80">
            {dict.header.statusRight}
          </span>
        </div>
      </div>

      {/* Main sticky nav */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {clientMode ? (
          <a
            href="#verdict"
            onClick={(e) => {
              e.preventDefault();
              smoothScrollToId("verdict", 0);
            }}
            className="inline-flex items-center gap-2.5 min-h-[44px] text-ink-dark group shrink-0"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded border border-obsidian-line bg-obsidian-surface text-mint-dark">
              <ScanLine className="w-4 h-4" strokeWidth={2} />
            </span>
            <span className="font-semibold tracking-[-0.02em] text-base">
              Site<span className="text-mint-dark">Xray</span>
            </span>
          </a>
        ) : (
          <TransitionLink
            href="/"
            variant="aperture-home"
            className="inline-flex items-center gap-2.5 min-h-[44px] text-ink-dark group shrink-0"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded border border-obsidian-line bg-obsidian-surface text-mint-dark group-hover:border-mint-dark/60 transition-colors">
              <ScanLine className="w-4 h-4" strokeWidth={2} />
            </span>
            <span className="font-semibold tracking-[-0.02em] text-base">
              Site<span className="text-mint-dark">Xray</span>
            </span>
          </TransitionLink>
        )}

        {/* Desktop Nav */}
        {!clientMode && (
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-dark">
            {isLanding ? (
              <>
                <a
                  href="#rubric"
                  onClick={(e) => handleAnchor(e, "rubric")}
                  className="hover:text-ink-dark transition-colors min-h-[44px] inline-flex items-center"
                >
                  {dict.common.methodology}
                </a>
                <a
                  href="#workflow"
                  onClick={(e) => handleAnchor(e, "workflow")}
                  className="hover:text-ink-dark transition-colors min-h-[44px] inline-flex items-center"
                >
                  {dict.common.howItWorks}
                </a>
              </>
            ) : (
              <TransitionLink
                href="/"
                variant="xray-shutter"
                className="hover:text-ink-dark transition-colors min-h-[44px] inline-flex items-center"
              >
                {dict.common.backToScanner}
              </TransitionLink>
            )}
            <TransitionLink
              href="/report/sample-clinic"
              variant="slide-curtain"
              className="hover:text-ink-dark transition-colors min-h-[44px] inline-flex items-center"
            >
              {dict.common.sampleReport}
            </TransitionLink>
          </nav>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* EN / TR segmented switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-md border border-obsidian-line bg-obsidian-surface p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              onClick={(e) => handleLangClick(e, "en")}
              className={`min-h-[34px] min-w-[38px] px-2 rounded transition-colors cursor-pointer ${
                locale === "en"
                  ? "bg-mint-dark text-obsidian font-semibold"
                  : "text-muted-dark hover:text-ink-dark"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={(e) => handleLangClick(e, "tr")}
              className={`min-h-[34px] min-w-[38px] px-2 rounded transition-colors cursor-pointer ${
                locale === "tr"
                  ? "bg-mint-dark text-obsidian font-semibold"
                  : "text-muted-dark hover:text-ink-dark"
              }`}
            >
              TR
            </button>
          </div>

          <div className="hidden sm:block">
            {clientMode ? (
              <TactileButton
                type="button"
                variant="mint"
                onClick={onClientCtaClick}
                className="px-3.5 py-1.5 text-xs"
              >
                {dict.report.actions.requestRedesign}
              </TactileButton>
            ) : (
              <TactileButton
                href={isLanding ? "/report/sample-clinic" : "/"}
                transitionVariant={isLanding ? "slide-curtain" : "xray-shutter"}
                variant="mint"
                className="px-3.5 py-1.5 text-xs"
              >
                {isLanding ? dict.header.primaryCta : dict.common.backToScanner}
              </TactileButton>
            )}
          </div>

          {!clientMode && (
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? dict.header.menuClose : dict.header.menuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-obsidian-line bg-obsidian-surface text-ink-dark cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {!clientMode && menuOpen && (
        <div className="md:hidden border-t border-obsidian-line bg-obsidian-surface px-4 py-3 space-y-1">
          {isLanding ? (
            <>
              <a
                href="#rubric"
                onClick={(e) => handleAnchor(e, "rubric")}
                className="flex items-center min-h-[44px] px-2 text-sm text-ink-dark border-b border-obsidian-line/60"
              >
                {dict.common.methodology}
              </a>
              <a
                href="#workflow"
                onClick={(e) => handleAnchor(e, "workflow")}
                className="flex items-center min-h-[44px] px-2 text-sm text-ink-dark border-b border-obsidian-line/60"
              >
                {dict.common.howItWorks}
              </a>
            </>
          ) : (
            <TransitionLink
              href="/"
              variant="xray-shutter"
              onClick={() => setMenuOpen(false)}
              className="flex items-center min-h-[44px] px-2 text-sm text-ink-dark border-b border-obsidian-line/60"
            >
              {dict.common.backToScanner}
            </TransitionLink>
          )}
          <TransitionLink
            href="/report/sample-clinic"
            variant="slide-curtain"
            onClick={() => setMenuOpen(false)}
            className="flex items-center min-h-[44px] px-2 text-sm text-mint-dark font-medium"
          >
            {dict.common.sampleReport}
          </TransitionLink>
        </div>
      )}
    </header>
  );
}
