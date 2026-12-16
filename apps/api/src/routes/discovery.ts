/// <reference path="../../worker-configuration.d.ts" />
import { Hono } from "hono";
import {
  PORTFOLIO_ARCHIVE,
  PORTFOLIO_PROFILE,
  getPublishedCaseStudies,
} from "@open-studio/portfolio-schema";

function normalizeBaseUrl(url: string | undefined, fallback: string): string {
  return (url?.trim() || fallback).replace(/\/+$/, "");
}

export function renderLlmsTxt(options: {
  siteUrl: string;
  apiUrl: string;
}): string {
  const { siteUrl, apiUrl } = options;
  const projects = getPublishedCaseStudies();

  const projectLines = projects.map((project) => {
    const depthTag = project.depth === "deep" ? "Deep case study + demo" : "Summary";
    return `- [${project.title} (${project.eyebrow})](${siteUrl}/projects/${project.id}): ${project.oneLiner} (${depthTag})`;
  });

  return [
    `# ${PORTFOLIO_PROFILE.name} — Open Studio`,
    "",
    `> ${PORTFOLIO_PROFILE.headline} ${PORTFOLIO_PROFILE.subhead}`,
    "",
    `Location: ${PORTFOLIO_PROFILE.location}`,
    `Role: ${PORTFOLIO_PROFILE.roleLabel}`,
    `Contact: ${PORTFOLIO_PROFILE.contact.email} · ${PORTFOLIO_PROFILE.contact.linkedinUrl}`,
    "",
    "## Selected Projects",
    "",
    ...projectLines,
    "",
    "## API & Agent Interfaces",
    "",
    `- [Full Markdown Dossier](${apiUrl}/llms-full.txt): Complete text of all published case studies, engineering pedigree, and design principles.`,
    `- [OpenAPI 3.0 Spec](${apiUrl}/openapi.json): Machine-readable REST schema for projects, profile, and archive endpoints.`,
    `- [REST Projects Index](${apiUrl}/api/projects): JSON list of published Open Studio projects.`,
    `- [REST Profile](${apiUrl}/api/profile): JSON bio, experience, education, and stack.`,
    `- [Remote MCP Server](${apiUrl}/mcp): Stateless Streamable HTTP Model Context Protocol server exposing \`list_projects\`, \`get_project_case_study\`, \`search_work_archive\`, and \`get_profile\`.`,
    "",
    "## Client Note",
    "",
    "Client engagements use Puerto Rican place names (Yunque, Arecibo, Ceiba, Morro); independent builds keep their own names (Planning toolkit).",
    "",
  ].join("\n");
}

export function renderLlmsFullTxt(options: {
  siteUrl: string;
  apiUrl: string;
}): string {
  const { siteUrl, apiUrl } = options;
  const projects = getPublishedCaseStudies();

  const lines: string[] = [
    `# ${PORTFOLIO_PROFILE.name} — Open Studio (Full Dossier)`,
    "",
    `> ${PORTFOLIO_PROFILE.headline}`,
    "",
    PORTFOLIO_PROFILE.subhead,
    "",
    `- **Location:** ${PORTFOLIO_PROFILE.location}`,
    `- **Role:** ${PORTFOLIO_PROFILE.roleLabel}`,
    `- **Website:** ${siteUrl}`,
    `- **API Base:** ${apiUrl}`,
    `- **Remote MCP Endpoint:** ${apiUrl}/mcp (Streamable HTTP, read-only)`,
    `- **OpenAPI Spec:** ${apiUrl}/openapi.json`,
    `- **Email:** ${PORTFOLIO_PROFILE.contact.email}`,
    `- **LinkedIn:** ${PORTFOLIO_PROFILE.contact.linkedinUrl}`,
    "",
    "## Engineering Pedigree",
    "",
    `_${PORTFOLIO_PROFILE.pedigreeCaption}_`,
    "",
    ...PORTFOLIO_PROFILE.pedigree.map(
      (stop) => `- **${stop.organization} (${stop.timeframe}):** ${stop.summary}`
    ),
    "",
    `- **Recognition:** ${PORTFOLIO_PROFILE.recognition}`,
    "",
    "## Experience & Education",
    "",
    ...PORTFOLIO_PROFILE.experience.map(
      (item) =>
        `- **${item.organization}** — ${item.role} (${item.timeframe})${item.note ? ` · ${item.note}` : ""}`
    ),
    ...PORTFOLIO_PROFILE.education.map(
      (edu) => `- **${edu.institution}** — ${edu.credential}`
    ),
    `- **Selective Training:** ${PORTFOLIO_PROFILE.training.join(" · ")}`,
    `- **Core Stack:** ${PORTFOLIO_PROFILE.stack.join(", ")}`,
    `- **Languages:** ${PORTFOLIO_PROFILE.languages.join(", ")}`,
    "",
    "## Published Projects",
    "",
  ];

  for (const project of projects) {
    lines.push(
      `### ${project.index} · ${project.title} (${project.eyebrow})`,
      "",
      `- **Canonical URL:** ${siteUrl}/projects/${project.id}`,
      `- **API URL:** ${apiUrl}/api/projects/${project.id}`,
      `- **Role:** ${project.role}`,
      `- **Category:** ${project.category}`,
      `- **Format:** ${project.depth === "deep" ? "Deep case study + interactive demo" : "Concise summary"}`,
      `- **One-liner:** ${project.oneLiner}`,
      "",
      project.summary,
      "",
      "**Key Metrics:**",
      ...project.metrics.map((m) => `- **${m.value}** — ${m.label}`),
      ""
    );

    for (const section of project.sections) {
      lines.push(`#### ${section.heading}`, "", section.body, "");
      if (section.highlights.length > 0) {
        lines.push(...section.highlights.map((h) => `- ${h}`), "");
      }
    }
  }

  if (PORTFOLIO_ARCHIVE.length > 0) {
    lines.push("## Work Archive", "");
    for (const item of PORTFOLIO_ARCHIVE) {
      lines.push(
        `- **${item.title}** (${item.organization}, ${item.timeframe}, ${item.category}): ${item.summary}`
      );
    }
    lines.push("");
  }

  lines.push(
    "## Open Studio Design Principles",
    "",
    "- Visitors explore the same canonical project records on a spatial DOM canvas or in a keyboard-first Layers list + inspector.",
    "- Built on `@base-ui/react`, 96 `--studio-*` CSS custom properties generated from `DESIGN.md`, variable `Inter` + `Geist Mono`, 44px minimum touch targets, and `prefers-reduced-motion` compliance.",
    "- Coquí answers questions grounded strictly in cleared portfolio facts and actuates the canvas client-side through shared read-only actions mirrored to WebMCP (`document.modelContext`).",
    ""
  );

  return lines.join("\n");
}

export const discoveryRoutes = new Hono<{ Bindings: ApiEnv }>()
  .get("/llms.txt", (c) => {
    const siteUrl = normalizeBaseUrl(c.env?.SITE_URL, "http://localhost:3000");
    const apiUrl = normalizeBaseUrl(c.env?.API_URL, "http://localhost:8787");
    return c.text(renderLlmsTxt({ siteUrl, apiUrl }), 200, {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    });
  })
  .get("/llms-full.txt", (c) => {
    const siteUrl = normalizeBaseUrl(c.env?.SITE_URL, "http://localhost:3000");
    const apiUrl = normalizeBaseUrl(c.env?.API_URL, "http://localhost:8787");
    return c.text(renderLlmsFullTxt({ siteUrl, apiUrl }), 200, {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    });
  });
