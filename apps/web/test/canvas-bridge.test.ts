import { describe, expect, it, vi } from "vitest";
import { createCanvasController } from "../lib/canvas-actions.ts";
import { buildPortfolioJsonLd } from "../lib/json-ld.ts";
import { computeRestScale, stepZoomScale } from "../lib/use-canvas-camera.ts";
import { registerOpenStudioWebMcp } from "../lib/webmcp.ts";

describe("apps/web Phase 4: Unified Canvas Action Controller & WebMCP", () => {
  it("executes all 4 read-only canvas actions through one validated controller", () => {
    let view: "canvas" | "list" = "canvas";
    const setSelectedProjectId = vi.fn();
    const openInspector = vi.fn();
    const focusNode = vi.fn().mockReturnValue(1.25);

    const controller = createCanvasController({
      getView: () => view,
      setView: (next) => {
        view = next;
      },
      setSelectedProjectId,
      openInspector,
      focusNode,
    });

    expect(controller.execute("select_project", { projectId: "yunque" })).toEqual({
      selectedProjectId: "yunque",
      view: "canvas",
    });
    expect(setSelectedProjectId).toHaveBeenCalledWith("yunque");

    expect(controller.execute("switch_view", { view: "list" })).toEqual({
      activeView: "list",
    });
    expect(view).toBe("list");

    expect(
      controller.execute("focus_canvas_node", { nodeId: "arecibo", zoom: 1.25 })
    ).toEqual({
      nodeId: "arecibo",
      appliedZoom: 1.25,
    });
    expect(view).toBe("canvas");

    expect(
      controller.execute("open_inspector", {
        projectId: "arecibo",
        section: "architecture",
      })
    ).toEqual({
      open: true,
      projectId: "arecibo",
      section: "architecture",
    });
    expect(openInspector).toHaveBeenCalledWith("arecibo", "architecture");
  });

  it("registers and cleans up WebMCP tools cleanly when document.modelContext exists", async () => {
    const registered: Array<{
      name: string;
      execute: (input: unknown, ctx: { signal: AbortSignal }) => Promise<unknown>;
      signal?: AbortSignal;
    }> = [];
    const waitForToolsUntil = vi.fn();

    const fakeDoc = {
      modelContext: {
        registerTool: vi.fn(
          (
            tool: {
              name: string;
              execute: (input: unknown, ctx: { signal: AbortSignal }) => Promise<unknown>;
            },
            opts?: { signal?: AbortSignal }
          ) => {
            registered.push({ ...tool, signal: opts?.signal });
            return Promise.resolve();
          }
        ),
        waitForToolsUntil,
      },
    };

    const originalDoc = globalThis.document;
    Object.defineProperty(globalThis, "document", {
      value: fakeDoc,
      configurable: true,
    });

    try {
      const controller = createCanvasController({
        getView: () => "canvas",
        setView: () => {},
        setSelectedProjectId: () => {},
        openInspector: () => {},
        focusNode: () => 1.15,
      });

      const cleanup = registerOpenStudioWebMcp(controller);
      expect(registered.map((t) => t.name)).toEqual([
        "select_project",
        "focus_canvas_node",
        "switch_view",
        "open_inspector",
      ]);
      expect(waitForToolsUntil).toHaveBeenCalledTimes(1);

      const selectTool = registered.find((t) => t.name === "select_project")!;
      const ac = new AbortController();
      const result = await selectTool.execute({ projectId: "yunque" }, { signal: ac.signal });
      expect(result).toEqual({ selectedProjectId: "yunque", view: "canvas" });

      cleanup();
      expect(registered[0]?.signal?.aborted).toBe(true);
    } finally {
      Object.defineProperty(globalThis, "document", {
        value: originalDoc,
        configurable: true,
      });
    }
  });

  it("emits Schema.org JSON-LD graph with Person, WebAPI, and all 5 projects", () => {
    const ld = buildPortfolioJsonLd({
      siteUrl: "https://openstudio.example",
      apiUrl: "https://api.openstudio.example",
    }) as { "@graph": Array<{ "@type": string }> };

    const types = ld["@graph"].map((n) => n["@type"]);
    expect(types).toContain("Person");
    expect(types).toContain("WebSite");
    expect(types).toContain("WebAPI");
    expect(types.filter((t) => t === "CreativeWork")).toHaveLength(5);
  });

  it("computes resting desktop canvas scale cleanly and clamps rapid zoom steps", () => {
    expect(computeRestScale(1520, 806)).toBe(1);
    expect(computeRestScale(1280, 731)).toBe(0.85);
    expect(computeRestScale(1024, 700)).toBe(0.72);
    expect(computeRestScale(0, 0)).toBe(1);

    let scale = 1;
    for (let i = 0; i < 10; i += 1) {
      scale = stepZoomScale(scale, 0.15);
    }
    expect(scale).toBe(2);

    for (let i = 0; i < 15; i += 1) {
      scale = stepZoomScale(scale, -0.15);
    }
    expect(scale).toBe(0.5);
    expect(stepZoomScale(1, 0.15)).toBe(1.15);
  });
});
