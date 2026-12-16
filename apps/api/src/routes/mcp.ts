/// <reference path="../../worker-configuration.d.ts" />
import { McpServer } from "@modelcontextprotocol/server";
import {
  ArchiveCategorySchema,
  PORTFOLIO_PROFILE,
  ProjectIdSchema,
  getCaseStudyById,
  getProjectSummaries,
  searchArchive,
} from "@open-studio/portfolio-schema";
import { createMcpHandler } from "agents/mcp/server";
import { Hono } from "hono";
import { z } from "zod";

export function parseAllowedHostnames(raw: string | undefined): string[] | undefined {
  if (!raw) return undefined;
  const hostnames = raw
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)
    .map((entry) => {
      // Strip optional protocol or port if supplied.
      if (entry.includes("://")) {
        try {
          return new URL(entry).hostname.toLowerCase();
        } catch {
          return entry;
        }
      }
      return entry.replace(/:\d+$/, "");
    });
  return hostnames.length > 0 ? Array.from(new Set(hostnames)) : undefined;
}

export function parseAllowedOriginHostnames(raw: string | undefined): string[] {
  const defaults = new Set<string>(["localhost", "127.0.0.1", "[::1]"]);
  if (!raw) return [...defaults];
  for (const entry of raw.split(",")) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    try {
      defaults.add(new URL(trimmed).hostname.toLowerCase());
    } catch {
      defaults.add(trimmed.toLowerCase().replace(/:\d+$/, ""));
    }
  }
  return [...defaults];
}

/**
 * Per-request McpServer factory for stateless Cloudflare Workers Streamable HTTP MCP.
 * Exposes strictly read-only portfolio tools backed by @open-studio/portfolio-schema.
 */
export function createOpenStudioMcpServer(): McpServer {
  const server = new McpServer({
    name: "open-studio-portfolio",
    version: "1.0.0",
  });

  server.registerTool(
    "list_projects",
    {
      title: "List Portfolio Projects",
      description:
        "Return the published Open Studio portfolio projects for Jaran Arroyo (Yunque, Arecibo, Ceiba, Morro, Planning toolkit) with verified summary metrics.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        const projects = getProjectSummaries();
        const payload = { projects, count: projects.length };
        return {
          content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
        };
      } catch {
        return {
          isError: true,
          content: [
            { type: "text", text: "Unable to load portfolio projects right now." },
          ],
        };
      }
    }
  );

  server.registerTool(
    "get_project_case_study",
    {
      title: "Get Project Case Study",
      description:
        "Retrieve full cleared case study details, architecture sections, outcomes, and demo metadata for a specific Open Studio project.",
      inputSchema: z.object({
        projectId: ProjectIdSchema.describe(
          "Project identifier (v1 published: yunque, arecibo, ceiba, morro, planning-toolkit)."
        ),
      }),
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ projectId }) => {
      try {
        const study = getCaseStudyById(projectId);
        if (!study || !study.publishedInV1) {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  {
                    projectId,
                    publishedInV1: false,
                    message:
                      "This project is not published in v1 yet. Ask about Yunque, Arecibo, Ceiba, Morro, or Planning toolkit.",
                  },
                  null,
                  2
                ),
              },
            ],
          };
        }
        return {
          content: [{ type: "text", text: JSON.stringify(study, null, 2) }],
        };
      } catch {
        return {
          isError: true,
          content: [
            { type: "text", text: "Unable to load that case study right now." },
          ],
        };
      }
    }
  );

  server.registerTool(
    "search_work_archive",
    {
      title: "Search Work Archive",
      description:
        "Search archived Open Studio entries by category (client-work, research, teaching) and optional keyword. Note: expanded archive entries ship in v1.1; call get_profile for Jaran's full engineering pedigree and experience.",
      inputSchema: z.object({
        category: ArchiveCategorySchema.optional().describe(
          "Optional archive category filter (client-work, research, teaching)."
        ),
        query: z
          .string()
          .max(120)
          .optional()
          .describe("Optional free-text search term."),
      }),
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ category, query }) => {
      try {
        const items = searchArchive({ category, query });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  items,
                  count: items.length,
                  note:
                    items.length === 0
                      ? "Expanded work archive entries are scheduled for v1.1. Use get_profile for engineering pedigree and career history, or list_projects for published v1 case studies."
                      : undefined,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch {
        return {
          isError: true,
          content: [
            { type: "text", text: "Unable to search the work archive right now." },
          ],
        };
      }
    }
  );

  server.registerTool(
    "get_profile",
    {
      title: "Get Portfolio Profile",
      description:
        "Retrieve Jaran Arroyo's cleared positioning, bio, capabilities, engineering pedigree spine, core stack, languages, and public contact info.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      try {
        return {
          content: [
            { type: "text", text: JSON.stringify(PORTFOLIO_PROFILE, null, 2) },
          ],
        };
      } catch {
        return {
          isError: true,
          content: [
            { type: "text", text: "Unable to load profile details right now." },
          ],
        };
      }
    }
  );

  return server;
}

const handlerCache = new Map<string, ReturnType<typeof createMcpHandler>>();

function getMcpHandlerForEnv(env: ApiEnv | undefined) {
  const hostKey = env?.ALLOWED_HOSTNAMES?.trim() ?? "";
  const originKey = env?.ALLOWED_ORIGINS?.trim() ?? "";
  const cacheKey = `${hostKey}|${originKey}`;

  const existing = handlerCache.get(cacheKey);
  if (existing) return existing;

  const allowedHostnames = parseAllowedHostnames(env?.ALLOWED_HOSTNAMES);
  const allowedOriginHostnames = parseAllowedOriginHostnames(env?.ALLOWED_ORIGINS);

  const handler = createMcpHandler(createOpenStudioMcpServer, {
    route: "/mcp",
    allowedHostnames,
    allowedOriginHostnames,
    corsOptions: {
      origin: "*",
    },
    onerror: (error) => {
      console.error(
        JSON.stringify({
          event: "mcp_handler_error",
          message: error.message,
        })
      );
    },
  });

  handlerCache.set(cacheKey, handler);
  return handler;
}

export const mcpRoutes = new Hono<{ Bindings: ApiEnv }>().all("/mcp", async (c) => {
  const handler = getMcpHandlerForEnv(c.env);
  return handler.fetch(c.req.raw);
});
