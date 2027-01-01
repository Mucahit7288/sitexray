import { NextResponse } from "next/server";
import { getPublicSiteUrl } from "@/config/site";
import { getStorageDriverName } from "@/lib/audit/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: "sitexray",
      storage: getStorageDriverName(),
      capabilities: {
        gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
        pagespeed: Boolean(process.env.PAGESPEED_API_KEY?.trim()),
      },
      siteUrl: getPublicSiteUrl(),
    },
    { status: 200 }
  );
}
