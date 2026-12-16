import { z } from "@hono/zod-openapi";
import { V1ProjectIdSchema } from "./projects.ts";

export const StudioViewSchema = z.enum(["canvas", "list"]).openapi("StudioView", {
  description: "Active Open Studio workspace view.",
});

export type StudioView = z.infer<typeof StudioViewSchema>;

/**
 * Shared client-side canvas action schemas consumed by both:
 * 1. Coquí AI tool calling (`apps/api` + `apps/web` `useChat` `onToolCall`)
 * 2. Progressive-enhancement WebMCP (`document.modelContext.registerTool`)
 *
 * WebMCP reliability constraints:
 * - Tool descriptions must stay under 500 characters.
 * - Parameter descriptions must stay under 150 characters.
 */
export const SelectProjectInputSchema = z.object({
  projectId: V1ProjectIdSchema.describe("Project identifier to select on the canvas or list."),
});

export const SelectProjectOutputSchema = z.object({
  selectedProjectId: V1ProjectIdSchema,
  view: StudioViewSchema,
});

export const FocusCanvasNodeInputSchema = z.object({
  nodeId: z
    .string()
    .min(1)
    .max(64)
    .describe("Canvas node identifier to center in the viewport."),
  zoom: z
    .number()
    .min(0.5)
    .max(2.0)
    .optional()
    .describe("Optional zoom scale between 0.5 and 2.0."),
});

export const FocusCanvasNodeOutputSchema = z.object({
  nodeId: z.string().min(1),
  appliedZoom: z.number().min(0.5).max(2.0),
});

export const SwitchViewInputSchema = z.object({
  view: StudioViewSchema.describe("Target studio view: canvas or list."),
});

export const SwitchViewOutputSchema = z.object({
  activeView: StudioViewSchema,
});

export const OpenInspectorInputSchema = z.object({
  projectId: V1ProjectIdSchema.describe("Project identifier to inspect."),
  section: z
    .string()
    .min(1)
    .max(64)
    .optional()
    .describe("Optional case study section anchor to focus."),
});

export const OpenInspectorOutputSchema = z.object({
  open: z.literal(true),
  projectId: V1ProjectIdSchema,
  section: z.string().optional(),
});

export type SelectProjectInput = z.infer<typeof SelectProjectInputSchema>;
export type SelectProjectOutput = z.infer<typeof SelectProjectOutputSchema>;
export type FocusCanvasNodeInput = z.infer<typeof FocusCanvasNodeInputSchema>;
export type FocusCanvasNodeOutput = z.infer<typeof FocusCanvasNodeOutputSchema>;
export type SwitchViewInput = z.infer<typeof SwitchViewInputSchema>;
export type SwitchViewOutput = z.infer<typeof SwitchViewOutputSchema>;
export type OpenInspectorInput = z.infer<typeof OpenInspectorInputSchema>;
export type OpenInspectorOutput = z.infer<typeof OpenInspectorOutputSchema>;

export const CANVAS_TOOL_NAMES = [
  "select_project",
  "focus_canvas_node",
  "switch_view",
  "open_inspector",
] as const;

export type CanvasToolName = (typeof CANVAS_TOOL_NAMES)[number];

export interface CanvasToolDefinition<
  TName extends CanvasToolName = CanvasToolName,
  TInput extends z.ZodType = z.ZodType,
  TOutput extends z.ZodType = z.ZodType,
> {
  readonly name: TName;
  readonly description: string;
  readonly inputSchema: TInput;
  readonly outputSchema: TOutput;
  readonly annotations: {
    readonly readOnlyHint: true;
  };
  readonly jsonSchema: Record<string, unknown>;
  readonly outputJsonSchema: Record<string, unknown>;
}

function toWebMcpJsonSchema(schema: z.ZodType): Record<string, unknown> {
  return z.toJSONSchema(schema, { target: "draft-2020-12" }) as Record<string, unknown>;
}

export const CANVAS_TOOL_DEFS = [
  {
    name: "select_project",
    description:
      "Select a project in Open Studio, syncing selection across Canvas and Layers views.",
    inputSchema: SelectProjectInputSchema,
    outputSchema: SelectProjectOutputSchema,
    annotations: { readOnlyHint: true as const },
    jsonSchema: toWebMcpJsonSchema(SelectProjectInputSchema),
    outputJsonSchema: toWebMcpJsonSchema(SelectProjectOutputSchema),
  },
  {
    name: "focus_canvas_node",
    description:
      "Pan and optionally zoom the Open Studio canvas viewport onto a project node.",
    inputSchema: FocusCanvasNodeInputSchema,
    outputSchema: FocusCanvasNodeOutputSchema,
    annotations: { readOnlyHint: true as const },
    jsonSchema: toWebMcpJsonSchema(FocusCanvasNodeInputSchema),
    outputJsonSchema: toWebMcpJsonSchema(FocusCanvasNodeOutputSchema),
  },
  {
    name: "switch_view",
    description:
      "Switch Open Studio between the spatial Canvas view and the structured Layers list view.",
    inputSchema: SwitchViewInputSchema,
    outputSchema: SwitchViewOutputSchema,
    annotations: { readOnlyHint: true as const },
    jsonSchema: toWebMcpJsonSchema(SwitchViewInputSchema),
    outputJsonSchema: toWebMcpJsonSchema(SwitchViewOutputSchema),
  },
  {
    name: "open_inspector",
    description:
      "Open the project inspector panel or mobile dialog for a selected Open Studio project.",
    inputSchema: OpenInspectorInputSchema,
    outputSchema: OpenInspectorOutputSchema,
    annotations: { readOnlyHint: true as const },
    jsonSchema: toWebMcpJsonSchema(OpenInspectorInputSchema),
    outputJsonSchema: toWebMcpJsonSchema(OpenInspectorOutputSchema),
  },
] as const satisfies readonly CanvasToolDefinition[];

export const CanvasStateSnapshotSchema = z
  .object({
    selectedProjectId: V1ProjectIdSchema.nullable(),
    activeView: StudioViewSchema,
    inspectorOpen: z.boolean(),
  })
  .openapi("CanvasStateSnapshot");

export type CanvasStateSnapshot = z.infer<typeof CanvasStateSnapshotSchema>;
