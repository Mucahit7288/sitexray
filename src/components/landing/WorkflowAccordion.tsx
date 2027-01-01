"use client";

import React, { useState } from "react";
import { ChevronDown, Terminal } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { Reveal } from "@/components/motion/Reveal";

export function WorkflowAccordion() {
  const { dict } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = dict.landing.workflowSteps[activeIndex] ?? dict.landing.workflowSteps[0];

  return (
    <section id="workflow" className="bg-surface border-b border-hairline">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <Reveal>
          <div className="max-w-2xl mb-10">
            <p className="font-mono text-[11px] tracking-[0.14em] text-mint-light uppercase mb-2.5">
              {dict.landing.workflowEyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] leading-[1.06] tracking-[-0.015em] text-ink-light">
              {dict.landing.workflowTitleStart}{" "}
              <em className="italic text-mint-light font-normal">
                {dict.landing.workflowTitleItalic}
              </em>
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-muted-light">
              {dict.landing.workflowSubtitle}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Accordion */}
          <div className="lg:col-span-6 border-t border-hairline">
            {dict.landing.workflowSteps.map((step, idx) => {
              const isOpen = idx === activeIndex;
              return (
                <div key={step.index} className="border-b border-hairline">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-start justify-between gap-4 text-left cursor-pointer group min-h-[56px]"
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isOpen ? "text-mint-light font-semibold" : "text-muted-light"
                        }`}
                      >
                        {step.index}
                      </span>
                      <span
                        className={`text-base sm:text-lg font-semibold tracking-[-0.015em] transition-colors ${
                          isOpen
                            ? "text-ink-light"
                            : "text-ink-light/70 group-hover:text-ink-light"
                        }`}
                      >
                        {step.title}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 mt-1 text-muted-light transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-mint-light" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pl-8 pr-4 text-sm leading-relaxed text-muted-light">
                      {step.summary}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Sticky Monospace Evidence Panel */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="rounded-lg border border-obsidian-line bg-obsidian text-ink-dark overflow-hidden shadow-[0_18px_45px_rgba(9,14,17,0.16)]">
              <div className="px-4 py-3 border-b border-obsidian-line bg-[#060A0C] flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] text-muted-dark min-w-0">
                  <Terminal className="w-3.5 h-3.5 text-mint-dark shrink-0" />
                  <span className="truncate">{activeStep.terminalTitle}</span>
                </div>
                <span className="font-mono text-[10px] tracking-[0.1em] text-mint-dark shrink-0">
                  STEP {activeStep.index}/04
                </span>
              </div>
              <pre className="p-5 font-mono text-[12px] leading-[1.75] text-ink-dark/90 overflow-x-auto mono-scroll">
                <code>{activeStep.terminalLines.join("\n")}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
