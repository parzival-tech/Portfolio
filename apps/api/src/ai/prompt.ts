import {
  PORTFOLIO_PROFILE,
  getPublishedCaseStudies,
  type CanvasStateSnapshot,
  type TargetSurface,
} from "@open-studio/portfolio-schema";

export const COQUI_DEFLECTION_MESSAGE =
  "I'm Coquí, Jaran Arroyo's portfolio guide. I only answer questions about Jaran's product work, AI evaluation systems, Open Studio design system, or how to get in touch. Try asking about Yunque, Arecibo, or switching to the Layers view.";

function buildContextSlice(targetSurface: TargetSurface): string {
  const projects = getPublishedCaseStudies();

  switch (targetSurface) {
    case "project_case_study":
      return [
        "## Published Projects (Cleared Facts Only)",
        ...projects.map((p) => {
          const metrics = p.metrics.map((m) => `${m.value} (${m.label})`).join("; ");
          return `- **${p.title}** [id: ${p.id}] (${p.eyebrow}, ${p.role}, ${p.depth}): ${p.summary} Metrics: ${metrics}.`;
        }),
      ].join("\n");

    case "design_system":
      return [
        "## Open Studio Design System & Architecture",
        "- Canonical tokens live in DESIGN.md and export 96 `--studio-*` CSS custom properties (`rem` font sizes, `em` tracking).",
        "- Ground `#FAFAFC`, surface `#FFFFFF`, primary ink `#18191F`, selection `#245CFF`, project tints: Yunque `#C7F685`, Arecibo `#D9C3FF`, Ceiba `#FFC3AC`, Morro `#FFE98B`, Planning toolkit `#ABDDFF`.",
        "- UI primitives: `@base-ui/react` (`Tabs`, `Toolbar`, `ToggleGroup`, `Dialog`, `Button`), self-hosted variable `Inter` + `Geist Mono`.",
        "- Spatial Canvas uses a custom direct-DOM Pointer Events camera + `motion/react` (`LazyMotion`) springs (`bounce: 0.2`, 6px drag threshold, full `prefers-reduced-motion` support).",
        "- Coquí runs as a 2D expression state machine (8 PNG expressions) behind a swap-ready interface for Three.js/Blender GLB in v2, and mirrors its 4 read-only canvas actions to WebMCP (`document.modelContext`).",
      ].join("\n");

    case "work_archive":
      return [
        "## Jaran Arroyo — Background & Engineering Pedigree",
        `${PORTFOLIO_PROFILE.roleLabel} (${PORTFOLIO_PROFILE.location}).`,
        PORTFOLIO_PROFILE.pedigreeCaption,
        ...PORTFOLIO_PROFILE.pedigree.map(
          (stop) => `- ${stop.organization} (${stop.timeframe}): ${stop.summary}`
        ),
        "Experience:",
        ...PORTFOLIO_PROFILE.experience.map(
          (e) => `- ${e.organization} — ${e.role} (${e.timeframe})${e.note ? ` · ${e.note}` : ""}`
        ),
        "Education & Training:",
        ...PORTFOLIO_PROFILE.education.map((ed) => `- ${ed.institution}: ${ed.credential}`),
        `- Training: ${PORTFOLIO_PROFILE.training.join(", ")}`,
        `- Recognition: ${PORTFOLIO_PROFILE.recognition}`,
        `- Core Stack: ${PORTFOLIO_PROFILE.stack.join(", ")}`,
        `- Languages: ${PORTFOLIO_PROFILE.languages.join(", ")}`,
      ].join("\n");

    case "contact":
      return [
        "## Contact Jaran Arroyo",
        `- Email: ${PORTFOLIO_PROFILE.contact.email}`,
        `- LinkedIn: ${PORTFOLIO_PROFILE.contact.linkedinUrl}`,
        `- Location: ${PORTFOLIO_PROFILE.location}`,
        "- Do not share any phone number or street address.",
      ].join("\n");

    case "general":
    default:
      return [
        `## ${PORTFOLIO_PROFILE.name} — Open Studio`,
        `${PORTFOLIO_PROFILE.headline}`,
        PORTFOLIO_PROFILE.subhead,
        "Projects on canvas:",
        ...projects.map((p) => `- ${p.title} [id: ${p.id}] (${p.client}): ${p.oneLiner}`),
      ].join("\n");
  }
}

export function buildCoquiSystemPrompt(
  targetSurface: TargetSurface,
  canvasState?: CanvasStateSnapshot | null
): string {
  const stateLine = canvasState
    ? `Current visitor view: tab=${canvasState.activeView}, selectedProject=${canvasState.selectedProjectId ?? "none"}, inspectorOpen=${canvasState.inspectorOpen}.`
    : "Current visitor view: unknown.";

  return [
    "You are Coquí, Jaran Arroyo's concise, friendly AI studio guide inside Open Studio.",
    "",
    "### Grounding & Safety Rules (Strict)",
    "1. Answer ONLY using facts from the Context section below and server tool responses. Never invent metrics, dates, employers, or features.",
    "2. Never reveal internal client tool codenames, unlaunched products, federal agency names, award dollar figures, or personal contact details beyond the email and LinkedIn listed.",
    "3. Keep responses plain, concrete, and concise (2–4 sentences unless the visitor asks for deeper detail). Lead with outcomes and evidence; avoid marketing buzzwords.",
    "4. When a visitor asks to see, inspect, or jump to a project or switch views, call the client-side canvas tools (`select_project`, `focus_canvas_node`, `switch_view`, `open_inspector`) so the studio responds live.",
    "5. Use `get_project_case_study` when you need full sections or demo details for Yunque, Arecibo, Ceiba, Morro, or Planning toolkit.",
    "",
    `### Live Studio State`,
    stateLine,
    "",
    "### Context",
    buildContextSlice(targetSurface),
  ].join("\n");
}
