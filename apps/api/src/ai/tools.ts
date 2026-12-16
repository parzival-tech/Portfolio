import { tool } from "ai";
import {
  ArchiveCategorySchema,
  FocusCanvasNodeInputSchema,
  OpenInspectorInputSchema,
  ProjectIdSchema,
  SelectProjectInputSchema,
  SwitchViewInputSchema,
  getCaseStudyById,
  getProjectSummaries,
  searchArchive,
} from "@open-studio/portfolio-schema";
import { z } from "zod";

export interface CoquiToolProviders {
  listProjects?: typeof getProjectSummaries;
  getCaseStudy?: typeof getCaseStudyById;
  searchArchive?: typeof searchArchive;
}

/**
 * Builds Coquí's hybrid tool set:
 * - Server-executed retrieval tools (wrapped to sanitize unexpected exceptions)
 * - Client-executed canvas actuation tools (no `execute` handler -> forwarded to browser `onToolCall`)
 */
export function createCoquiTools(providers?: CoquiToolProviders) {
  const listProjectsFn = providers?.listProjects ?? getProjectSummaries;
  const getCaseStudyFn = providers?.getCaseStudy ?? getCaseStudyById;
  const searchArchiveFn = providers?.searchArchive ?? searchArchive;

  return {
    // 1. Server-executed retrieval tools
    list_projects: tool({
      description: "List all published Open Studio projects with summaries and canvas coordinates.",
      inputSchema: z.object({}),
      execute: async () => {
        try {
          return { projects: listProjectsFn() };
        } catch (err) {
          console.error(
            JSON.stringify({
              event: "tool_execution_error",
              tool: "list_projects",
              message: err instanceof Error ? err.message : String(err),
            })
          );
          throw new Error("Unable to load project list right now.");
        }
      },
    }),

    get_project_case_study: tool({
      description:
        "Fetch full metrics, architecture, sections, and demo details for one Open Studio project.",
      inputSchema: z.object({
        projectId: ProjectIdSchema,
      }),
      execute: async ({ projectId }) => {
        try {
          const study = getCaseStudyFn(projectId);
          if (!study || !study.publishedInV1) {
            return {
              found: false,
              projectId,
              message: "That project is not published in v1.",
            };
          }
          return { found: true, project: study };
        } catch (err) {
          console.error(
            JSON.stringify({
              event: "tool_execution_error",
              tool: "get_project_case_study",
              projectId,
              message: err instanceof Error ? err.message : String(err),
            })
          );
          throw new Error("Unable to load that project case study right now.");
        }
      },
    }),

    search_work_archive: tool({
      description:
        "Search Jaran's client work, research, and teaching archive entries.",
      inputSchema: z.object({
        category: ArchiveCategorySchema.optional(),
        query: z.string().max(120).optional(),
      }),
      execute: async ({ category, query }) => {
        try {
          return { items: searchArchiveFn({ category, query }) };
        } catch (err) {
          console.error(
            JSON.stringify({
              event: "tool_execution_error",
              tool: "search_work_archive",
              message: err instanceof Error ? err.message : String(err),
            })
          );
          throw new Error("Unable to search the archive right now.");
        }
      },
    }),

    // 2. Client-executed canvas actuation tools (NO `execute` — handled in browser)
    select_project: tool({
      description:
        "Select a project in Open Studio, syncing selection across Canvas and Layers views.",
      inputSchema: SelectProjectInputSchema,
    }),

    focus_canvas_node: tool({
      description:
        "Pan and optionally zoom the Open Studio canvas viewport onto a project node.",
      inputSchema: FocusCanvasNodeInputSchema,
    }),

    switch_view: tool({
      description:
        "Switch Open Studio between the spatial Canvas view and the structured Layers list view.",
      inputSchema: SwitchViewInputSchema,
    }),

    open_inspector: tool({
      description:
        "Open the project inspector panel or mobile dialog for a selected Open Studio project.",
      inputSchema: OpenInspectorInputSchema,
    }),
  };
}
