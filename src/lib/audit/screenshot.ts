import { siteConfig } from "@/config/site";

export async function captureDesktopScreenshot(
  targetUrl: string
): Promise<string | null> {
  const endpoint = new URL("https://api.microlink.io/");
  endpoint.searchParams.set("url", targetUrl);
  endpoint.searchParams.set("screenshot", "true");
  endpoint.searchParams.set("meta", "false");
  endpoint.searchParams.set("viewport.width", "1280");
  endpoint.searchParams.set("viewport.height", "800");

  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    siteConfig.audit.screenshotTimeoutMs
  );

  try {
    const res = await fetch(endpoint.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);
    if (!res.ok) return null;

    const json = (await res.json()) as {
      data?: { screenshot?: { url?: string } };
    };
    const shotUrl = json?.data?.screenshot?.url;
    if (typeof shotUrl === "string" && /^https:\/\//i.test(shotUrl)) {
      return shotUrl;
    }
    return null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}
