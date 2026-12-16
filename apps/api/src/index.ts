/// <reference path="../worker-configuration.d.ts" />
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { getProjectSummaries } from "@open-studio/portfolio-schema";
import { publicReadCors, strictOriginMiddleware } from "./middleware/origin.ts";
import { rateLimitMiddleware } from "./middleware/rate-limit.ts";
import { chatRoutes } from "./routes/chat.ts";
import { discoveryRoutes } from "./routes/discovery.ts";
import { mcpRoutes } from "./routes/mcp.ts";
import { portfolioRoutes } from "./routes/portfolio.ts";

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

const baseApp = new OpenAPIHono<{ Bindings: ApiEnv }>();

baseApp.onError((err, c) => {
  console.error(
    JSON.stringify({
      event: "api_unhandled_error",
      path: c.req.path,
      method: c.req.method,
      message: err instanceof Error ? err.message : String(err),
    })
  );
  return c.json({ error: "Internal server error" }, 500);
});

baseApp.use("/api/projects", publicReadCors);
baseApp.use("/api/projects/*", publicReadCors);
baseApp.use("/api/archive", publicReadCors);
baseApp.use("/api/profile", publicReadCors);
baseApp.use("/api/chat", strictOriginMiddleware);
baseApp.use("/openapi.json", publicReadCors);
baseApp.use("/llms.txt", publicReadCors);
baseApp.use("/llms-full.txt", publicReadCors);

baseApp.use(
  "/api/projects",
  rateLimitMiddleware("API_RATE_LIMITER", { bucket: "api" })
);
baseApp.use(
  "/api/projects/*",
  rateLimitMiddleware("API_RATE_LIMITER", { bucket: "api" })
);
baseApp.use(
  "/api/archive",
  rateLimitMiddleware("API_RATE_LIMITER", { bucket: "api" })
);
baseApp.use(
  "/api/profile",
  rateLimitMiddleware("API_RATE_LIMITER", { bucket: "api" })
);
baseApp.use(
  "/api/chat",
  rateLimitMiddleware("CHAT_RATE_LIMITER", { bucket: "chat" })
);
baseApp.use(
  "/mcp",
  rateLimitMiddleware("API_RATE_LIMITER", { bucket: "mcp" })
);

const app = baseApp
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
  })
  .route("/api", portfolioRoutes)
  .route("/api", chatRoutes)
  .route("/", mcpRoutes)
  .route("/", discoveryRoutes);

baseApp.doc("/openapi.json", (c) => {
  const apiUrl = (c.env?.API_URL?.trim() || "http://localhost:8787").replace(
    /\/+$/,
    ""
  );
  return {
    openapi: "3.0.0",
    info: {
      title: "Open Studio API",
      version: "1.0.0",
      description:
        "Typed portfolio data, machine discovery, Coquí chat, and Remote MCP API for Jaran Arroyo's Open Studio.",
    },
    servers: [{ url: apiUrl }],
  };
});

export type AppType = typeof app;
export default app;
