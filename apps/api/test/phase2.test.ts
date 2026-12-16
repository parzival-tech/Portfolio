import { hc } from "hono/client";
import { describe, expect, it } from "vitest";
import app, { type AppType } from "../src/index.ts";
import { strictOriginMiddleware } from "../src/middleware/origin.ts";
import { Hono } from "hono";

function createTestEnv(overrides?: Partial<ApiEnv>): ApiEnv {
  return {
    AI_GATEWAY_ID: "open-studio-gw",
    SITE_URL: "https://openstudio.example",
    API_URL: "https://api.openstudio.example",
    ALLOWED_ORIGINS: "https://openstudio.example,http://localhost:3000",
    ALLOWED_HOSTNAMES: "api.openstudio.example,localhost",
    AI: {} as Ai,
    CHAT_RATE_LIMITER: {
      limit: async () => ({ success: true }),
    } as RateLimit,
    API_RATE_LIMITER: {
      limit: async () => ({ success: true }),
    } as RateLimit,
    ...overrides,
  };
}

describe("apps/api Phase 2: REST portfolio routes", () => {
  it("lists all 5 published projects via GET /api/projects", async () => {
    const res = await app.request("/api/projects", undefined, createTestEnv());
    expect(res.status).toBe(200);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");

    const body = (await res.json()) as {
      count: number;
      projects: Array<{ id: string; depth: string }>;
    };
    expect(body.count).toBe(5);
    expect(body.projects.map((p) => p.id)).toEqual([
      "yunque",
      "arecibo",
      "ceiba",
      "morro",
      "planning-toolkit",
    ]);
  });

  it("returns deep case study with demo fixture for yunque and arecibo", async () => {
    const yunqueRes = await app.request(
      "/api/projects/yunque",
      undefined,
      createTestEnv()
    );
    expect(yunqueRes.status).toBe(200);
    const yunque = (await yunqueRes.json()) as {
      id: string;
      demo: { kind: string } | null;
      sections: unknown[];
    };
    expect(yunque.id).toBe("yunque");
    expect(yunque.demo?.kind).toBe("yunque-pixel-eval");
    expect(yunque.sections.length).toBeGreaterThanOrEqual(4);

    const areciboRes = await app.request(
      "/api/projects/arecibo",
      undefined,
      createTestEnv()
    );
    expect(areciboRes.status).toBe(200);
    const arecibo = (await areciboRes.json()) as {
      id: string;
      demo: { kind: string } | null;
    };
    expect(arecibo.demo?.kind).toBe("arecibo-modes");
  });

  it("returns 404 for v1.1 deferred project IDs and 400 for invalid IDs", async () => {
    const deferredRes = await app.request(
      "/api/projects/walmart",
      undefined,
      createTestEnv()
    );
    expect(deferredRes.status).toBe(404);

    const invalidRes = await app.request(
      "/api/projects/does-not-exist",
      undefined,
      createTestEnv()
    );
    expect(invalidRes.status).toBe(400);
  });

  it("serves profile and filterable archive endpoints", async () => {
    const profileRes = await app.request(
      "/api/profile",
      undefined,
      createTestEnv()
    );
    expect(profileRes.status).toBe(200);
    const profile = (await profileRes.json()) as { name: string };
    expect(profile.name).toBe("Jaran Arroyo");

    const archiveRes = await app.request(
      "/api/archive?category=research&q=eval",
      undefined,
      createTestEnv()
    );
    expect(archiveRes.status).toBe(200);
    const archive = (await archiveRes.json()) as { count: number; items: unknown[] };
    expect(archive).toEqual({ count: 0, items: [] });
  });

  it("resolves end-to-end typed RPC via hono/client", async () => {
    const env = createTestEnv();
    const client = hc<AppType>("http://localhost:8787", {
      fetch: (input: RequestInfo | URL, init?: RequestInit) =>
        app.request(input, init, env),
    });

    const projectsRes = await client.api.projects.$get();
    expect(projectsRes.status).toBe(200);
    const projectsData = await projectsRes.json();
    expect(projectsData.count).toBe(5);

    const detailRes = await client.api.projects[":id"].$get({
      param: { id: "yunque" },
    });
    expect(detailRes.status).toBe(200);
    const detailData = await detailRes.json();
    expect("title" in detailData && detailData.title).toBe("Yunque");
  });
});

describe("apps/api Phase 2: discovery endpoints", () => {
  it("generates a valid OpenAPI 3.0 spec at GET /openapi.json", async () => {
    const res = await app.request("/openapi.json", undefined, createTestEnv());
    expect(res.status).toBe(200);

    const doc = (await res.json()) as {
      openapi: string;
      info: { title: string };
      servers: Array<{ url: string }>;
      paths: Record<string, unknown>;
    };
    expect(doc.openapi).toBe("3.0.0");
    expect(doc.info.title).toBe("Open Studio API");
    expect(doc.servers[0]?.url).toBe("https://api.openstudio.example");
    expect(doc.paths).toHaveProperty("/health");
    expect(doc.paths).toHaveProperty("/api/projects");
    expect(doc.paths).toHaveProperty("/api/projects/{id}");
    expect(doc.paths).toHaveProperty("/api/archive");
    expect(doc.paths).toHaveProperty("/api/profile");
  });

  it("generates /llms.txt and /llms-full.txt dynamically with canonical URLs", async () => {
    const env = createTestEnv();
    const llmsRes = await app.request("/llms.txt", undefined, env);
    expect(llmsRes.status).toBe(200);
    expect(llmsRes.headers.get("Content-Type")).toContain("text/markdown");

    const llmsText = await llmsRes.text();
    expect(llmsText).toContain("# Jaran Arroyo — Open Studio");
    expect(llmsText).toContain("https://openstudio.example/projects/yunque");
    expect(llmsText).toContain("https://api.openstudio.example/mcp");
    expect(llmsText).toContain("https://api.openstudio.example/openapi.json");

    const fullRes = await app.request("/llms-full.txt", undefined, env);
    expect(fullRes.status).toBe(200);
    const fullText = await fullRes.text();
    expect(fullText).toContain("105 of ~120");
    expect(fullText).toContain("40+");
    expect(fullText).toContain("Converge Sports");
    expect(fullText).toContain("Lockheed Martin Space");
    expect(fullText).not.toMatch(/\b(48-case|4 of 11|23 components|USPS|IRS)\b/i);
  });
});

describe("apps/api Phase 2: security & rate limiting middleware", () => {
  it("returns 429 with Retry-After when API_RATE_LIMITER denies a request", async () => {
    const throttledEnv = createTestEnv({
      API_RATE_LIMITER: {
        limit: async () => ({ success: false }),
      } as RateLimit,
    });

    const res = await app.request("/api/projects", undefined, throttledEnv);
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("60");
  });

  it("enforces strict Origin allowlist for spend-bearing routes", async () => {
    const guarded = new Hono<{ Bindings: ApiEnv }>()
      .use("/api/chat", strictOriginMiddleware)
      .post("/api/chat", (c) => c.json({ ok: true }));

    const env = createTestEnv();

    const allowed = await guarded.request(
      "/api/chat",
      {
        method: "POST",
        headers: { Origin: "https://openstudio.example" },
      },
      env
    );
    expect(allowed.status).toBe(200);
    expect(allowed.headers.get("Access-Control-Allow-Origin")).toBe(
      "https://openstudio.example"
    );

    const blocked = await guarded.request(
      "/api/chat",
      {
        method: "POST",
        headers: { Origin: "https://evil.example" },
      },
      env
    );
    expect(blocked.status).toBe(403);
  });
});
