import {
  FocusCanvasNodeInputSchema,
  OpenInspectorInputSchema,
  SelectProjectInputSchema,
  SwitchViewInputSchema,
  type CanvasToolName,
  type FocusCanvasNodeOutput,
  type OpenInspectorOutput,
  type SelectProjectOutput,
  type StudioView,
  type SwitchViewOutput,
  type V1ProjectId,
} from "@open-studio/portfolio-schema";

export interface CanvasDispatchers {
  getView: () => StudioView;
  setView: (view: StudioView) => void;
  setSelectedProjectId: (projectId: V1ProjectId) => void;
  openInspector: (projectId: V1ProjectId, section?: string) => void;
  focusNode: (nodeId: string, zoom?: number) => number;
}

export type CanvasToolResult =
  | SelectProjectOutput
  | FocusCanvasNodeOutput
  | SwitchViewOutput
  | OpenInspectorOutput;

export interface CanvasController {
  execute: (toolName: CanvasToolName, rawInput: unknown) => CanvasToolResult;
}

/**
 * Unified Canvas Action Registry shared by both Coquí (`useChat` `onToolCall`)
 * and progressive-enhancement WebMCP (`document.modelContext`).
 * Every UI transition validates against `@open-studio/portfolio-schema` first.
 */
export function createCanvasController(
  dispatchers: CanvasDispatchers
): CanvasController {
  return {
    execute(toolName: CanvasToolName, rawInput: unknown): CanvasToolResult {
      switch (toolName) {
        case "select_project": {
          const { projectId } = SelectProjectInputSchema.parse(rawInput);
          dispatchers.setSelectedProjectId(projectId);
          return {
            selectedProjectId: projectId,
            view: dispatchers.getView(),
          };
        }

        case "focus_canvas_node": {
          const { nodeId, zoom } = FocusCanvasNodeInputSchema.parse(rawInput);
          dispatchers.setView("canvas");
          const appliedZoom = dispatchers.focusNode(nodeId, zoom);
          return {
            nodeId,
            appliedZoom,
          };
        }

        case "switch_view": {
          const { view } = SwitchViewInputSchema.parse(rawInput);
          dispatchers.setView(view);
          return {
            activeView: view,
          };
        }

        case "open_inspector": {
          const { projectId, section } = OpenInspectorInputSchema.parse(rawInput);
          dispatchers.setSelectedProjectId(projectId);
          dispatchers.openInspector(projectId, section);
          return {
            open: true,
            projectId,
            ...(section ? { section } : {}),
          };
        }
      }
    },
  };
}
