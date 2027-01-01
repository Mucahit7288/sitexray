import dns from "node:dns/promises";
import net from "node:net";
import { siteConfig } from "@/config/site";

export class UnsafeUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsafeUrlError";
  }
}

function ipv4ToInt(ip: string): number {
  const parts = ip.split(".").map((n) => Number.parseInt(n, 10));
  return (((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
}

function isInCidr4(ip: string, base: string, maskBits: number): boolean {
  const ipInt = ipv4ToInt(ip);
  const baseInt = ipv4ToInt(base);
  const mask = maskBits === 0 ? 0 : (~0 << (32 - maskBits)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

export function isPrivateOrReservedIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, "");
  const version = net.isIP(ip);

  if (version === 4) {
    return (
      isInCidr4(ip, "0.0.0.0", 8) ||
      isInCidr4(ip, "10.0.0.0", 8) ||
      isInCidr4(ip, "100.64.0.0", 10) ||
      isInCidr4(ip, "127.0.0.0", 8) ||
      isInCidr4(ip, "169.254.0.0", 16) ||
      isInCidr4(ip, "172.16.0.0", 12) ||
      isInCidr4(ip, "192.0.0.0", 24) ||
      isInCidr4(ip, "192.168.0.0", 16) ||
      isInCidr4(ip, "198.18.0.0", 15) ||
      isInCidr4(ip, "224.0.0.0", 4) ||
      isInCidr4(ip, "240.0.0.0", 4)
    );
  }

  if (version === 6) {
    if (ip === "::" || ip === "::1") return true;
    // IPv4-mapped IPv6 addresses (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
    if (ip.startsWith("::ffff:")) {
      const mapped = ip.slice(7);
      if (net.isIP(mapped) === 4) {
        return isPrivateOrReservedIp(mapped);
      }
      return true;
    }
    // Unique local (fc00::/7), link-local (fe80::/10), multicast (ff00::/8)
    const firstHextet = Number.parseInt(ip.split(":")[0] || "0", 16);
    if ((firstHextet & 0xfe00) === 0xfc00) return true;
    if ((firstHextet & 0xffc0) === 0xfe80) return true;
    if ((firstHextet & 0xff00) === 0xff00) return true;
    return false;
  }

  return true;
}

export function normalizeAndValidateUrl(rawUrl: string): URL {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new UnsafeUrlError("Please enter a website URL.");
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.includes("://")
      ? trimmed
      : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    throw new UnsafeUrlError("Invalid URL format. Example: https://example.com");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new UnsafeUrlError("Only http:// and https:// URLs are allowed.");
  }

  if (parsed.username || parsed.password) {
    throw new UnsafeUrlError("URLs containing credentials are not allowed.");
  }

  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    throw new UnsafeUrlError("Only standard web ports (80 and 443) are allowed.");
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    !hostname ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".home.arpa")
  ) {
    throw new UnsafeUrlError("Local and internal hostnames are blocked for security.");
  }

  if (net.isIP(hostname) !== 0 && isPrivateOrReservedIp(hostname)) {
    throw new UnsafeUrlError("Private, loopback, and reserved IP addresses are blocked.");
  }

  if (!hostname.includes(".") && net.isIP(hostname) === 0) {
    throw new UnsafeUrlError("Please enter a valid public domain name.");
  }

  parsed.hash = "";
  return parsed;
}

