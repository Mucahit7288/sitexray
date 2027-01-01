import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { getSampleReport } from "@/lib/demo/sample-reports";
import type { AuditReport } from "./types";

export type StorageDriver =
  | "upstash-redis"
  | "supabase"
  | "ephemeral-tmp"
  | "local-fs";

const LOCAL_DATA_DIR = path.join(process.cwd(), ".data", "reports");
const TMP_DATA_DIR = path.join(os.tmpdir(), "sitexray-reports");
const REDIS_TTL_SECONDS = 60 * 60 * 24 * 90; // 90 days
const memoryCache = new Map<string, AuditReport>();

function isValidReportId(id: string): boolean {
  return /^[a-z0-9][a-z0-9-]{1,64}$/i.test(id);
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();
  if (url && token) {
    return { url, token };
  }
  return null;
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (url && key) {
    return { url, key };
  }
  return null;
}

export function getStorageDriverName(): StorageDriver {
  if (getUpstashConfig()) return "upstash-redis";
  if (getSupabaseConfig()) return "supabase";
  if (process.env.VERCEL === "1") return "ephemeral-tmp";
  return "local-fs";
}

function getFsDataDir(): string {
  return process.env.VERCEL === "1" ? TMP_DATA_DIR : LOCAL_DATA_DIR;
}

function getReportFilePath(id: string): string {
  return path.join(getFsDataDir(), `${id}.json`);
}

export function clearMemoryCacheForTests(): void {
  memoryCache.clear();
}

async function saveToUpstash(
  cfg: { url: string; token: string },
  report: AuditReport
): Promise<boolean> {
  const key = `sitexray:report:${report.id}`;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      "SET",
      key,
      JSON.stringify(report),
      "EX",
      String(REDIS_TTL_SECONDS),
    ]),
  });
  return res.ok;
}

async function readFromUpstash(
  cfg: { url: string; token: string },
  id: string
): Promise<AuditReport | null> {
  const key = `sitexray:report:${id}`;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["GET", key]),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: string | null };
  if (typeof data?.result !== "string" || !data.result) return null;
  return JSON.parse(data.result) as AuditReport;
}

async function saveToSupabase(
  cfg: { url: string; key: string },
  report: AuditReport
): Promise<boolean> {
  const res = await fetch(
    `${cfg.url}/rest/v1/sitexray_reports?on_conflict=id`,
    {
      method: "POST",
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({
        id: report.id,
        domain: report.extracted.domain,
        overall_score: report.overallScore,
        payload: report,
        created_at: report.createdAt,
      }),
    }
  );
  return res.ok;
}

async function readFromSupabase(
  cfg: { url: string; key: string },
  id: string
): Promise<AuditReport | null> {
  const endpoint = `${cfg.url}/rest/v1/sitexray_reports?id=eq.${encodeURIComponent(id)}&select=payload&limit=1`;
  const res = await fetch(endpoint, {
    method: "GET",
    headers: {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`,
      Accept: "application/json",
    },
  });
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{ payload?: AuditReport }>;
  return rows[0]?.payload ?? null;
}

export async function saveReport(report: AuditReport): Promise<void> {
  if (!isValidReportId(report.id)) {
    throw new Error(`Invalid report ID format: ${report.id}`);
  }

  memoryCache.set(report.id, report);

  const upstash = getUpstashConfig();
  if (upstash) {
    try {
      const ok = await saveToUpstash(upstash, report);
      if (ok) return;
    } catch {
      // Fall through to filesystem fallback
    }
  }

  const supabase = getSupabaseConfig();
  if (supabase) {
    try {
      const ok = await saveToSupabase(supabase, report);
      if (ok) return;
    } catch {
      // Fall through to filesystem fallback
    }
  }

  try {
    const dir = getFsDataDir();
    await fs.mkdir(dir, { recursive: true });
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

  const upstash = getUpstashConfig();
  if (upstash) {
    try {
      const report = await readFromUpstash(upstash, id);
      if (report) {
        memoryCache.set(id, report);
        return report;
      }
    } catch {
      // Fall through to next storage layer
    }
  }

  const supabase = getSupabaseConfig();
  if (supabase) {
    try {
      const report = await readFromSupabase(supabase, id);
      if (report) {
        memoryCache.set(id, report);
        return report;
      }
    } catch {
      // Fall through to filesystem fallback
    }
  }

  try {
    const raw = await fs.readFile(getReportFilePath(id), "utf8");
    const parsed = JSON.parse(raw) as AuditReport;
    memoryCache.set(id, parsed);
    return parsed;
  } catch {
    return null;
  }
}
