import {
  CANVAS_TOOL_DEFS,
  type CanvasToolName,
} from "@open-studio/portfolio-schema";
import type { CanvasController } from "./canvas-actions.ts";

interface WebMcpToolRegistration {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  outputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
  };
  execute: (
    input: unknown,
    context: { signal: AbortSignal }
  ) => Promise<unknown>;
}

interface DocumentModelContext {
  registerTool: (
    tool: WebMcpToolRegistration,
    options?: { signal?: AbortSignal }
  ) => Promise<void> | void;
  waitForToolsUntil?: (promise: Promise<unknown>) => void;
}

type DocumentWithModelContext = Document & {
  modelContext?: DocumentModelContext;
};

/**
 * Progressive-enhancement WebMCP bridge (`document.modelContext`, Chrome 151–160+).
 * Mirrors Open Studio's read-only canvas tools cleanly behind feature detection,
 * using AbortSignal cleanup and `waitForToolsUntil` hydration signaling.
 */
export function registerOpenStudioWebMcp(
  controller: CanvasController
): () => void {
  if (typeof document === "undefined") return () => {};

  const doc = document as DocumentWithModelContext;
  const modelContext = doc.modelContext;
  if (!modelContext || typeof modelContext.registerTool !== "function") {
    return () => {};
  }

  const abortController = new AbortController();

  const registration = Promise.all(
    CANVAS_TOOL_DEFS.map((def) =>
      Promise.resolve(
        modelContext.registerTool(
          {
            name: def.name,
            description: def.description,
            inputSchema: def.jsonSchema,
            outputSchema: def.outputJsonSchema,
            annotations: { readOnlyHint: true },
            execute: async (input: unknown, ctx?: { signal?: AbortSignal }) => {
              if (ctx?.signal?.aborted) {
                throw new DOMException("Tool execution aborted", "AbortError");
              }
              return controller.execute(def.name as CanvasToolName, input);
            },
          },
          { signal: abortController.signal }
        )
      )
    )
  ).catch(() => {
    // Non-fatal progressive enhancement failure on experimental browser builds.
  });

  modelContext.waitForToolsUntil?.(registration);

  return () => {
    abortController.abort();
  };
}
