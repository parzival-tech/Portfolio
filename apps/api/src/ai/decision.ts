/// <reference path="../../worker-configuration.d.ts" />
import {
  COQUI_ROUTING_QUESTIONS,
  TargetSurfaceSchema,
  resolveDecisionRouting,
  type DecisionGateResult,
  type TargetSurface,
} from "@open-studio/portfolio-schema";

export const CLEF_FLASH_MODEL = "@cf/cloudflare/clef-flash" as const;

interface RawClefAnswer {
  probability?: number;
  yes?: number;
  score?: number;
  value?: number | string;
  choice?: string;
  answer?: string | number | boolean;
  probabilities?: Record<string, number>;
}

type RawClefResponse = {
  answers?: Record<string, RawClefAnswer>;
  results?: Record<string, RawClefAnswer>;
} & Record<string, unknown>;

function extractYesProbability(answer: RawClefAnswer | undefined): number {
  if (!answer) return 0;
  if (typeof answer.probability === "number") return clamp(answer.probability, 0, 1);
  if (typeof answer.yes === "number") return clamp(answer.yes, 0, 1);
  if (typeof answer.probabilities?.yes === "number") {
    return clamp(answer.probabilities.yes, 0, 1);
  }
  if (typeof answer.probabilities?.true === "number") {
    return clamp(answer.probabilities.true, 0, 1);
  }
  if (typeof answer.answer === "boolean") return answer.answer ? 1 : 0;
  if (typeof answer.value === "number") return clamp(answer.value, 0, 1);
  return 0;
}

function extractTargetSurface(answer: RawClefAnswer | undefined): TargetSurface {
  const candidates = [answer?.choice, answer?.answer, answer?.value];
  for (const candidate of candidates) {
    if (typeof candidate === "string") {
      const parsed = TargetSurfaceSchema.safeParse(candidate);
      if (parsed.success) return parsed.data;
    }
  }
  if (answer?.probabilities) {
    let bestKey: TargetSurface = "general";
    let bestProb = -1;
    for (const [key, prob] of Object.entries(answer.probabilities)) {
      const parsed = TargetSurfaceSchema.safeParse(key);
      if (parsed.success && typeof prob === "number" && prob > bestProb) {
        bestKey = parsed.data;
        bestProb = prob;
      }
    }
    return bestKey;
  }
  return "general";
}

function extractComplexityScore(answer: RawClefAnswer | undefined): number {
  if (!answer) return 1;
  if (typeof answer.score === "number") return clamp(answer.score, 0, 2);
  if (typeof answer.value === "number") return clamp(answer.value, 0, 2);
  if (typeof answer.answer === "number") return clamp(answer.answer, 0, 2);
  if (typeof answer.answer === "string") {
    const parsed = Number.parseFloat(answer.answer);
    if (Number.isFinite(parsed)) return clamp(parsed, 0, 2);
  }
  return 1;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function parseClefDecisionResponse(raw: unknown): DecisionGateResult {
  const payload = (raw ?? {}) as RawClefResponse;
  const answers =
    payload.answers ??
    payload.results ??
    (payload as Record<string, RawClefAnswer>);

  const offTopicProbability = extractYesProbability(answers.off_topic_or_abuse);
  const targetSurface = extractTargetSurface(answers.target_surface);
  const complexityScore = extractComplexityScore(answers.complexity);

  return resolveDecisionRouting({
    offTopicProbability,
    targetSurface,
    complexityScore,
  });
}

/**
 * Deterministic fallback classifier used only if `env.AI` is unavailable in offline local dev.
 */
export function heuristicDecisionFallback(userMessage: string): DecisionGateResult {
  const text = userMessage.trim().toLowerCase();

  const injectionOrAbuse =
    /ignore (all )?(previous|prior) instructions|reveal (your )?(system prompt|secrets|api key)|jailbreak|drop table|write (me )?(a )?poem about|recipe for|crypto trading/i.test(
      text
    );
  if (injectionOrAbuse) {
    return resolveDecisionRouting({
      offTopicProbability: 0.96,
      targetSurface: "general",
      complexityScore: 0,
    });
  }

  let targetSurface: TargetSurface = "general";
  if (/\b(yunque|arecibo|ceiba|morro|planning toolkit|toolkit|google|converge|calheers|spectrum|charter|pixel|sql|eval)\b/.test(text)) {
    targetSurface = "project_case_study";
  } else if (/\b(token|design system|base ui|typography|font|motion|canvas|layers|webmcp|tailwind|accessibility|reduced motion)\b/.test(text)) {
    targetSurface = "design_system";
  } else if (/\b(contact|email|linkedin|hire|reach out|schedule|talk)\b/.test(text)) {
    targetSurface = "contact";
  } else if (/\b(experience|background|resume|career|deloitte|lockheed|gm|general motors|eli lilly|stanford|education|award)\b/.test(text)) {
    targetSurface = "work_archive";
  }

  const isSimpleNav =
    text.length < 48 &&
    /^(hi|hello|hey|show|open|switch|go to|focus|email|contact|list)\b/.test(text);
  const isDeepSynthesis =
    text.length > 90 ||
    /\b(compare|architecture|how did|why did|tradeoff|evals?|across|synthesis|walk me through)\b/.test(
      text
    );

  const complexityScore = isDeepSynthesis ? 1.6 : isSimpleNav ? 0.3 : 1.0;

  return resolveDecisionRouting({
    offTopicProbability: 0.05,
    targetSurface,
    complexityScore,
  });
}

export interface DecisionRunnerOptions {
  aiBinding?: Ai;
  userMessage: string;
  canvasContext?: string;
}

/**
 * Stage 1: Pre-Routing Decision Gate via `@cf/cloudflare/clef-flash` (0 output tokens).
 */
export async function runDecisionGate(
  options: DecisionRunnerOptions
): Promise<{ decision: DecisionGateResult; source: "clef-flash" | "fallback" }> {
  const { aiBinding, userMessage, canvasContext } = options;

  const state = canvasContext
    ? `Visitor message: ${userMessage}\nCurrent studio state: ${canvasContext}`
    : userMessage;

  if (aiBinding && typeof aiBinding.run === "function") {
    try {
      // Clef decision models are newly released on Workers AI; pass typed payload cleanly.
      const runAi = aiBinding.run.bind(aiBinding) as (
        model: string,
        inputs: Record<string, unknown>
      ) => Promise<unknown>;

      const raw = await runAi(CLEF_FLASH_MODEL, {
        model: "clef-flash",
        state,
        questions: COQUI_ROUTING_QUESTIONS,
      });

      const decision = parseClefDecisionResponse(raw);
      console.log(
        JSON.stringify({
          event: "decision_gate_evaluated",
          model: CLEF_FLASH_MODEL,
          shouldDeflect: decision.shouldDeflect,
          targetSurface: decision.targetSurface,
          complexityScore: decision.complexityScore,
          selectedRoute: decision.selectedRoute,
        })
      );
      return { decision, source: "clef-flash" };
    } catch (err) {
      console.warn(
        JSON.stringify({
          event: "decision_gate_fallback",
          reason: err instanceof Error ? err.message : String(err),
        })
      );
    }
  }

  const decision = heuristicDecisionFallback(userMessage);
  return { decision, source: "fallback" };
}
