import type { RequestHandler } from "express";
import { tooManyRequests } from "../lib/common/errors.js";
import { createTokenBucket, type TokenBucketOptions } from "../lib/token-bucket.js";

export function rateLimiter(options: TokenBucketOptions): RequestHandler {
  const consume = createTokenBucket(options);

  return (req, res, next) => {
    const key = req.ip ?? "unknown";
    const { allowed, remaining, retryAfterSeconds } = consume(key);

    res.setHeader("X-RateLimit-Limit", options.capacity);
    res.setHeader("X-RateLimit-Remaining", remaining);

    if (!allowed) {
      res.setHeader("Retry-After", retryAfterSeconds);
      next(tooManyRequests("Too many requests, please try again later"));
      return;
    }

    next();
  };
}