export async function assertPublicDnsResolution(hostname: string): Promise<string[]> {
  const cleanHost = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (net.isIP(cleanHost) !== 0) {
    if (isPrivateOrReservedIp(cleanHost)) {
      throw new UnsafeUrlError("Target IP address is private or reserved.");
    }
    return [cleanHost];
  }

  const addresses: string[] = [];
  try {
    const records = await dns.lookup(cleanHost, { all: true, verbatim: true });
    for (const r of records) {
      if (r.address) addresses.push(r.address);
    }
  } catch {
    // Fallback to c-ares resolve4/resolve6 when OS getaddrinfo fails on Windows/Node
  }

  if (addresses.length === 0) {
    const [v4, v6] = await Promise.allSettled([
      dns.resolve4(cleanHost),
      dns.resolve6(cleanHost),
    ]);
    if (v4.status === "fulfilled") addresses.push(...v4.value);
    if (v6.status === "fulfilled") addresses.push(...v6.value);
  }

  if (addresses.length === 0) {
    throw new UnsafeUrlError(`Could not resolve DNS for ${cleanHost}.`);
  }

  for (const address of addresses) {
    if (isPrivateOrReservedIp(address)) {
      throw new UnsafeUrlError(
        `Blocked unsafe DNS resolution (${address}) for ${cleanHost}.`
      );
    }
  }

  return addresses;
}

export interface SafeFetchResult {
  finalUrl: string;
  statusCode: number;
  responseTimeMs: number;
  headers: Record<string, string>;
  html: string;
  htmlBytes: number;
}

export async function safeFetchHtml(rawUrl: string): Promise<SafeFetchResult> {
  let currentUrl = normalizeAndValidateUrl(rawUrl);
  const startTime = Date.now();
  const maxRedirects = siteConfig.audit.maxRedirects;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    await assertPublicDnsResolution(currentUrl.hostname);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), siteConfig.audit.fetchTimeoutMs);

    let response: Response;
    try {
      response = await fetch(currentUrl.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
          "Accept-Language": "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7",
        },
      });
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === "AbortError") {
        throw new Error(`Request timed out after ${siteConfig.audit.fetchTimeoutMs}ms.`);
      }
      throw new Error(
        `Failed to fetch ${currentUrl.hostname}: ${err instanceof Error ? err.message : "network error"}`
      );
    }

    if (response.status >= 300 && response.status < 400) {
      clearTimeout(timer);
      const location = response.headers.get("location");
      if (!location) {
        throw new Error(`Redirect (${response.status}) missing Location header.`);
      }
      if (hop === maxRedirects) {
        throw new Error(`Too many redirects (max ${maxRedirects}).`);
      }
      const nextUrl = new URL(location, currentUrl);
      currentUrl = normalizeAndValidateUrl(nextUrl.toString());
      continue;
    }

    const contentType = response.headers.get("content-type") || "";
    if (
      contentType &&
      !contentType.includes("text/html") &&
      !contentType.includes("application/xhtml+xml") &&
      !contentType.includes("text/plain")
    ) {
      clearTimeout(timer);
      throw new Error(`Target returned non-HTML content-type: ${contentType}`);
    }

    const reader = response.body?.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    if (reader) {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!value) continue;
          totalBytes += value.byteLength;
          if (totalBytes > siteConfig.audit.maxHtmlBytes) {
            await reader.cancel();
            break;
          }
          chunks.push(value);
        }
      } finally {
        clearTimeout(timer);
      }
    } else {
      clearTimeout(timer);
    }

    const merged = new Uint8Array(totalBytes > siteConfig.audit.maxHtmlBytes
      ? chunks.reduce((acc, c) => acc + c.byteLength, 0)
      : totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const html = new TextDecoder("utf-8", { fatal: false }).decode(merged);
    const headers: Record<string, string> = {};
    for (const key of [
      "content-type",
      "server",
      "cache-control",
      "content-encoding",
      "strict-transport-security",
      "x-frame-options",
      "content-security-policy",
    ]) {
      const value = response.headers.get(key);
      if (value) headers[key] = value.slice(0, 120);
    }

    return {
      finalUrl: currentUrl.toString(),
      statusCode: response.status,
      responseTimeMs: Math.max(1, Date.now() - startTime),
      headers,
      html,
      htmlBytes: merged.byteLength,
    };
  }

  throw new Error("Unexpected redirect handling termination.");
}
