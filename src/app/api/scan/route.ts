import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/audit/rate-limit";
import { runSiteAudit } from "@/lib/audit/runner";
import { UnsafeUrlError } from "@/lib/audit/url-safety";

export const runtime = "nodejs";
export const maxDuration = 30;

const scanBodySchema = z.object({
  url: z.string().trim().min(3, "Enter a valid website URL.").max(500),
});

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "local";
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const limit = checkRateLimit(clientIp);

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Rate limit reached. Please wait a moment and try again." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil(limit.resetMs / 1000)),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = scanBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid URL input." },
      { status: 400 }
    );
  }

  try {
    const report = await runSiteAudit(parsed.data.url, request.nextUrl.origin);
    return NextResponse.json({ id: report.id, report }, { status: 200 });
  } catch (err) {
    if (err instanceof UnsafeUrlError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message =
      err instanceof Error ? err.message : "Could not analyze the target website.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
