"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { TactileButton } from "@/components/motion/TactileButton";

export function ReportNotFound() {
  const { dict } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-daylight text-ink-light">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-lg border border-hairline bg-surface p-8 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-critical/10 text-critical flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-3xl text-ink-light">
            {dict.report.notFound.title}
          </h1>
          <p className="text-sm text-muted-light leading-relaxed">
            {dict.report.notFound.desc}
          </p>
          <div className="pt-2">
            <TactileButton
              href="/"
              transitionVariant="xray-shutter"
              variant="obsidian"
            >
              {dict.report.notFound.cta}
            </TactileButton>
          </div>
        </div>
      </main>
    </div>
  );
}
