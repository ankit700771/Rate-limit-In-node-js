export interface TokenBucketOptions {
  capacity: number;
  refillPerSecond: number;
}

export interface ConsumeResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface Bucket {
  tokens: number;
  lastRefillMs: number;
}
const CLEANUP_INTERVAL_MS = 60_000;

export function createTokenBucket({
  capacity,
  refillPerSecond,
}: TokenBucketOptions) {
  const buckets = new Map<string, Bucket>();

  // Drop buckets that have refilled to full: they are indistinguishable from new ones.
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      const refilled =
        bucket.tokens + ((now - bucket.lastRefillMs) / 1000) * refillPerSecond;
      if (refilled >= capacity) buckets.delete(key);
    }
  }, CLEANUP_INTERVAL_MS);
  timer.unref();

  return function consume(key: string): ConsumeResult {
    const now = Date.now();
    const bucket = buckets.get(key) ?? { tokens: capacity, lastRefillMs: now };

    const elapsedSeconds = (now - bucket.lastRefillMs) / 1000;
    bucket.tokens = Math.min(
      capacity,
      bucket.tokens + elapsedSeconds * refillPerSecond,
    );
    bucket.lastRefillMs = now;

    let result: ConsumeResult;
    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      result = {
        allowed: true,
        remaining: Math.floor(bucket.tokens),
        retryAfterSeconds: 0,
      };
    } else {
      const retryAfterSeconds = Math.ceil(
        (1 - bucket.tokens) / refillPerSecond,
      );
      result = { allowed: false, remaining: 0, retryAfterSeconds };
    }

    buckets.set(key, bucket);
    return result;
  };
}
