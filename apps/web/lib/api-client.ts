import { hc } from "hono/client";
import type { AppType } from "@open-studio/api";

export type OpenStudioApiClient = ReturnType<typeof hc<AppType>>;

/**
 * End-to-end typed RPC client against `apps/api`.
 * Pass `customFetch` (e.g. Cloudflare `API` Service Binding) on the server for zero-hop SSR.
 */
export function createApiClient(
  baseUrl: string,
  customFetch?: typeof fetch
): OpenStudioApiClient {
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  return hc<AppType>(
    normalizedBase,
    customFetch ? { fetch: customFetch } : undefined
  );
}

/**
 * Browser-safe API base URL helper.
 * Uses `NEXT_PUBLIC_API_URL` when set (e.g. separate `api.` subdomain or local `:8787`),
 * or falls back to same-origin (`""`) when routed via Cloudflare Workers Routes.
 */
export function getPublicApiBaseUrl(): string {
  const configured =
    typeof process !== "undefined" ? process.env.NEXT_PUBLIC_API_URL : undefined;
  if (configured && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, "");
  }
  if (typeof window !== "undefined") {
    const { hostname, port } = window.location;
    if ((hostname === "localhost" || hostname === "127.0.0.1") && port === "3000") {
      return `http://${hostname}:8787`;
    }
    return window.location.origin;
  }
  return "http://localhost:8787";
}
