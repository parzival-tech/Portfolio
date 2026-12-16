import { hc } from "hono/client";
import type { AppType } from "@open-studio/api";

/**
 * End-to-end typed RPC client against `apps/api`.
 * On the server (Cloudflare Workers SSR), pass a `fetch` delegating to the
 * `API` Service Binding (`env.API.fetch.bind(env.API)`) for zero-hop calls.
 */
export function createApiClient(
  baseUrl: string,
  customFetch?: typeof fetch
) {
  return hc<AppType>(baseUrl, customFetch ? { fetch: customFetch } : undefined);
}
