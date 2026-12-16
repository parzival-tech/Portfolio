/// <reference path="../../worker-configuration.d.ts" />
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  ArchiveCategorySchema,
  ArchiveItemSchema,
  PORTFOLIO_PROFILE,
  ProfileSchema,
  ProjectCaseStudySchema,
  ProjectIdSchema,
  ProjectSummarySchema,
  getCaseStudyById,
  getProjectSummaries,
  searchArchive,
} from "@open-studio/portfolio-schema";

const ErrorResponseSchema = z
  .object({
    error: z.string(),
  })
  .openapi("ErrorResponse");

const ProjectListResponseSchema = z
  .object({
    projects: z.array(ProjectSummarySchema),
    count: z.number().int().nonnegative(),
  })
  .openapi("ProjectListResponse");

const ArchiveListResponseSchema = z
  .object({
    items: z.array(ArchiveItemSchema),
    count: z.number().int().nonnegative(),
  })
  .openapi("ArchiveListResponse");

const listProjectsRoute = createRoute({
  method: "get",
  path: "/projects",
  tags: ["Portfolio"],
  summary: "List published Open Studio portfolio projects.",
  responses: {
    200: {
      description: "Published portfolio project summaries.",
      content: {
        "application/json": {
          schema: ProjectListResponseSchema,
        },
      },
    },
  },
});

const getProjectByIdRoute = createRoute({
  method: "get",
  path: "/projects/{id}",
  tags: ["Portfolio"],
  summary: "Fetch full case study, metrics, and demo fixture for one project.",
  request: {
    params: z.object({
      id: ProjectIdSchema.openapi({
        param: { name: "id", in: "path" },
        example: "yunque",
      }),
    }),
  },
  responses: {
    200: {
      description: "Full project case study DTO.",
      content: {
        "application/json": {
          schema: ProjectCaseStudySchema,
        },
      },
    },
    404: {
      description: "Project is not published or does not exist.",
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

const listArchiveRoute = createRoute({
  method: "get",
  path: "/archive",
  tags: ["Portfolio"],
  summary: "Search client work, research, and teaching archive entries.",
  request: {
    query: z.object({
      category: ArchiveCategorySchema.optional().openapi({
        param: { name: "category", in: "query" },
      }),
      q: z
        .string()
        .max(120)
        .optional()
        .openapi({
          param: { name: "q", in: "query" },
          description: "Optional free-text search term.",
        }),
    }),
  },
  responses: {
    200: {
      description: "Matching archive entries.",
      content: {
        "application/json": {
          schema: ArchiveListResponseSchema,
        },
      },
    },
  },
});

const getProfileRoute = createRoute({
  method: "get",
  path: "/profile",
  tags: ["Portfolio"],
  summary: "Fetch Jaran Arroyo's profile, engineering pedigree, and contact metadata.",
  responses: {
    200: {
      description: "Portfolio profile DTO.",
      content: {
        "application/json": {
          schema: ProfileSchema,
        },
      },
    },
  },
});

export const portfolioRoutes = new OpenAPIHono<{ Bindings: ApiEnv }>()
  .openapi(listProjectsRoute, (c) => {
    const projects = getProjectSummaries();
    return c.json({ projects, count: projects.length }, 200);
  })
  .openapi(getProjectByIdRoute, (c) => {
    const { id } = c.req.valid("param");
    const study = getCaseStudyById(id);
    if (!study || !study.publishedInV1) {
      return c.json({ error: `Project "${id}" is not published in v1.` }, 404);
    }
    return c.json(study, 200);
  })
  .openapi(listArchiveRoute, (c) => {
    const { category, q } = c.req.valid("query");
    const items = searchArchive({ category, query: q });
    return c.json({ items, count: items.length }, 200);
  })
  .openapi(getProfileRoute, (c) => {
    return c.json(PORTFOLIO_PROFILE, 200);
  });
