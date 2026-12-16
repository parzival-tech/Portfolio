import { z } from "@hono/zod-openapi";
import { StudioAccentTokenSchema } from "./tokens.ts";

/**
 * Full 7-project enum kept ready for v1.1 expansion (`newspaper-cms`, `walmart`).
 * Active v1 projects are narrowed by `V1ProjectIdSchema`.
 */
export const ProjectIdSchema = z
  .enum([
    "yunque",
    "arecibo",
    "ceiba",
    "morro",
    "planning-toolkit",
    "newspaper-cms",
    "walmart",
  ])
  .openapi("ProjectId", {
    description: "Canonical portfolio project identifier.",
  });

export type ProjectId = z.infer<typeof ProjectIdSchema>;

export const V1ProjectIdSchema = z
  .enum(["yunque", "arecibo", "ceiba", "morro", "planning-toolkit"])
  .openapi("V1ProjectId", {
    description: "Active v1 canvas project identifier.",
  });

export type V1ProjectId = z.infer<typeof V1ProjectIdSchema>;

export const ProjectDepthSchema = z
  .enum(["deep", "summary", "deferred"])
  .openapi("ProjectDepth", {
    description: "Whether the project ships as a deep interactive case study, concise summary, or v1.1 placeholder.",
  });

export type ProjectDepth = z.infer<typeof ProjectDepthSchema>;

export const ProjectMetricSchema = z
  .object({
    value: z.string().min(1).max(32),
    label: z.string().min(1).max(100),
  })
  .openapi("ProjectMetric");

export type ProjectMetric = z.infer<typeof ProjectMetricSchema>;

export const CanvasPositionSchema = z
  .object({
    x: z.number(),
    y: z.number(),
    width: z.number().positive(),
    height: z.number().positive(),
    rotation: z.number().min(-15).max(15).default(0),
    defaultZoom: z.number().min(0.5).max(2.5).default(1),
  })
  .openapi("CanvasPosition");

export type CanvasPosition = z.infer<typeof CanvasPositionSchema>;

export const ProjectSummarySchema = z
  .object({
    id: ProjectIdSchema,
    index: z.string().regex(/^\d{2}$/),
    title: z.string().min(1).max(60),
    codename: z.string().min(1).max(60).nullable(),
    client: z.string().min(1).max(80),
    employer: z.string().min(1).max(80).nullable(),
    eyebrow: z.string().min(1).max(120),
    role: z.string().min(1).max(80),
    category: z.string().min(1).max(80),
    oneLiner: z.string().min(1).max(180),
    summary: z.string().min(1).max(420),
    depth: ProjectDepthSchema,
    publishedInV1: z.boolean(),
    metrics: z.array(ProjectMetricSchema).min(1).max(6),
    canvasPosition: CanvasPositionSchema,
    accentToken: StudioAccentTokenSchema,
    thumbnailUrl: z.string().min(1),
    primaryActionLabel: z.string().min(1).max(40),
    tags: z.array(z.string().min(1).max(40)).min(1).max(8),
  })
  .openapi("ProjectSummary");

export type ProjectSummary = z.infer<typeof ProjectSummarySchema>;

export const CaseStudySectionKindSchema = z
  .enum(["overview", "problem", "evidence", "architecture", "diff", "outcome"])
  .openapi("CaseStudySectionKind");

export type CaseStudySectionKind = z.infer<typeof CaseStudySectionKindSchema>;

export const CaseStudySectionSchema = z
  .object({
    id: CaseStudySectionKindSchema,
    heading: z.string().min(1).max(100),
    body: z.string().min(1).max(1200),
    highlights: z.array(z.string().min(1).max(240)).max(6).default([]),
  })
  .openapi("CaseStudySection");

export type CaseStudySection = z.infer<typeof CaseStudySectionSchema>;

export const ProjectLinkSchema = z
  .object({
    label: z.string().min(1).max(80),
    href: z.string().min(1),
  })
  .openapi("ProjectLink");

export const ProjectArtifactSchema = z
  .object({
    id: z.string().min(1).max(60),
    title: z.string().min(1).max(100),
    kind: z.enum(["demo", "diagram", "metric", "note"]),
    caption: z.string().min(1).max(260),
  })
  .openapi("ProjectArtifact");

export const YunqueDemoFixtureSchema = z
  .object({
    kind: z.literal("yunque-pixel-eval"),
    sampleDataDisclaimer: z.string().min(1),
    beforeHeightPx: z.number().int().positive(),
    targetHeightPx: z.number().int().positive(),
    deltaPx: z.number().int().positive(),
    magnification: z.number().int().positive(),
    designerNote: z.string().min(1),
    agentVerification: z.string().min(1),
  })
  .openapi("YunqueDemoFixture");

export const AreciboDemoFixtureSchema = z
  .object({
    kind: z.literal("arecibo-modes"),
    sampleDataDisclaimer: z.string().min(1),
    question: z.string().min(1),
    sources: z.array(z.string().min(1)).min(1),
    executiveHeadline: z.string().min(1),
    analystSql: z.string().min(1),
    sqlGuardrailLabel: z.string().min(1),
    reviewGates: z
      .array(
        z.object({
          step: z.string().min(1),
          title: z.string().min(1),
          detail: z.string().min(1),
        })
      )
      .min(2),
    segments: z
      .array(
        z.object({
          name: z.string().min(1),
          renewalIndex: z.number().int().min(0).max(100),
        })
      )
      .min(3),
    caveat: z.string().min(1),
  })
  .openapi("AreciboDemoFixture");

export const ProjectDemoFixtureSchema = z
  .discriminatedUnion("kind", [YunqueDemoFixtureSchema, AreciboDemoFixtureSchema])
  .openapi("ProjectDemoFixture");

export type ProjectDemoFixture = z.infer<typeof ProjectDemoFixtureSchema>;

export const ProjectCaseStudySchema = ProjectSummarySchema.extend({
  sections: z.array(CaseStudySectionSchema).min(1),
  demo: ProjectDemoFixtureSchema.nullable().default(null),
  links: z.array(ProjectLinkSchema).default([]),
  artifacts: z.array(ProjectArtifactSchema).default([]),
}).openapi("ProjectCaseStudy");

export type ProjectCaseStudy = z.infer<typeof ProjectCaseStudySchema>;

export const ArchiveCategorySchema = z
  .enum(["client-work", "research", "teaching"])
  .openapi("ArchiveCategory", {
    description: "Work archive category.",
  });

export type ArchiveCategory = z.infer<typeof ArchiveCategorySchema>;

export const ArchiveItemSchema = z
  .object({
    id: z.string().min(1).max(80),
    category: ArchiveCategorySchema,
    title: z.string().min(1).max(120),
    organization: z.string().min(1).max(100),
    timeframe: z.string().min(1).max(40),
    summary: z.string().min(1).max(320),
    tags: z.array(z.string().min(1).max(40)).max(6),
    url: z.string().url().nullable().default(null),
  })
  .openapi("ArchiveItem");

export type ArchiveItem = z.infer<typeof ArchiveItemSchema>;
