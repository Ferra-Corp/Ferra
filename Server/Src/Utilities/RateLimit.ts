import { MiddlewareError } from "./Http";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

setInterval(() => {
  const now = Date.now();

  for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
}, 60_000).unref();

export function rateLimit(
  key: string,
  options: { windowMs: number; max: number },
): void {
  const now = Date.now(),
    bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + options.windowMs });
    return;
  }

  bucket.count++;

  if (bucket.count > options.max)
    throw new MiddlewareError("Too many requests, please try again later", 429);
}
