/// <reference path="../../worker-configuration.d.ts" />
import {
  CanvasStateSnapshotSchema,
  PORTFOLIO_PROFILE,
  getCaseStudyById,
  type CanvasStateSnapshot,
  type V1ProjectId,
} from "@open-studio/portfolio-schema";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  type UIMessage,
} from "ai";
import { Hono } from "hono";
import { z } from "zod";
import { runDecisionGate } from "../ai/decision.ts";
import { resolveGatewayModel, type ModelResolver } from "../ai/gateway.ts";
import { COQUI_DEFLECTION_MESSAGE, buildCoquiSystemPrompt } from "../ai/prompt.ts";
import { createCoquiTools, type CoquiToolProviders } from "../ai/tools.ts";

const ChatRequestSchema = z.object({
  id: z.string().optional(),
  messages: z.array(z.unknown()).min(1).max(40),
  canvasState: CanvasStateSnapshotSchema.nullable().optional(),
});

function extractLatestUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    if (!msg || msg.role !== "user") continue;
    const textParts = (msg.parts ?? [])
      .filter((part): part is { type: "text"; text: string } => part.type === "text")
      .map((part) => part.text.trim())
      .filter(Boolean);
    if (textParts.length > 0) {
      return textParts.join("\n");
    }
  }
  return "";
}

function hasPendingClientToolOutputOnly(messages: UIMessage[]): boolean {
  const last = messages.at(-1);
  if (!last || last.role !== "assistant") return false;
  const parts = last.parts ?? [];
  const lastStepStartIdx = parts.reduce(
    (idx, part, i) => (part.type === "step-start" ? i : idx),
    -1
  );
  const lastStepParts = parts.slice(lastStepStartIdx + 1);
  return lastStepParts.some(
    (part) =>
      typeof part.type === "string" &&
      part.type.startsWith("tool-") &&
      "state" in part &&
      (part.state === "output-available" || part.state === "output-error")
  );
}

function createStaticTextStreamResponse(
  text: string,
  headers: Record<string, string>
): Response {
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      const partId = crypto.randomUUID();
      writer.write({ type: "start-step" });
      writer.write({ type: "text-start", id: partId });
      writer.write({ type: "text-delta", id: partId, delta: text });
      writer.write({ type: "text-end", id: partId });
      writer.write({ type: "finish-step" });
    },
  });
  return createUIMessageStreamResponse({ stream, headers });
}

function createLocalToolCallStreamResponse(
  calls: Array<{ toolName: string; input: Record<string, unknown> }>,
  headers: Record<string, string>
): Response {
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      writer.write({ type: "start-step" });
      for (const call of calls) {
        writer.write({
          type: "tool-input-available",
          toolCallId: `local_${crypto.randomUUID().slice(0, 8)}`,
          toolName: call.toolName,
          input: call.input,
        });
      }
      writer.write({ type: "finish-step" });
    },
  });
  return createUIMessageStreamResponse({
    stream,
    headers: { ...headers, "X-Coqui-Mode": "local-fallback" },
  });
}

function detectLocalDemoProject(userText: string): V1ProjectId | null {
  const t = userText.toLowerCase();
  if (/\byunque|google|pixel|figma\b/.test(t)) return "yunque";
  if (/\barecibo|converge|sports|sql\b/.test(t)) return "arecibo";
  if (/\bceiba|calheers|california|health\b/.test(t)) return "ceiba";
  if (/\bmorro|spectrum|charter|defect|release\b/.test(t)) return "morro";
  if (/\bplanning|toolkit|skills|triage\b/.test(t)) return "planning-toolkit";
  return null;
}

/**
 * Offline local-dev fallback response when `wrangler dev --local` has no remote Cloudflare AI session.
 * Emits real AI SDK UI Message Stream chunks (including typed client tool calls and step boundaries)
 * so the full browser canvas bridge can be validated locally before configuring Cloudflare AI Gateway secrets.
 */
