/// <reference path="../../worker-configuration.d.ts" />
import { createMiddleware } from "hono/factory";

export function parseCsvList(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

/**
 * Public read-only CORS for portfolio discovery and GET endpoints.
 */
export const publicReadCors = createMiddleware<{ Bindings: ApiEnv }>(
  async (c, next) => {
    if (c.req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Accept",
          "Access-Control-Max-Age": "86400",
        },
      });
    }

    await next();
    c.header("Access-Control-Allow-Origin", "*");
  }
);

/**
 * Strict Origin & CORS allowlist for mutating / spend-bearing endpoints (e.g. POST /api/chat).
 * Requests without an Origin header (same-origin server-to-server / Service Binding / curl)
 * are allowed; browser requests with a disallowed Origin receive 403 Forbidden.
 */
export const strictOriginMiddleware = createMiddleware<{ Bindings: ApiEnv }>(
  async (c, next) => {
    const origin = c.req.header("Origin");
    const allowedOrigins = new Set(
      parseCsvList(c.env?.ALLOWED_ORIGINS ?? "http://localhost:3000")
    );

    if (c.req.method === "OPTIONS") {
      if (origin && !allowedOrigins.has(origin)) {
        return c.json({ error: "Origin not allowed" }, 403);
      }
      return new Response(null, {
        status: 204,
        headers: {
          ...(origin ? { "Access-Control-Allow-Origin": origin } : {}),
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Accept",
          "Access-Control-Max-Age": "86400",
          Vary: "Origin",
        },
      });
    }

    if (origin && !allowedOrigins.has(origin)) {
      console.warn(
        JSON.stringify({
          event: "origin_rejected",
          origin,
          path: c.req.path,
        })
      );
      return c.json({ error: "Origin not allowed" }, 403);
    }

    await next();

    if (origin) {
      c.header("Access-Control-Allow-Origin", origin);
      c.header("Vary", "Origin");
    }
  }
);
