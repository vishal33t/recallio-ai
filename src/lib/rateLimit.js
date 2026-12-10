const globalStore = globalThis.__recallioRateLimits || new Map();
if (!globalThis.__recallioRateLimits) {
  globalThis.__recallioRateLimits = globalStore;
}

/**
 * Extract the best-effort client IP from Vercel/Next.js proxy headers.
 */
export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Lightweight sliding-window in-memory rate limiter.
 * Returns { allowed, remaining, retryAfterSeconds }.
 */
export function checkRateLimit(key, { limit, windowMs }) {
  const now = Date.now();
  const windowStart = now - windowMs;

  // Opportunistic sweep so stale keys do not accumulate indefinitely.
  if (globalStore.size > 1000) {
    for (const [entryKey, timestamps] of globalStore.entries()) {
      const fresh = timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) {
        globalStore.delete(entryKey);
      } else {
        globalStore.set(entryKey, fresh);
      }
    }
  }

  const timestamps = (globalStore.get(key) || []).filter((t) => t > windowStart);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    globalStore.set(key, timestamps);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  timestamps.push(now);
  globalStore.set(key, timestamps);

  return {
    allowed: true,
    remaining: Math.max(0, limit - timestamps.length),
    retryAfterSeconds: 0,
  };
}