function createOfflineLocalFallbackResponse(
  userText: string,
  isToolFollowup: boolean,
  headers: Record<string, string>
): Response {
  const t = userText.toLowerCase();
  const matchedProject = detectLocalDemoProject(userText);

  if (isToolFollowup) {
    const study = matchedProject ? getCaseStudyById(matchedProject) : null;
    const summary = study
      ? `Done — I brought ${study.title} (${study.eyebrow}) into focus. ${study.summary}`
      : "Done — I updated the studio view for you. Ask me about any of the 5 projects or open Yunque or Arecibo to try the interactive demos.";
    return createStaticTextStreamResponse(summary, {
      ...headers,
      "X-Coqui-Mode": "local-fallback",
    });
  }

  if (matchedProject) {
    const study = getCaseStudyById(matchedProject);
    if (/\bcanvas\b/.test(t) && study) {
      return createLocalToolCallStreamResponse(
        [
          { toolName: "switch_view", input: { view: "canvas" } },
          { toolName: "select_project", input: { projectId: matchedProject } },
          {
            toolName: "focus_canvas_node",
            input: { nodeId: matchedProject, zoom: 1.15 },
          },
        ],
        headers
      );
    }

    const shouldInspect = /\b(open|inspect|show|demo|case study|jump|go to)\b/.test(t);
    if (shouldInspect && study) {
      return createLocalToolCallStreamResponse(
        [
          { toolName: "select_project", input: { projectId: matchedProject } },
          { toolName: "open_inspector", input: { projectId: matchedProject } },
        ],
        headers
      );
    }

    if (study) {
      const metrics = study.metrics.map((m) => `${m.value} ${m.label}`).join(" · ");
      return createStaticTextStreamResponse(
        `${study.title} (${study.eyebrow}): ${study.summary} Key outcomes: ${metrics}.`,
        { ...headers, "X-Coqui-Mode": "local-fallback" }
      );
    }
  }

  if (/\b(list|layers)\b/.test(t) && /\b(switch|view|open|show)\b/.test(t)) {
    return createLocalToolCallStreamResponse(
      [{ toolName: "switch_view", input: { view: "list" } }],
      headers
    );
  }

  if (/\bcanvas\b/.test(t) && /\b(switch|view|back|return|show)\b/.test(t)) {
    return createLocalToolCallStreamResponse(
      [{ toolName: "switch_view", input: { view: "canvas" } }],
      headers
    );
  }

  if (/\b(contact|email|linkedin|hire|reach)\b/.test(t)) {
    return createStaticTextStreamResponse(
      `You can reach Jaran Arroyo at ${PORTFOLIO_PROFILE.contact.email} or on LinkedIn (${PORTFOLIO_PROFILE.contact.linkedinUrl}).`,
      { ...headers, "X-Coqui-Mode": "local-fallback" }
    );
  }

  return createStaticTextStreamResponse(
    `${PORTFOLIO_PROFILE.name} is a ${PORTFOLIO_PROFILE.roleLabel.toLowerCase()} ${PORTFOLIO_PROFILE.headline} Ask me to open Yunque (Google Play visual evals), Arecibo (Converge Sports SQL gates), Ceiba, Morro, or Planning toolkit.`,
    { ...headers, "X-Coqui-Mode": "local-fallback" }
  );
}

export interface ChatRouteOptions {
  resolveModel?: ModelResolver;
  toolProviders?: CoquiToolProviders;
  runDecision?: typeof runDecisionGate;
  allowLocalFallback?: boolean;
}

export function createChatRoute(options?: ChatRouteOptions) {
  const resolveModelFn = options?.resolveModel ?? resolveGatewayModel;
  const runDecisionFn = options?.runDecision ?? runDecisionGate;

  return new Hono<{ Bindings: ApiEnv }>().post("/chat", async (c) => {
    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return c.json({ error: "Invalid JSON payload" }, 400);
    }

    const parsed = ChatRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return c.json(
        {
          error: "Invalid chat request payload",
          issues: parsed.error.issues.map((i) => i.message),
        },
        400
      );
    }

    const uiMessages = parsed.data.messages as UIMessage[];
    const canvasState: CanvasStateSnapshot | null = parsed.data.canvasState ?? null;
    const latestUserText = extractLatestUserText(uiMessages);

    if (!latestUserText) {
      return c.json({ error: "At least one user text message is required." }, 400);
    }

    // Stage 1: Zero-output-token decision gate via @cf/cloudflare/clef-flash
    const canvasContext = canvasState
      ? `view=${canvasState.activeView}, selected=${canvasState.selectedProjectId ?? "none"}, inspectorOpen=${canvasState.inspectorOpen}`
      : undefined;

    const { decision, source: decisionSource } = await runDecisionFn({
      aiBinding: c.env?.AI,
      userMessage: latestUserText,
      canvasContext,
    });

    if (decision.shouldDeflect) {
      console.log(
        JSON.stringify({
          event: "coqui_deflected",
          decisionSource,
          offTopicProbability: decision.offTopicProbability,
        })
      );
      return createStaticTextStreamResponse(COQUI_DEFLECTION_MESSAGE, {
        "X-Coqui-Route": "deflected",
        "X-Coqui-Surface": decision.targetSurface,
      });
    }

    const responseHeaders = {
      "X-Coqui-Route": decision.selectedRoute,
      "X-Coqui-Surface": decision.targetSurface,
      "X-Coqui-Decision-Source": decisionSource,
    };

    const isLocalHost =
      (c.env?.API_URL ?? "").includes("localhost") ||
      (c.env?.API_URL ?? "").includes("127.0.0.1");
    const allowLocalFallback =
      options?.allowLocalFallback ?? (isLocalHost && decisionSource === "fallback");

    // In offline `wrangler dev --local` (no Cloudflare remote AI session), serve a
    // grounded local stream so the full canvas actuation loop can be verified locally.
    if (allowLocalFallback && !options?.resolveModel) {
      console.log(
        JSON.stringify({
          event: "coqui_local_fallback",
          targetSurface: decision.targetSurface,
          selectedRoute: decision.selectedRoute,
        })
      );
      return createOfflineLocalFallbackResponse(
        latestUserText,
        hasPendingClientToolOutputOnly(uiMessages),
        responseHeaders
      );
    }

    // Stage 2: Cloudflare-native streaming LLM via createAI + AI Gateway
    const model = resolveModelFn(c.env, decision.selectedRoute);
    const systemPrompt = buildCoquiSystemPrompt(decision.targetSurface, canvasState);
    const tools = createCoquiTools(options?.toolProviders);
    const modelMessages = await convertToModelMessages(uiMessages);

    const result = streamText({
      model,
      system: systemPrompt,
      messages: modelMessages,
      tools,
      stopWhen: isStepCount(5),
    });

    return result.toUIMessageStreamResponse({
      headers: responseHeaders,
    });
  });
}

export const chatRoutes = createChatRoute();
