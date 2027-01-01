import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { DualEngineFooter } from "@/components/landing/DualEngineFooter";
import { RubricStrip } from "@/components/landing/RubricStrip";
import { ScannerHero } from "@/components/landing/ScannerHero";
import { WorkflowAccordion } from "@/components/landing/WorkflowAccordion";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-daylight text-ink-light">
      <SiteHeader isLanding />
      <main className="flex-1">
        <ScannerHero />
        <RubricStrip />
        <WorkflowAccordion />
        <DualEngineFooter />
      </main>
    </div>
  );
}
