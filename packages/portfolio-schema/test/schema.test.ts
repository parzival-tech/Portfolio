import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CANVAS_TOOL_DEFS,
  COQUI_ROUTING_QUESTIONS,
  PORTFOLIO_ARCHIVE,
  PORTFOLIO_CASE_STUDIES,
  PORTFOLIO_PROFILE,
  ProjectCaseStudySchema,
  ProjectSummarySchema,
  V1_PROJECT_IDS,
  getCaseStudyById,
  getProjectSummaries,
  resolveDecisionRouting,
  searchArchive,
} from "../src/index.ts";

describe("portfolio-schema: projects & content", () => {
  it("exposes exactly the 5 v1 canvas projects with 2 deep case studies", () => {
    const summaries = getProjectSummaries();
    expect(summaries.map((p) => p.id)).toEqual([...V1_PROJECT_IDS]);
    expect(summaries).toHaveLength(5);

    const deepIds = summaries.filter((p) => p.depth === "deep").map((p) => p.id);
    expect(deepIds).toEqual(["yunque", "arecibo"]);

    const summaryIds = summaries
      .filter((p) => p.depth === "summary")
      .map((p) => p.id);
    expect(summaryIds).toEqual(["ceiba", "morro", "planning-toolkit"]);
  });

  it("validates every case study and summary strictly against Zod schemas", () => {
    for (const study of PORTFOLIO_CASE_STUDIES) {
      expect(() => ProjectCaseStudySchema.parse(study)).not.toThrow();
      expect(() => ProjectSummarySchema.parse(study)).not.toThrow();
    }

    const yunque = getCaseStudyById("yunque");
    const arecibo = getCaseStudyById("arecibo");
    expect(yunque?.demo?.kind).toBe("yunque-pixel-eval");
    expect(arecibo?.demo?.kind).toBe("arecibo-modes");
    expect(getCaseStudyById("walmart")).toBeNull();
    expect(getCaseStudyById("newspaper-cms")).toBeNull();
  });

  it("supports typed archive querying while v1 archive remains empty", () => {
    expect(PORTFOLIO_ARCHIVE).toEqual([]);
    expect(searchArchive({ category: "research", query: "eval" })).toEqual([]);
  });
});

describe("portfolio-schema: canvas tools & WebMCP budgets", () => {
  it("keeps tool descriptions < 500 chars and parameter descriptions < 150 chars", () => {
    expect(CANVAS_TOOL_DEFS).toHaveLength(4);

    for (const def of CANVAS_TOOL_DEFS) {
      expect(def.annotations.readOnlyHint).toBe(true);
      expect(def.description.length).toBeGreaterThan(10);
      expect(def.description.length).toBeLessThan(500);

      const properties = (def.jsonSchema.properties ?? {}) as Record<
        string,
        { description?: string }
      >;
      for (const [paramName, schema] of Object.entries(properties)) {
        expect(
          schema.description,
          `${def.name}.${paramName} must declare a description`
        ).toBeTruthy();
        expect((schema.description ?? "").length).toBeLessThan(150);
      }

      expect(def.outputJsonSchema.type).toBe("object");
    }
  });
});

describe("portfolio-schema: decision pre-router rules", () => {
  it("declares Clef-compatible noul, choice, and score questions", () => {
    expect(COQUI_ROUTING_QUESTIONS.off_topic_or_abuse.type).toBe("noul");
    expect(COQUI_ROUTING_QUESTIONS.target_surface.type).toBe("choice");
    expect(COQUI_ROUTING_QUESTIONS.complexity.type).toBe("score");
  });

  it("deflects above 0.85 and routes complexity >= 0.8 to primary tier", () => {
    const deflected = resolveDecisionRouting({
      offTopicProbability: 0.91,
      targetSurface: "general",
      complexityScore: 0.2,
    });
    expect(deflected.shouldDeflect).toBe(true);
    expect(deflected.selectedRoute).toBe("dynamic/coqui-fast");

    const boundaryNoDeflect = resolveDecisionRouting({
      offTopicProbability: 0.85,
      targetSurface: "project_case_study",
      complexityScore: 0.8,
    });
    expect(boundaryNoDeflect.shouldDeflect).toBe(false);
    expect(boundaryNoDeflect.selectedRoute).toBe("dynamic/coqui-primary");
  });
});

describe("portfolio-schema: publish-safety & voice guardrails", () => {
  const serializedPublicCorpus = JSON.stringify({
    profile: PORTFOLIO_PROFILE,
    caseStudies: PORTFOLIO_CASE_STUDIES,
    archive: PORTFOLIO_ARCHIVE,
  });

  it("contains zero retired metrics, unconfirmed numbers, or internal URL patterns", () => {
    const forbiddenPatterns: readonly RegExp[] = [
      /\b48-case\b/i,
      /\b4 of 11\b/i,
      /\b23 components\b/i,
      /\b90\+ teams\b/i,
      /\b815\s?px\b/i,
      /\b2\.4M visitors\b/i,
      /\b19\.4M sessions\b/i,
      /\bgo\/[a-z0-9_-]+/i,
      /\b(cl|b|t)\/\d+/i,
      /\/Users\//,
      /\$\d[\d,]*/,
      /\b\d{3}[.-]\d{3}[.-]\d{4}\b/,
      /\b(USPS|IRS|AFWERX)\b/i,
    ];

    for (const pattern of forbiddenPatterns) {
      expect(
        serializedPublicCorpus,
        `Public portfolio content matched forbidden pattern: ${pattern}`
      ).not.toMatch(pattern);
    }
  });

  it("contains zero banned generic buzzwords", () => {
    const bannedVoiceTerms: readonly RegExp[] = [
      /\bpassionate\b/i,
      /\bvisionary\b/i,
      /\bcutting-edge\b/i,
      /\brevolutionize\b/i,
      /\btransformative\b/i,
      /\bseamless\b/i,
      /\bsynergy\b/i,
      /\bleverage\b/i,
      /\b10x\b/i,
      /\brockstar\b/i,
      /\bninja\b/i,
      /\bend-to-end\b/i,
      /\bresults-driven\b/i,
      /\binnovative solutions\b/i,
    ];

    for (const pattern of bannedVoiceTerms) {
      expect(
        serializedPublicCorpus,
        `Public portfolio content matched banned buzzword: ${pattern}`
      ).not.toMatch(pattern);
    }
  });
});

describe("portfolio-schema: generated DESIGN.md CSS tokens", () => {
  it("exports all 96 --studio-* custom properties with rem sizes and em tracking", () => {
    const cssPath = resolve(
      import.meta.dirname,
      "../src/generated/studio-tokens.css"
    );
    const css = readFileSync(cssPath, "utf8");
    const varLines = css
      .split("\n")
      .filter((line) => line.trim().startsWith("--studio-"));

    expect(varLines).toHaveLength(96);
    expect(css).toContain("--studio-colors-canvas: #FAFAFC;");
    expect(css).toContain("--studio-colors-selection: #245CFF;");
    expect(css).toContain("--studio-colors-yunque: #C7F685;");
    expect(css).toContain("--studio-typography-canvas-name-fontSize: 9.375rem;");
    expect(css).toContain(
      "--studio-typography-canvas-name-letterSpacing: -0.046667em;"
    );
  });
});
