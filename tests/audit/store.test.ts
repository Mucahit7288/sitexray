import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearMemoryCacheForTests,
  getReport,
  getStorageDriverName,
  saveReport,
} from "@/lib/audit/store";
import { getSampleReport } from "@/lib/demo/sample-reports";

const ORIGINAL_ENV = { ...process.env };

function restoreEnv() {
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL_ENV)) {
      delete process.env[key];
    }
  }
  Object.assign(process.env, ORIGINAL_ENV);
}

describe("audit store pluggable adapters", () => {
  afterEach(() => {
    restoreEnv();
    clearMemoryCacheForTests();
    vi.restoreAllMocks();
  });

  it("detects storage driver accurately based on environment variables", () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.VERCEL;
    expect(getStorageDriverName()).toBe("local-fs");

    process.env.VERCEL = "1";
    expect(getStorageDriverName()).toBe("ephemeral-tmp");

    process.env.SUPABASE_URL = "https://demo.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-key";
    expect(getStorageDriverName()).toBe("supabase");

    process.env.UPSTASH_REDIS_REST_URL = "https://demo.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "redis-token";
    expect(getStorageDriverName()).toBe("upstash-redis");
  });

  it("returns sample report and rejects invalid IDs", async () => {
    const sample = await getReport("sample-clinic");
    expect(sample?.id).toBe("sample-clinic");
    expect(await getReport("../etc/passwd")).toBeNull();
  });

  it("round-trips save and read through Upstash Redis REST API", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://demo.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "redis-token";

    const sample = getSampleReport("sample-clinic")!;
    const report = { ...sample, id: "upstash-test-123", source: "live" as const };
    const kv = new Map<string, string>();

    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url, init) => {
        const cmd = JSON.parse(String(init?.body)) as string[];
        if (cmd[0] === "SET") {
          kv.set(cmd[1], cmd[2]);
          return new Response(JSON.stringify({ result: "OK" }), { status: 200 });
        }
        if (cmd[0] === "GET") {
          return new Response(
            JSON.stringify({ result: kv.get(cmd[1]) ?? null }),
            { status: 200 }
          );
        }
        return new Response("Bad request", { status: 400 });
      })
    );

    await saveReport(report);
    clearMemoryCacheForTests();
    const fetched = await getReport("upstash-test-123");

    expect(fetched?.id).toBe("upstash-test-123");
    expect(fetched?.extracted.domain).toBe(sample.extracted.domain);
  });

  it("round-trips save and read through Supabase PostgREST", async () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    process.env.SUPABASE_URL = "https://demo.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-key";

    const sample = getSampleReport("sample-hotel")!;
    const report = { ...sample, id: "supa-test-456", source: "live" as const };
    let storedPayload: unknown = null;

    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url, init) => {
        if (init?.method === "POST") {
          const body = JSON.parse(String(init.body)) as { payload: unknown };
          storedPayload = body.payload;
          return new Response("", { status: 201 });
        }
        return new Response(
          JSON.stringify(storedPayload ? [{ payload: storedPayload }] : []),
          { status: 200 }
        );
      })
    );

    await saveReport(report);
    clearMemoryCacheForTests();
    const fetched = await getReport("supa-test-456");

    expect(fetched?.id).toBe("supa-test-456");
    expect(fetched?.overallScore).toBe(sample.overallScore);
  });
});
