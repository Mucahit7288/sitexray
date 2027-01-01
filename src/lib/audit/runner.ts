import crypto from "node:crypto";
import { siteConfig } from "@/config/site";
import {
  buildDeterministicTeardown,
  generateTeardown,
} from "./ai-teardown";
import { extractSiteData } from "./html-extractor";
import { buildOutreachDrafts } from "./outreach";
import { buildFallbackMetrics, fetchPageSpeedMetrics } from "./pagespeed";
import { scoreAudit } from "./scorer";
import { saveReport } from "./store";
import type { AuditReport } from "./types";
import { normalizeAndValidateUrl, safeFetchHtml } from "./url-safety";

function createReportId(domain: string): string {
  const slug = domain
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 20);
  const hash = crypto.randomBytes(4).toString("hex");
  return `${slug || "site"}-${hash}`;
}

export async function runSiteAudit(
  rawUrl: string,
  originUrl?: string
): Promise<AuditReport> {
  const normalized = normalizeAndValidateUrl(rawUrl);
  const fetchRes = await safeFetchHtml(normalized.toString());

  const extracted = extractSiteData({
    url: normalized.toString(),
    finalUrl: fetchRes.finalUrl,
    statusCode: fetchRes.statusCode,
    responseTimeMs: fetchRes.responseTimeMs,
    htmlBytes: fetchRes.htmlBytes,
    headers: fetchRes.headers,
    html: fetchRes.html,
  });

  // Compute fast preliminary findings so PageSpeed & Gemini run in parallel
  const prelim = scoreAudit(extracted, buildFallbackMetrics(extracted));

  const [pageSpeed, initialTeardown] = await Promise.all([
    fetchPageSpeedMetrics(extracted),
    generateTeardown(extracted, prelim.overallScore, prelim.findings),
  ]);

  const { overallScore, categories, findings } = scoreAudit(extracted, pageSpeed);
  const teardown =
    initialTeardown.source === "deterministic"
      ? buildDeterministicTeardown(extracted, overallScore, findings)
      : initialTeardown;

  const id = createReportId(extracted.domain);
  const baseUrl = (originUrl || siteConfig.url).replace(/\/+$/, "");
  const reportUrl = `${baseUrl}/report/${id}`;

  const outreach = buildOutreachDrafts({
    brandName: extracted.brandName,
    domain: extracted.domain,
    overallScore,
    findings,
    reportUrl,
  });

  const report: AuditReport = {
    id,
    source: "live",
    createdAt: new Date().toISOString(),
    overallScore,
    categories,
    findings,
    extracted,
    pageSpeed,
    teardown,
    outreach,
  };

  await saveReport(report);
  return report;
}
