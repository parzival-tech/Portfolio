/// <reference path="../../worker-configuration.d.ts" />
import type { LanguageModelV4 } from "@ai-sdk/provider";
import type { ModelRouteTier } from "@open-studio/portfolio-schema";
import { createAI } from "agents/models/ai-sdk";

export type ModelResolver = (
  env: ApiEnv,
  route: ModelRouteTier
) => LanguageModelV4;

/**
 * Creates a Cloudflare-native AI SDK v7 `LanguageModelV4` via `agents/models/ai-sdk`
 * backed by the Worker's `env.AI` binding and Cloudflare AI Gateway (`open-studio-gw`).
 */
export function resolveGatewayModel(
  env: ApiEnv,
  route: ModelRouteTier
): LanguageModelV4 {
  const gatewayId = env.AI_GATEWAY_ID?.trim() || "open-studio-gw";
  const ai = createAI({
    binding: env.AI,
    id: gatewayId,
    cacheTtl: 60,
  });
  return ai(route);
}
