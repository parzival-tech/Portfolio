import { describe, expect, it } from "vitest";
import app from "../src/index.ts";

describe("apps/api Phase 1 scaffold", () => {
  it("responds to GET /health with published project count from portfolio-schema", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      status: string;
      service: string;
      publishedProjects: number;
    };
    expect(body).toEqual({
      status: "ok",
      service: "open-studio-api",
      publishedProjects: 5,
    });
  });
});
