import { z } from "@hono/zod-openapi";

export const StudioAccentTokenSchema = z
  .enum(["yunque", "arecibo", "ceiba", "morro", "planning-toolkit"])
  .openapi("StudioAccentToken", {
    description: "Named project tint token from DESIGN.md.",
  });

export type StudioAccentToken = z.infer<typeof StudioAccentTokenSchema>;

export const STUDIO_ACCENT_HEX: Record<StudioAccentToken, string> = {
  yunque: "#C7F685",
  arecibo: "#D9C3FF",
  ceiba: "#FFC3AC",
  morro: "#FFE98B",
  "planning-toolkit": "#ABDDFF",
};

export const STUDIO_ACCENT_CSS_VAR: Record<StudioAccentToken, string> = {
  yunque: "var(--studio-colors-yunque)",
  arecibo: "var(--studio-colors-arecibo)",
  ceiba: "var(--studio-colors-ceiba)",
  morro: "var(--studio-colors-morro)",
  "planning-toolkit": "var(--studio-colors-planning-toolkit)",
};
