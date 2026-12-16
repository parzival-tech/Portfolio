import {
  ProjectCaseStudySchema,
  ProjectSummarySchema,
  type ProjectCaseStudy,
  type ProjectId,
  type ProjectSummary,
  type V1ProjectId,
} from "../projects.ts";

const RAW_CASE_STUDIES: readonly ProjectCaseStudy[] = [
  {
    id: "yunque",
    index: "01",
    title: "Yunque",
    codename: "Yunque",
    client: "Google",
    employer: "Deloitte Digital",
    eyebrow: "Google · via Deloitte Digital",
    role: "Product Manager",
    category: "AI prototyping and evaluation",
    oneLiner: "Keeping AI-generated interfaces true to the design system.",
    summary:
      "AI screens drifted from Google Play's design system while tests still passed. I tokenized the system for agents (95%+ accuracy), built pixel-level evals so each component self-corrects, and shipped a live canvas (phone, foldable, tablet) so designers iterate visually.",
    depth: "deep",
    publishedInV1: true,
    metrics: [
      { value: "105 of ~120", label: "components built" },
      { value: "40+", label: "alpha teams daily" },
      { value: "4", label: "false passes closed" },
      { value: "95%+", label: "component replication accuracy" },
    ],
    canvasPosition: {
      x: 65,
      y: 82,
      width: 385,
      height: 239,
      rotation: -2,
      defaultZoom: 1.15,
    },
    accentToken: "yunque",
    thumbnailUrl: "/assets/coqui/coqui-neutral.png",
    primaryActionLabel: "Run pixel eval",
    tags: ["AI agents", "Visual evals", "Design systems", "Live canvas"],
    sections: [
      {
        id: "overview",
        heading: "From Figma to code",
        body: "Designers could describe a problem in chat, but they could not point to it. We built a live canvas where designers inspect phone, foldable, and tablet screens and mark the exact visual mismatch on a prototype.",
        highlights: [
          "Tokenized Google Play's design system so AI agents replicate components at 95%+ accuracy.",
          "Human-reviewed agent workflows keep prototype code and Figma references aligned.",
        ],
      },
      {
        id: "problem",
        heading: "What chat and green tests missed",
        body: "AI-generated prototypes drifted in spacing, sizing, and token usage while automated checks still returned green. Chat-only workflows forced designers to write paragraphs about layout details they could spot in two seconds visually.",
        highlights: [
          "Closed 4 distinct false-pass failure modes where checks passed despite visual drift.",
          "Added browser evaluations spanning 3 distinct user roles.",
        ],
      },
      {
        id: "architecture",
        heading: "Pixel-level evaluation loop",
        body: "Every component—primitives and compound patterns alike—carries its own pixel-level evaluation check comparing rendered output against the Figma reference. When a designer flags a region on the canvas, the agent receives both the note and the measured pixel gap, updates the code, and re-runs the check until verified.",
        highlights: [
          "105 of ~120 target components built (90+ primitives and compound patterns).",
          "Live multi-device canvas previewing phone, foldable, and tablet breakpoints.",
        ],
      },
      {
        id: "outcome",
        heading: "Adoption and team enablement",
        body: "Paired the prototyping kit and visual checks with 3-day workshop enablement kits so product teams moved from setup to working prototypes on Day 1.",
        highlights: [
          "Prototyping kit used daily by 40+ Google Play alpha teams.",
          "8 Day-1 prototypes built during 3-day enablement workshops.",
        ],
      },
    ],
    demo: {
      kind: "yunque-pixel-eval",
      sampleDataDisclaimer: "Illustrative prototype fixture, not client data.",
      beforeHeightPx: 64,
      targetHeightPx: 100,
      deltaPx: 36,
      magnification: 4,
      designerNote: "It should reach down to the title like the golden.",
      agentVerification: "Checked again: 100 px, 0 px off",
    },
    links: [],
    artifacts: [
      {
        id: "yunque-eval-demo",
        title: "Pixel comparator",
        kind: "demo",
        caption: "Flag a 36 px height mismatch, send the measured gap to the agent, and verify 0 px off.",
      },
      {
        id: "yunque-canvas-breakpoints",
        title: "Live device canvas",
        kind: "note",
        caption: "Inspect phone, foldable, and tablet layouts side by side while the sandbox code updates.",
      },
    ],
  },
  {
    id: "arecibo",
    index: "02",
    title: "Arecibo",
    codename: "Arecibo",
    client: "Converge Sports",
    employer: "Deloitte Digital",
    eyebrow: "Converge Sports · via Deloitte Digital",
    role: "Product Manager",
    category: "Sports consumer-insights agent",
    oneLiner: "A query can run and still be wrong.",
    summary:
      "Marketing teams needed an analyst for every audience question. I built a 4-step agent (executive and analyst modes) pairing deterministic metrics with BigQuery text-to-SQL behind two review gates: semantic fit and business plausibility.",
    depth: "deep",
    publishedInV1: true,
    metrics: [
      { value: "4-step", label: "agent · 2 SQL review gates" },
      { value: "6 → 3", label: "queries per team comparison" },
      { value: "5 → 3", label: "agents in the architecture" },
      { value: "Follow-on", label: "selected · Deloitte Applause Award" },
    ],
    canvasPosition: {
      x: 1010,
      y: 105,
      width: 385,
      height: 239,
      rotation: 2,
      defaultZoom: 1.15,
    },
    accentToken: "arecibo",
    thumbnailUrl: "/assets/miniatures/arecibo.png",
    primaryActionLabel: "Compare modes",
    tags: ["Multi-agent", "Text-to-SQL", "Evaluation gates", "BigQuery"],
    sections: [
      {
        id: "overview",
        heading: "Audience questions without waiting on an analyst",
        body: "Sports marketing leaders needed quick answers on fan renewal and engagement without opening a ticket for every cut, while analysts needed verifiable SQL before trusting an answer.",
        highlights: [
          "One agent serving two reading modes: concise Executive summary and verifiable Analyst SQL.",
          "Built from customer discovery through working demo across 5 core analysis patterns.",
        ],
      },
      {
        id: "problem",
        heading: "Valid SQL is not the same as a right answer",
        body: "Unconstrained text-to-SQL can compile and run cleanly against a warehouse while joining the wrong tables, leaking unfiltered rows, or contradicting standard business definitions for LTV, CPA, and fan segments.",
        highlights: [
          "Kept core LTV, CPA, and fan-segment formulas deterministic instead of letting the LLM improvise them.",
          "Locked execution to read-only BigQuery queries with a 500-row output cap.",
        ],
      },
      {
        id: "architecture",
        heading: "Four-step pipeline with two review gates",
        body: "Simplified the system from 5 agents down to 3 and consolidated team comparisons from 6 queries to 3. Every generated query passes two independent review gates—semantic fit against the question and business plausibility of the result—with up to 3 automatic retries before surfacing caveats.",
        highlights: [
          "Gate 01 (Query check): confirms the SQL matches the user's question and schema.",
          "Gate 02 (Result check): checks whether returned figures make business sense before display.",
          "Shifted the prototype front end from custom React to Chainlit to accelerate stakeholder iteration.",
        ],
      },
      {
        id: "outcome",
        heading: "Selected for follow-on delivery",
        body: "Demonstrated the working agent to client stakeholders, earned selection for the follow-on delivery team, and received a Deloitte Applause Award in May 2026.",
        highlights: [
          "Selected for the follow-on team based on the evaluated demo.",
          "Recognized with a Deloitte Applause Award (May 2026).",
        ],
      },
    ],
    demo: {
      kind: "arecibo-modes",
      sampleDataDisclaimer: "Sample data for demonstration, not client figures.",
      question: "Who renews after a losing season?",
      sources: ["Tickets", "Surveys", "Social"],
      executiveHeadline: "Super-fans renew most, even after a losing season.",
      analystSql: "SELECT segment,\n  AVG(renewed)\nFROM fans\nGROUP BY segment",
      sqlGuardrailLabel: "Read-only · 500 rows max",
      reviewGates: [
        {
          step: "01",
          title: "Query check",
          detail: "The SQL fits the question.",
        },
        {
          step: "02",
          title: "Result check",
          detail: "The result makes business sense.",
        },
      ],
      segments: [
        { name: "Super-fan", renewalIndex: 100 },
        { name: "Engaged", renewalIndex: 78 },
        { name: "Casual", renewalIndex: 49 },
        { name: "New", renewalIndex: 34 },
        { name: "Lapsed", renewalIndex: 12 },
      ],
      caveat: "This query assumes the sample covers only losing seasons.",
    },
    links: [],
    artifacts: [
      {
        id: "arecibo-mode-switch",
        title: "Executive vs. Analyst view",
        kind: "demo",
        caption: "Switch in place between ranked renewal takeaways and the checked read-only SQL behind them.",
      },
    ],
  },
  {
    id: "ceiba",
    index: "03",
    title: "Ceiba",
    codename: "Ceiba",
    client: "State of California",
    employer: "Deloitte Digital",
    eyebrow: "State of California · via Deloitte Digital",
    role: "Design Pod Co-Lead",
    category: "Health insurance marketplace",
    oneLiner: "Interviews that became roadmap priorities for a health insurance marketplace.",
    summary:
      "Co-led a CalHEERS marketplace design pod. Turned stakeholder interviews into roadmap priorities, managed 18 change requests, and advised against a proposed Confluence workflow after surfacing its tradeoffs.",
    depth: "summary",
    publishedInV1: true,
    metrics: [
      { value: "18", label: "change requests managed (Q2–Q4 2024)" },
      { value: "1", label: "proposed workflow advised against" },
    ],
    canvasPosition: {
      x: 14,
      y: 522,
      width: 382,
      height: 233,
      rotation: -1.5,
      defaultZoom: 1.1,
    },
    accentToken: "ceiba",
    thumbnailUrl: "/assets/miniatures/ceiba.png",
    primaryActionLabel: "Sort findings",
    tags: ["Discovery", "Public healthcare", "Roadmapping", "HCD"],
    sections: [
      {
        id: "overview",
        heading: "Summary",
        body: "Co-led a human-centered design pod for California's health insurance marketplace (CalHEERS). Synthesized stakeholder and consumer interviews into sequenced roadmap priorities across 18 change requests, and recommended against building a proposed Confluence workflow after surfacing adoption and maintenance tradeoffs.",
        highlights: [
          "Co-led the HCD pod across Q2–Q4 2024 delivery cycles.",
          "Managed 18 change requests from research findings to prioritized backlog items.",
          "Advised against an unnecessary Confluence workflow instead of shipping low-value scope.",
        ],
      },
    ],
    demo: null,
    links: [],
    artifacts: [],
  },
  {
    id: "morro",
    index: "04",
    title: "Morro",
    codename: "Morro",
    client: "Spectrum by Charter",
    employer: "Deloitte Digital",
    eyebrow: "Spectrum by Charter · via Deloitte Digital",
    role: "Pod Lead",
    category: "Platform delivery and quality",
    oneLiner: "A UX, engineering, and QA pod led to release readiness.",
    summary:
      "Directed a 10-person pod across 7+ apps. A quality probe found 25 defects; all 10 critical defects closed by year-end without breaking the monthly release cadence, including a clean replan after an upstream rollback.",
    depth: "summary",
    publishedInV1: true,
    metrics: [
      { value: "10 / 10", label: "critical defects closed by year-end" },
      { value: "25", label: "defects surfaced in quality probe" },
      { value: "10-person", label: "pod across 7+ apps" },
    ],
    canvasPosition: {
      x: 495,
      y: 710,
      width: 382,
      height: 233,
      rotation: 1,
      defaultZoom: 1.1,
    },
    accentToken: "morro",
    thumbnailUrl: "/assets/miniatures/morro.png",
    primaryActionLabel: "Check release",
    tags: ["Quality turnaround", "Release readiness", "Telecom", "Pod leadership"],
    sections: [
      {
        id: "overview",
        heading: "Summary",
        body: "Directed a 10-person UX, engineering, and QA pod spanning 7+ applications at Spectrum by Charter. After a structured quality probe surfaced 25 defects (10 critical), aligned release gates so all 10 critical defects closed by year-end while holding the monthly release cadence, replanned around an upstream rollback, and delivered 5 recorded knowledge-transfer sessions.",
        highlights: [
          "25 defects triaged → 10 critical → 10 of 10 critical resolved by year-end.",
          "Monthly release cadence held despite an upstream rollback.",
          "5 recorded knowledge-transfer sessions handed off to the sustaining team.",
        ],
      },
    ],
    demo: null,
    links: [],
    artifacts: [],
  },
  {
    id: "planning-toolkit",
    index: "05",
    title: "Planning toolkit",
    codename: null,
    client: "Independent",
    employer: null,
    eyebrow: "Independent · My own build",
    role: "Creator",
    category: "AI product planning skills",
    oneLiner: "Four AI skills that turn interviews into requirements, roadmaps, and tickets.",
    summary:
      "Built 4 discovery-to-ticket AI skills, a human-reviewed triage CLI (27 of 28 items triaged), and offline cost tools. Cut always-loaded instructions 59% (5,205 to 2,115 words) while keeping evaluation grading intact.",
    depth: "summary",
    publishedInV1: true,
    metrics: [
      { value: "4", label: "discovery-to-ticket AI skills" },
      { value: "27 / 28", label: "items triaged with human review" },
      { value: "−59%", label: "always-loaded instructions (5,205 → 2,115 words)" },
    ],
    canvasPosition: {
      x: 1296,
      y: 383,
      width: 385,
      height: 239,
      rotation: -1,
      defaultZoom: 1.1,
    },
    accentToken: "planning-toolkit",
    thumbnailUrl: "/assets/miniatures/planning-toolkit.png",
    primaryActionLabel: "Run skills",
    tags: ["Agent skills", "Context engineering", "CLI", "Product planning"],
    sections: [
      {
        id: "overview",
        heading: "Summary",
        body: "Designed a modular 4-skill chain (Interviews → Requirements → Roadmaps → Tickets) so product discovery notes flow into traceable, human-approved work items with source quotes attached. Built a triage CLI (27 of 28 items reviewed) and offline context-budget tooling that cut always-loaded instructions by 59% (from 5,205 to 2,115 words) without degrading evaluation grading.",
        highlights: [
          "4 composable skills linking interview quotes directly to acceptance criteria and tickets.",
          "Human approval gate before finalizing generated tickets.",
          "59% reduction in always-loaded prompt instructions (5,205 → 2,115 words).",
        ],
      },
    ],
    demo: null,
    links: [],
    artifacts: [],
  },
];

// Validate every project record at module load so invalid data fails immediately.
export const PORTFOLIO_CASE_STUDIES: readonly ProjectCaseStudy[] = RAW_CASE_STUDIES.map(
  (project) => ProjectCaseStudySchema.parse(project)
);

export const V1_PROJECT_IDS: readonly V1ProjectId[] = [
  "yunque",
  "arecibo",
  "ceiba",
  "morro",
  "planning-toolkit",
] as const;

export function getProjectSummaries(options?: {
  includeDeferred?: boolean;
}): ProjectSummary[] {
  const includeDeferred = options?.includeDeferred ?? false;
  return PORTFOLIO_CASE_STUDIES.filter(
    (project) => includeDeferred || project.publishedInV1
  ).map((project) => ProjectSummarySchema.parse(project));
}

export function getCaseStudyById(id: ProjectId): ProjectCaseStudy | null {
  return PORTFOLIO_CASE_STUDIES.find((project) => project.id === id) ?? null;
}

export function getPublishedCaseStudies(): readonly ProjectCaseStudy[] {
  return PORTFOLIO_CASE_STUDIES.filter((project) => project.publishedInV1);
}
