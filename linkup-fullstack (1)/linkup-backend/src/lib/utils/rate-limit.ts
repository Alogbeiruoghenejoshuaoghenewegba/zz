import { RateLimitError } from "./errors";

type Bucket = { count: number; resetAt: number };

// NOTE: this in-memory store only rate-limits within a single server
// instance/process. It's fine for local dev and single-instance deploys.
// For multi-instance production (e.g. Vercel serverless, which spins up
// many isolated instances), wire this up to Upstash Redis using the
// UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN env vars instead —
// see the commented block below.
const memoryStore = new Map<string, Bucket>();

interface RateLimitOptions {
  key: string; // typically `${userId}:${route}` or `${ip}:${route}`
  limit: number;
  windowMs: number;
}

export async function rateLimit({ key, limit, windowMs }: RateLimitOptions): Promise<void> {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    await rateLimitUpstash({ key, limit, windowMs });
    return;
  }
  rateLimitMemory({ key, limit, windowMs });
}

function rateLimitMemory({ key, limit, windowMs }: RateLimitOptions): void {
  const now = Date.now();
  const bucket = memoryStore.get(key);

  if (!bucket || bucket.resetAt < now) {
    memoryStore.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (bucket.count >= limit) {
    throw new RateLimitError();
  }

  bucket.count += 1;
}

async function rateLimitUpstash({ key, limit, windowMs }: RateLimitOptions): Promise<void> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const windowKey = `ratelimit:${key}:${Math.floor(Date.now() / windowMs)}`;

  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify([
      ["INCR", windowKey],
      ["PEXPIRE", windowKey, windowMs.toString()],
    ]),
  });

  if (!res.ok) {
    // Fail open rather than blocking all traffic if Redis is unreachable
    console.error("[RATE_LIMIT] Upstash request failed, failing open");
    return;
  }

  const [incrResult] = (await res.json()) as [{ result: number }, unknown];
  if (incrResult.result > limit) {
    throw new RateLimitError();
  }
}
