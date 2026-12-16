/// <reference path="../../worker-configuration.d.ts" />
import { createMiddleware } from "hono/factory";

type RateLimiterBindingName = "CHAT_RATE_LIMITER" | "API_RATE_LIMITER";

function extractClientIp(request: Request): string {
  const cfIp = request.headers.get("CF-Connecting-IP")?.trim();
  if (cfIp) return cfIp;

  const forwarded = request.headers.get("X-Forwarded-For");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "local";
}

/**
 * Edge rate-limiting middleware backed by Cloudflare Workers Rate Limiting bindings.
 * Separates strict LLM spend protection (`CHAT_RATE_LIMITER`) from general read/MCP traffic (`API_RATE_LIMITER`).
 */
export function rateLimitMiddleware(
  bindingName: RateLimiterBindingName,
  options?: { retryAfterSeconds?: number; bucket?: string }
) {
  const retryAfterSeconds = options?.retryAfterSeconds ?? 60;
  const bucket = options?.bucket ?? bindingName.toLowerCase();

  return createMiddleware<{ Bindings: ApiEnv }>(async (c, next) => {
    if (c.req.method === "OPTIONS") {
      await next();
      return;
    }

    const limiter = c.env?.[bindingName];
    if (!limiter || typeof limiter.limit !== "function") {
      await next();
      return;
    }

    const clientIp = extractClientIp(c.req.raw);
    const key = `${bucket}:${clientIp}`;
    const { success } = await limiter.limit({ key });

    if (!success) {
      console.warn(
        JSON.stringify({
          event: "rate_limit_exceeded",
          binding: bindingName,
          path: c.req.path,
        })
      );
      c.header("Retry-After", String(retryAfterSeconds));
      return c.json(
        {
          error: "Too many requests. Please wait a moment and try again.",
          retryAfterSeconds,
        },
        429
      );
    }

    await next();
  });
}
