import { describe, expect, it } from "vitest";
import {
  UnsafeUrlError,
  isPrivateOrReservedIp,
  normalizeAndValidateUrl,
} from "@/lib/audit/url-safety";

describe("url-safety SSRF guard", () => {
  it("normalizes bare domains to https", () => {
    const parsed = normalizeAndValidateUrl("example.com");
    expect(parsed.toString()).toBe("https://example.com/");
  });

  it("strips hash fragments", () => {
    const parsed = normalizeAndValidateUrl("https://example.com/pricing#top");
    expect(parsed.toString()).toBe("https://example.com/pricing");
  });

  it("blocks non-http protocols", () => {
    expect(() => normalizeAndValidateUrl("ftp://example.com")).toThrow(UnsafeUrlError);
    expect(() => normalizeAndValidateUrl("file:///etc/passwd")).toThrow(UnsafeUrlError);
    expect(() => normalizeAndValidateUrl("javascript:alert(1)")).toThrow(UnsafeUrlError);
  });

  it("blocks URLs with embedded credentials", () => {
    expect(() => normalizeAndValidateUrl("https://user:pass@example.com")).toThrow(
      UnsafeUrlError
    );
  });

  it("blocks non-standard ports", () => {
    expect(() => normalizeAndValidateUrl("http://example.com:8080")).toThrow(UnsafeUrlError);
    expect(() => normalizeAndValidateUrl("https://example.com:22")).toThrow(UnsafeUrlError);
  });

  it("blocks localhost and internal hostnames", () => {
    for (const host of [
      "http://localhost",
      "http://localhost:3000",
      "http://app.local",
      "http://metadata.internal",
      "http://router.home.arpa",
    ]) {
      expect(() => normalizeAndValidateUrl(host)).toThrow(UnsafeUrlError);
    }
  });

  it("blocks private, loopback, metadata, and IPv6 reserved ranges", () => {
    const blockedIps = [
      "127.0.0.1",
      "10.0.0.5",
      "172.16.0.1",
      "192.168.1.20",
      "169.254.169.254",
      "100.64.0.1",
      "::1",
      "::ffff:127.0.0.1",
      "fc00::1",
      "fe80::1",
    ];
    for (const ip of blockedIps) {
      expect(isPrivateOrReservedIp(ip)).toBe(true);
    }
    expect(isPrivateOrReservedIp("93.184.216.34")).toBe(false);
    expect(isPrivateOrReservedIp("1.1.1.1")).toBe(false);
  });
});
