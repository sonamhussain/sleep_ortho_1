/**
 * In-memory rate limiter for development
 * For production, use Redis or similar distributed cache
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

const RATE_LIMIT_CONFIG = {
  // Authentication endpoints - stricter limits
  AUTH_STRICT: { requests: 5, windowMs: 15 * 60 * 1000 }, // 5 requests per 15 min
  
  // API endpoints - moderate limits
  API_MODERATE: { requests: 100, windowMs: 15 * 60 * 1000 }, // 100 requests per 15 min
  
  // Public endpoints - relaxed limits
  API_RELAXED: { requests: 300, windowMs: 15 * 60 * 1000 }, // 300 requests per 15 min
  
  // Review/Contact submissions - per IP per day
  SUBMISSION: { requests: 5, windowMs: 24 * 60 * 60 * 1000 }, // 5 per day
};

export type RateLimitType = keyof typeof RATE_LIMIT_CONFIG;

/**
 * Check if request is rate limited
 */
export function checkRateLimit(
  identifier: string,
  type: RateLimitType = "API_MODERATE"
): { allowed: boolean; remaining: number; resetTime: number } {
  const config = RATE_LIMIT_CONFIG[type];
  const now = Date.now();
  
  let entry = rateLimitStore.get(identifier);
  
  // Clean up expired entries
  if (entry && entry.resetTime < now) {
    rateLimitStore.delete(identifier);
    entry = undefined;
  }
  
  if (!entry) {
    // New entry
    entry = {
      count: 1,
      resetTime: now + config.windowMs,
    };
    rateLimitStore.set(identifier, entry);
    return {
      allowed: true,
      remaining: config.requests - 1,
      resetTime: entry.resetTime,
    };
  }
  
  if (entry.count >= config.requests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: entry.resetTime,
    };
  }
  
  entry.count++;
  return {
    allowed: true,
    remaining: config.requests - entry.count,
    resetTime: entry.resetTime,
  };
}

/**
 * Extract client IP from request headers
 */
export function getClientIp(headers: Record<string, string | string[] | undefined>): string {
  const forwarded = headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return (headers["x-real-ip"] as string) || "unknown";
}

/** Same as getClientIp, but reads from a standard Fetch API Request/Headers. */
export function getClientIpFromRequest(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

/**
 * Rate-limit guard for use inline at the top of a server route handler.
 * Returns a 429 Response if the caller is over the limit, or null to proceed.
 */
export function rateLimitGuard(
  request: Request,
  type: RateLimitType,
  keyPrefix: string
): Response | null {
  const ip = getClientIpFromRequest(request);
  const result = checkRateLimit(`${keyPrefix}:${ip}`, type);
  if (result.allowed) return null;
  return Response.json(
    {
      error: "Too many requests. Please try again later.",
      retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000),
    },
    { status: 429 }
  );
}

/**
 * Reset rate limit for identifier
 */
export function resetRateLimit(identifier: string): void {
  rateLimitStore.delete(identifier);
}

/**
 * Clean up old entries (call periodically)
 */
export function cleanupRateLimitStore(): void {
  const now = Date.now();
  const entriesToDelete: string[] = [];
  
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetTime < now) {
      entriesToDelete.push(key);
    }
  }
  
  entriesToDelete.forEach(key => rateLimitStore.delete(key));
}

// Run cleanup every 5 minutes
if (typeof setInterval !== "undefined") {
  setInterval(cleanupRateLimitStore, 5 * 60 * 1000);
}
