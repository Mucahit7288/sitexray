"use client";

import React from "react";
import { Gauge, Search, Smartphone, Target } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { Reveal } from "@/components/motion/Reveal";

const icons = {
  performance: Gauge,
  mobile: Smartphone,
  conversion: Target,
  seo: Search,
};

export function RubricStrip() {
  const { dict } = useLanguage();

  return (
    <section id="rubric" className="bg-daylight border-b border-hairline">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <Reveal>
          <div className="max-w-2xl mb-10">
            <p className="font-mono text-[11px] tracking-[0.14em] text-mint-light uppercase mb-2.5">
              {dict.landing.rubricEyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.08] tracking-[-0.015em] text-ink-light">
              {dict.landing.rubricTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-muted-light">
              {dict.landing.rubricSubtitle}
            </p>
          </div>
        </Reveal>

        {/* 4-Column thin-hairline metric cards (Style 02 signature) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-hairline bg-surface">
          {dict.landing.rubricCards.map((card, idx) => {
            const Icon = icons[card.key];
            return (
              <Reveal key={card.key} delay={idx * 0.05} className="flex">
                <article className="w-full p-6 border-r border-b border-hairline border-t-2 border-t-ink-light/85 hover:border-t-mint-light transition-colors flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] tracking-[0.12em] text-muted-light">
                        {card.weight}
                      </span>
                      <Icon className="w-4 h-4 text-mint-light" strokeWidth={1.8} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink-light">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-light">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                  <p className="font-mono text-[11px] text-ink-light/75 pt-3 border-t border-hairline">
                    {card.checks}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
