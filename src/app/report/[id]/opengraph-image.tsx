import { ImageResponse } from "next/og";
import { getReport } from "@/lib/audit/store";

export const runtime = "nodejs";
export const alt = "SiteXray Diagnostic Report & Live Hero Preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const categoryLabels: Record<string, string> = {
  performance: "SPEED",
  mobile: "MOBILE",
  conversion: "CONVERSION",
  seo: "GOOGLE & TRUST",
};

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#090E11",
            color: "#F2F6F4",
            padding: "64px",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 24,
              letterSpacing: 4,
              color: "#2FE59B",
              fontWeight: 700,
            }}
          >
            SITEXRAY
          </div>
          <div style={{ display: "flex", fontSize: 58, fontWeight: 700 }}>
            Website X-Ray &amp; Redesign Preview
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#8EA1A8" }}>
            Evidence-backed conversion, speed &amp; SEO teardown
          </div>
        </div>
      ),
      { ...size }
    );
  }

  const scoreColor =
    report.overallScore >= 78
      ? "#2FE59B"
      : report.overallScore >= 55
        ? "#FCD34D"
        : "#F87171";

  const summary =
    report.teardown.executiveSummary.tr.length > 130
      ? `${report.teardown.executiveSummary.tr.slice(0, 127).trim()}…`
      : report.teardown.executiveSummary.tr;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#090E11",
          backgroundImage:
            "linear-gradient(to right, rgba(30,42,49,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,42,49,0.5) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          color: "#F2F6F4",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "8px 18px",
              borderRadius: 6,
              backgroundColor: "rgba(47,229,155,0.12)",
              border: "1px solid rgba(47,229,155,0.4)",
              color: "#2FE59B",
              fontSize: 16,
              letterSpacing: 3,
              fontWeight: 700,
            }}
          >
            SITEXRAY // RAPOR
          </div>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: 6,
              backgroundColor: "#0F161B",
              border: "1px solid #1E2A31",
              color: "#8EA1A8",
              fontSize: 18,
            }}
          >
            {report.extracted.domain}
          </div>
        </div>

        {/* Middle Hero Row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 48,
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              gap: 20,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 54,
                fontWeight: 700,
                lineHeight: 1.06,
                color: "#F2F6F4",
              }}
            >
              {report.extracted.brandName}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 23,
                lineHeight: 1.4,
                color: "#A5B6BC",
              }}
            >
              {summary}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minWidth: 230,
              padding: "28px 34px",
              borderRadius: 14,
              backgroundColor: "#0F161B",
              border: `2px solid ${scoreColor}`,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 14,
                letterSpacing: 3,
                color: "#8EA1A8",
                marginBottom: 8,
              }}
            >
              SKOR
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 6,
                color: scoreColor,
              }}
            >
              <span style={{ fontSize: 76, fontWeight: 700, lineHeight: 1 }}>
                {report.overallScore}
              </span>
              <span style={{ fontSize: 24, color: "#8EA1A8" }}>/100</span>
            </div>
          </div>
        </div>

        {/* Bottom 4 Category Pills */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", gap: 14 }}>
            {report.categories.map((cat) => (
              <div
                key={cat.key}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: "12px 20px",
                  borderRadius: 8,
                  backgroundColor: "#0F161B",
                  border: "1px solid #1E2A31",
                  minWidth: 148,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: 12,
                    letterSpacing: 2,
                    color: "#8EA1A8",
                  }}
                >
                  {categoryLabels[cat.key] || cat.key.toUpperCase()}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 28,
                    fontWeight: 700,
                    color: "#F2F6F4",
                    marginTop: 4,
                  }}
                >
                  {cat.score}/100
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 16,
              color: "#2FE59B",
              fontWeight: 600,
            }}
          >
            Önce &amp; Sonra Önizleme Hazır →
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
