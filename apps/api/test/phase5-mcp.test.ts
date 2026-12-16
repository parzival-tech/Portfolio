import { describe, expect, it } from "vitest";
import app from "../src/index.ts";

function createTestEnv(overrides?: Partial<ApiEnv>): ApiEnv {
  return {
    AI_GATEWAY_ID: "open-studio-gw",
    SITE_URL: "https://openstudio.example",
    API_URL: "https://api.openstudio.example",
    ALLOWED_ORIGINS: "https://openstudio.example,http://localhost:3000",
    ALLOWED_HOSTNAMES: "api.openstudio.example,localhost,127.0.0.1",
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

const MCP_HEADERS = {
  Host: "api.openstudio.example",
  "Content-Type": "application/json",
  Accept: "application/json, text/event-stream",
};

async function parseMcpResponse(res: Response): Promise<Record<string, unknown>> {
  const ct = res.headers.get("content-type") ?? "";
  const raw = await res.text();
  if (ct.includes("application/json")) {
    return JSON.parse(raw) as Record<string, unknown>;
  }
  // Streamable HTTP SSE format (`data: {...}\n\n`)
  const dataLine = raw
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.startsWith("data:"));
  if (!dataLine) {
    throw new Error(`Expected JSON or SSE data line, received: ${raw}`);
  }
  return JSON.parse(dataLine.slice("data:".length).trim()) as Record<string, unknown>;
}

describe("apps/api Phase 5: Stateless Remote MCP (/mcp)", () => {
  it("handles MCP initialize and lists all 4 read-only portfolio tools", async () => {
    const env = createTestEnv();

    const initRes = await app.request(
      "https://api.openstudio.example/mcp",
      {
        method: "POST",
        headers: MCP_HEADERS,
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-11-25",
            capabilities: {},
            clientInfo: { name: "vitest-mcp-client", version: "1.0.0" },
          },
        }),
      },
      env
    );
    expect(initRes.status).toBe(200);
    const initJson = await parseMcpResponse(initRes);
    const initResult = initJson.result as {
      serverInfo?: { name?: string };
      capabilities?: { tools?: unknown };
    };
    expect(initResult.serverInfo?.name).toBe("open-studio-portfolio");
    expect(initResult.capabilities?.tools).toBeDefined();

    const listRes = await app.request(
      "https://api.openstudio.example/mcp",
      {
        method: "POST",
        headers: {
          ...MCP_HEADERS,
          "MCP-Protocol-Version": "2025-11-25",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 2,
          method: "tools/list",
          params: {},
        }),
      },
      env
    );
    expect(listRes.status).toBe(200);
    const listJson = await parseMcpResponse(listRes);
    const tools = (
      listJson.result as {
        tools: Array<{ name: string; annotations?: { readOnlyHint?: boolean } }>;
      }
    ).tools;

    expect(tools.map((t) => t.name).sort()).toEqual([
      "get_profile",
      "get_project_case_study",
      "list_projects",
      "search_work_archive",
    ]);
    for (const tool of tools) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
    }
  });

  it("executes list_projects, get_project_case_study, search_work_archive, and get_profile", async () => {
    const env = createTestEnv();

    // 1. list_projects
    const projectsRes = await app.request(
      "https://api.openstudio.example/mcp",
      {
        method: "POST",
        headers: { ...MCP_HEADERS, "MCP-Protocol-Version": "2025-11-25" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 3,
          method: "tools/call",
          params: { name: "list_projects", arguments: {} },
        }),
      },
      env
    );
    expect(projectsRes.status).toBe(200);
    const projectsJson = await parseMcpResponse(projectsRes);
    const projectsContent = (
      projectsJson.result as { content: Array<{ text: string }> }
    ).content[0]?.text;
    const projectsParsed = JSON.parse(projectsContent ?? "{}") as { count: number };
    expect(projectsParsed.count).toBe(5);

    // 2. get_project_case_study (published yunque)
    const yunqueRes = await app.request(
      "https://api.openstudio.example/mcp",
      {
        method: "POST",
        headers: { ...MCP_HEADERS, "MCP-Protocol-Version": "2025-11-25" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 4,
          method: "tools/call",
          params: {
            name: "get_project_case_study",
            arguments: { projectId: "yunque" },
          },
        }),
      },
      env
    );
    expect(yunqueRes.status).toBe(200);
    const yunqueJson = await parseMcpResponse(yunqueRes);
    const yunqueText = (
      yunqueJson.result as { content: Array<{ text: string }> }
    ).content[0]?.text;
    expect(yunqueText).toContain("Google");
    expect(yunqueText).toContain("105 of ~120");

    // 3. get_project_case_study (deferred v1.1 walmart)
    const deferredRes = await app.request(
      "https://api.openstudio.example/mcp",
      {
        method: "POST",
        headers: { ...MCP_HEADERS, "MCP-Protocol-Version": "2025-11-25" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 5,
          method: "tools/call",
          params: {
            name: "get_project_case_study",
            arguments: { projectId: "walmart" },
          },
        }),
      },
      env
    );
    expect(deferredRes.status).toBe(200);
    const deferredJson = await parseMcpResponse(deferredRes);
    const deferredText = (
      deferredJson.result as { content: Array<{ text: string }> }
    ).content[0]?.text;
    expect(deferredText).toContain('"publishedInV1": false');

    // 4. search_work_archive (schema-ready v1.1 registry returns valid empty envelope + guidance)
    const archiveRes = await app.request(
      "https://api.openstudio.example/mcp",
      {
        method: "POST",
        headers: { ...MCP_HEADERS, "MCP-Protocol-Version": "2025-11-25" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 6,
          method: "tools/call",
          params: {
            name: "search_work_archive",
            arguments: { category: "client-work", query: "Google" },
          },
        }),
      },
      env
    );
    expect(archiveRes.status).toBe(200);
    const archiveJson = await parseMcpResponse(archiveRes);
    const archiveText = (
      archiveJson.result as { content: Array<{ text: string }> }
    ).content[0]?.text;
    const archiveParsed = JSON.parse(archiveText ?? "{}") as {
      items: unknown[];
      count: number;
    };
    expect(archiveParsed.count).toBe(0);
    expect(archiveParsed.items).toEqual([]);

    // 5. get_profile
    const profileRes = await app.request(
      "https://api.openstudio.example/mcp",
      {
        method: "POST",
        headers: { ...MCP_HEADERS, "MCP-Protocol-Version": "2025-11-25" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 7,
          method: "tools/call",
          params: { name: "get_profile", arguments: {} },
        }),
      },
      env
    );
    expect(profileRes.status).toBe(200);
    const profileJson = await parseMcpResponse(profileRes);
    const profileText = (
      profileJson.result as { content: Array<{ text: string }> }
    ).content[0]?.text;
    expect(profileText).toContain("Jaran Arroyo");
    expect(profileText).toContain("Lockheed Martin Space");
    expect(profileText).toContain("jaranarroyo@gmail.com");
  });

  it("blocks disallowed Host headers (DNS rebinding) and enforces API_RATE_LIMITER on /mcp", async () => {
    const env = createTestEnv();

    const evilHost = await app.request(
      "https://api.openstudio.example/mcp",
      {
        method: "POST",
        headers: {
          ...MCP_HEADERS,
          Host: "evil-rebind.example",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 8,
          method: "tools/list",
          params: {},
        }),
      },
      env
    );
    expect(evilHost.status).toBe(403);

    const throttled = await app.request(
      "https://api.openstudio.example/mcp",
      {
        method: "POST",
        headers: MCP_HEADERS,
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 9,
          method: "tools/list",
          params: {},
        }),
      },
      createTestEnv({
        API_RATE_LIMITER: {
          limit: async () => ({ success: false }),
        } as RateLimit,
      })
    );
    expect(throttled.status).toBe(429);
    expect(throttled.headers.get("Retry-After")).toBe("60");
  });
});
