import { siteConfig } from "@/config/site";

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMs: number;
}

export function checkRateLimit(clientKey: string): RateLimitResult {
  const now = Date.now();
  const windowMs = siteConfig.rateLimit.windowMs;
  const maxRequests = siteConfig.rateLimit.maxRequests;

  const bucket = buckets.get(clientKey) || { timestamps: [] };
  const active = bucket.timestamps.filter((t) => now - t < windowMs);

  if (active.length >= maxRequests) {
    buckets.set(clientKey, { timestamps: active });
    const oldest = active[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      resetMs: Math.max(1000, windowMs - (now - oldest)),
    };
  }

  active.push(now);
  buckets.set(clientKey, { timestamps: active });

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    resetMs: windowMs,
  };
}
