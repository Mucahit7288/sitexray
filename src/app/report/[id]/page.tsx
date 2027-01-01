import React from "react";
import { ReportNotFound } from "@/components/report/ReportNotFound";
import { ReportWorkspace } from "@/components/report/ReportWorkspace";
import { getReport } from "@/lib/audit/store";

export const dynamic = "force-dynamic";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) {
    return <ReportNotFound />;
  }

  return <ReportWorkspace report={report} />;
}
