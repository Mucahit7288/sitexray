import type { Metadata } from "next";
import React from "react";
import { ReportNotFound } from "@/components/report/ReportNotFound";
import { ReportWorkspace } from "@/components/report/ReportWorkspace";
import { getReport } from "@/lib/audit/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) {
    return {
      title: "Report not found — SiteXray",
    };
  }

  const title = `${report.extracted.brandName} — ${report.overallScore}/100 | SiteXray`;
  const description = report.teardown.executiveSummary.en;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function ReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { id } = await params;
  const { view } = await searchParams;
  const report = await getReport(id);

  if (!report) {
    return <ReportNotFound />;
  }

  return (
    <ReportWorkspace report={report} lockedClientView={view === "client"} />
  );
}
