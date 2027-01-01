import crypto from "node:crypto";
import { siteConfig } from "@/config/site";
import { generateTeardown } from "./ai-teardown";
import { extractSiteData } from "./html-extractor";
import { buildOutreachDrafts } from "./outreach";
import { fetchPageSpeedMetrics } from "./pagespeed";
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

  const pageSpeed = await fetchPageSpeedMetrics(extracted);
  const { overallScore, categories, findings } = scoreAudit(extracted, pageSpeed);
  const teardown = await generateTeardown(extracted, overallScore, findings);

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
