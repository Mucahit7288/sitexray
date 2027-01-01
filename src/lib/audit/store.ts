import fs from "node:fs/promises";
import path from "node:path";
import { getSampleReport } from "@/lib/demo/sample-reports";
import type { AuditReport } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data", "reports");
const memoryCache = new Map<string, AuditReport>();

function isValidReportId(id: string): boolean {
  return /^[a-z0-9][a-z0-9-]{1,64}$/i.test(id);
}

function getReportFilePath(id: string): string {
  return path.join(DATA_DIR, `${id}.json`);
}

export async function saveReport(report: AuditReport): Promise<void> {
  if (!isValidReportId(report.id)) {
    throw new Error(`Invalid report ID format: ${report.id}`);
  }

  memoryCache.set(report.id, report);

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const filePath = getReportFilePath(report.id);
    const tmpPath = `${filePath}.${process.pid}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(report, null, 2), "utf8");
    await fs.rename(tmpPath, filePath);
  } catch {
    // Keep in-memory copy even on read-only serverless filesystems
  }
}

export async function getReport(id: string): Promise<AuditReport | null> {
  if (!isValidReportId(id)) return null;

  const sample = getSampleReport(id);
  if (sample) return sample;

  const cached = memoryCache.get(id);
  if (cached) return cached;

  try {
    const raw = await fs.readFile(getReportFilePath(id), "utf8");
    const parsed = JSON.parse(raw) as AuditReport;
    memoryCache.set(id, parsed);
    return parsed;
  } catch {
    return null;
  }
}
