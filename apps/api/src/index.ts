import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { getProjectSummaries } from "@open-studio/portfolio-schema";

const HealthResponseSchema = z
  .object({
    status: z.literal("ok"),
    service: z.literal("open-studio-api"),
    publishedProjects: z.number().int().nonnegative(),
  })
  .openapi("HealthResponse");

const healthRoute = createRoute({
  method: "get",
  path: "/health",
  tags: ["System"],
  summary: "Check Open Studio API Worker health.",
  responses: {
    200: {
      description: "Worker is healthy.",
      content: {
        "application/json": {
          schema: HealthResponseSchema,
        },
      },
    },
  },
});

const app = new OpenAPIHono<{ Bindings: Env }>()
  .onError((err, c) => {
    console.error(
      JSON.stringify({
        event: "api_unhandled_error",
        path: c.req.path,
        method: c.req.method,
        message: err instanceof Error ? err.message : String(err),
      })
    );
    return c.json({ error: "Internal server error" }, 500);
  })
  .openapi(healthRoute, (c) => {
    const publishedProjects = getProjectSummaries().length;
    return c.json(
      {
        status: "ok" as const,
        service: "open-studio-api" as const,
        publishedProjects,
      },
      200
    );
  });

export type AppType = typeof app;
export default app;
