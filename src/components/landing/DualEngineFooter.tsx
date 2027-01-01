"use client";

import React from "react";
import { Check, Github, ScanLine } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { Reveal } from "@/components/motion/Reveal";
import { TactileButton } from "@/components/motion/TactileButton";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { siteConfig } from "@/config/site";

export function DualEngineFooter() {
  const { dict } = useLanguage();

  return (
    <>
      <section className="bg-daylight border-b border-hairline">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <p className="font-mono text-[11px] tracking-[0.14em] text-mint-light uppercase mb-2.5">
                {dict.landing.dualEyebrow}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl leading-[1.08] tracking-[-0.015em] text-ink-light">
                {dict.landing.dualTitle}
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {dict.landing.dualCards.map((card, idx) => (
              <Reveal key={card.tag} delay={idx * 0.06}>
                <div className="h-full rounded-lg border border-hairline bg-surface p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div>
                    <span className="inline-flex font-mono text-[10px] tracking-[0.14em] text-mint-light bg-mint-light/8 border border-mint-light/20 px-2.5 py-1 rounded">
                      {card.tag}
                    </span>
                    <h3 className="mt-4 font-serif text-3xl tracking-[-0.01em] text-ink-light">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-light">
                      {card.desc}
                    </p>
                    <ul className="mt-5 space-y-2.5">
                      {card.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-ink-light"
                        >
                          <Check className="w-4 h-4 text-mint-light shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-hairline">
                    {idx === 0 ? (
                      <TactileButton
                        href="/report/sample-clinic"
                        transitionVariant="slide-curtain"
                        variant="obsidian"
                      >
                        {dict.common.sampleReport}
                      </TactileButton>
                    ) : (
                      <TactileButton
                        href={siteConfig.githubUrl}
                        external
                        variant="ghostLight"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Github className="w-4 h-4" />
                          GitHub
                        </span>
                      </TactileButton>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-obsidian text-muted-dark">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <TransitionLink
              href="/"
              variant="aperture-home"
              className="inline-flex items-center gap-2 text-ink-dark font-semibold text-sm"
            >
              <ScanLine className="w-4 h-4 text-mint-dark" />
              <span>SiteXray</span>
            </TransitionLink>
            <p className="text-xs leading-relaxed max-w-md text-muted-dark">
              {dict.landing.footerNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
            <span className="text-muted-dark/80">{dict.landing.footerOpenCore}</span>
            <TransitionLink
              href="/report/sample-clinic"
              variant="slide-curtain"
              className="text-mint-dark hover:underline min-h-[36px] inline-flex items-center"
            >
              sample-clinic
            </TransitionLink>
            <TransitionLink
              href="/report/sample-hotel"
              variant="slide-curtain"
              className="text-mint-dark hover:underline min-h-[36px] inline-flex items-center"
            >
              sample-hotel
            </TransitionLink>
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-dark hover:text-mint-dark min-h-[36px] inline-flex items-center"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
