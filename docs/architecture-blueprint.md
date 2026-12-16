# Open Studio — Technical Architecture & Implementation Blueprint

This document is the canonical technical blueprint for **Open Studio**, Jaran Arroyo's interactive canvas and list portfolio. It consolidates all architectural, design-system, AI/decision-routing, machine-discoverability, and Cloudflare Workers deployment decisions agreed prior to implementation.

---

## 1. System Architecture Overview

Open Studio is an **all-Cloudflare 2-Worker monorepo** separating **presentation, canvas interaction, and SSR** (`apps/web`) from **API, AI orchestration, decision routing, and external agent discovery** (`apps/api`), united by a single TypeScript/Zod schema and content package (`packages/portfolio-schema`). All LLM inference and decision-model routing execute through **Cloudflare Workers AI** and **Cloudflare AI Gateway** (`open-studio-gw`).

```text
                       ┌───────────────────────────────────────────┐
                       │    apps/web (Next.js App Router / vinext) │
                       │  Cloudflare Workers (@cloudflare/vite)    │
                       │  SSR Semantic Shell + JSON-LD (app/page)  │
                       │  Custom DOM Camera + Layers (@base-ui)    │
                       │  motion/react (LazyMotion) + Coquí 2D Rig │
                       │  Unified Canvas Action Registry           │
                       │   ├─ Coquí UI (AI SDK useChat)            │
                       │   └─ WebMCP (document.modelContext)       │
                       └──────────────────┬────────────────────────┘
                                          │
                    Service Binding (SSR) │ HTTPS / Same-Origin (Browser SSE)
                                          ▼
┌──────────────────────┐    ┌───────────────────────────────────────────┐
│ External AI Agents   │───▶│       apps/api (Hono on CF Workers)       │
│ (Claude Code, Codex, │    │  POST /api/chat     (Decision + Coquí)    │
│  Crawlers, MCP)      │    │  POST /mcp          (Stateless MCP v2)    │
└──────────────────────┘    │  GET  /openapi.json (Zod OpenAPI 3.0)     │
                            │  GET  /llms.txt, /llms-full.txt           │
                            │  GET  /api/projects, /api/archive         │
                            └─────────────┬─────────────────────────────┘
                                          │ env.AI Binding (Zero-hop Edge)
                         ┌────────────────┴────────────────┐
                         ▼                                 ▼
          ┌────────────────────────────┐   ┌────────────────────────────┐
          │   Decision Pre-Router      │   │  Cloudflare AI Gateway     │
          │  • @cf/cloudflare/clef-    │   │  (id: "open-studio-gw")    │
          │    flash (v1 text/canvas)  │   │  • Workers AI (@cf/...)    │
          │  • gemini-decision-2       │   │  • Dynamic fallback routes │
          │    (v1.1 PDF/JD path)      │   │  • BYOK Google AI Studio   │
          │  0 output tokens           │   └────────────────────────────┘
          └────────────────────────────┘
```

### Core Architectural Invariants

1. **Single TypeScript schema source of truth:** `packages/portfolio-schema` owns all Zod v4 + OpenAPI schemas for portfolio DTOs, API routes, decision-gate questions, Coquí tools, MCP tools, and WebMCP actions.
2. **Server never mutates DOM:** `apps/api` returns structured data and emits typed client-side tool calls; `apps/web` executes viewport, tab, selection, and inspector transitions locally through one unified controller.
3. **Zero vendor keys in Worker code or git:** Third-party credentials (Google AI Studio BYOK key) live exclusively in Cloudflare Secrets Store via AI Gateway. Local dev secrets stay in git-ignored `.dev.vars`.
4. **Graceful degradation:** Every visitor gets full SSR HTML, semantic links, keyboard navigation, and interactive Coquí chat across Safari, iOS, Firefox, and Chrome; WebMCP activates strictly as progressive enhancement when `document.modelContext` is available.
5. **Publish-safe content only:** Every string stored in `packages/portfolio-schema/src/content` (which feeds the UI, Coquí, `/llms.txt`, `/llms-full.txt`, and `/mcp`) must use cleared public-safe facts with zero internal tool/client codenames, retired metrics, or PII.

---

## 2. Monorepo Structure & Tooling Rules

Use **Bun workspaces** (`packageManager: "bun@1.4.4"`) as the package manager and task runner (defer Turborepo until build caching is needed). Keep **Node.js** installed locally to execute `wrangler` and `vite`/`vinext` CLIs.

### Directory Layout

```text
open-studio/
├── package.json                     # Root Bun workspaces + pinned packageManager
├── bun.lock
├── tsconfig.base.json               # Shared strict TypeScript compiler options
├── DESIGN.md                        # Canonical design tokens & component guidance
├── docs/
│   ├── architecture-blueprint.md    # This document
│   └── phase-1-goal.md              # Phase 1 deliverables & verification gates
├── scripts/
│   └── generate-tokens.ts           # Deterministic DESIGN.md YAML -> CSS token generator
├── packages/
│   └── portfolio-schema/
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── index.ts             # Public barrel exports
│           ├── tokens.ts            # Typed design token names & accent map
│           ├── projects.ts          # Project, CaseStudy, Archive Zod/OpenAPI DTOs
│           ├── profile.ts           # Bio, pedigree spine, education, contact DTOs
│           ├── canvas-tools.ts      # Shared Coquí + WebMCP action schemas & JSON Schema
│           ├── decision.ts          # Clef / Gemini decision-gate schemas & thresholds
│           ├── generated/
│           │   └── studio-tokens.css# Generated --studio-* custom properties (96 vars)
│           └── content/
│               ├── projects.ts      # Cleared structured portfolio project content
│               ├── profile.ts       # Cleared profile, pedigree & experience data
│               └── archive.ts       # Schema-ready archive registry (v1.1 expansion)
└── apps/
    ├── api/                         # Hono on Cloudflare Workers
    │   ├── wrangler.jsonc
    │   ├── package.json
    │   ├── tsconfig.json
    │   ├── worker-configuration.d.ts# Generated by `wrangler types`
    │   └── src/
    │       ├── index.ts             # OpenAPIHono app assembly + exported AppType
    │       ├── routes/              # (Phase 2–5) portfolio, discovery, chat, mcp
    │       ├── ai/                  # (Phase 3) decision.ts, gateway.ts, tools.ts
    │       └── middleware/          # (Phase 2) rate-limit.ts, origin.ts
    └── web/                         # Next.js App Router on Cloudflare Workers (vinext)
        ├── wrangler.jsonc           # main: "vinext/server/fetch-handler" + API Service Binding
        ├── vite.config.ts           # vinext() + @cloudflare/vite-plugin (rsc/ssr)
        ├── postcss.config.mjs       # @tailwindcss/postcss (Tailwind CSS v4)
        ├── next.config.ts
        ├── worker-configuration.d.ts# Generated by `wrangler types`
        ├── package.json
        ├── tsconfig.json
        ├── public/assets/           # Pre-sized retina assets (Coquí 8 PNGs, miniatures, portrait)
        ├── lib/api-client.ts        # Typed hono/client RPC against apps/api
        └── app/                     # Next.js App Router pages, layout, globals.css
```

### Runtime, Bundler, and Dependency Constraints

- **Package Manager:** Pin `"packageManager": "bun@1.4.4"` in root `package.json`; never pin `BUN_VERSION` below `1.4.4` in Cloudflare Workers Builds.
- **CLI Execution:** Always run `wrangler` and `vite`/`vinext` on Node.js (`bunx wrangler ...`, `bun run ...` invoking Node binaries). **Never** pass `--bun` (`bun --bun wrangler` or `bun --bun vite`), because Wrangler/Miniflare and Vite RSC/Cloudflare plugins rely on Node.js/V8 internals.
- **Bundlers & Production Runtimes:** `apps/web` builds with **`vinext` + Vite 8 + `@cloudflare/vite-plugin`** (multi-environment RSC + SSR + client targeting `workerd`), skipping experimental Next.js `cacheComponents`; `apps/api` bundles with **Wrangler** for `workerd`. Do not use `bun build` for production app bundles.
- **Fonts & Assets:** Self-host variable **Inter** (`@fontsource-variable/inter`) and **Geist Mono** (`@fontsource-variable/geist-mono`) via Vite bundling (avoiding third-party CDN font fetches under `vinext`), and serve pre-sized static retina assets matching `DESIGN.md` caps (`1024 px` Coquí expressions, `1254 px` project miniatures).
- **Verified Dependency Alignment (`apps/api`):**
  - `hono@^5`, `@hono/zod-openapi@^1.6`, `zod@^4.6`
  - `agents@^0.37`, `ai@^7.1`, `@ai-sdk/provider@^4.0.22` (replaces deprecated `workers-ai-provider` and `ai-gateway-provider`; AI SDK v7 uses `isStepCount` for loop caps)
  - `@modelcontextprotocol/server@2.4.0` (pinned to match `agents@0.37.0` exact peer dependency)
- **Cloudflare Workers Defaults:**
  - `wrangler.jsonc` with `$schema`, `compatibility_date: "2026-12-15"` (latest date supported by the pinned `workerd` runtime binary), `compatibility_flags: ["nodejs_compat"]`.
  - Enable Workers Logs and Traces (`observability.enabled: true`, `observability.logs.enabled: true`, `observability.traces.enabled: true`).
  - Regenerate `worker-configuration.d.ts` via `wrangler types` whenever bindings change; never hand-write `Env`.

---

## 3. Design System, UI & Motion (`DESIGN.md` + `apps/web`)

- **Tokens:** `DESIGN.md` is the canonical source of truth. `scripts/generate-tokens.ts` converts its YAML frontmatter into 96 CSS custom properties (`--studio-colors-*`, `--studio-rounded-*`, `--studio-spacing-*`, `--studio-typography-*`, with `rem` font sizes and `em` proportional letter spacing), imported by `apps/web/app/globals.css` alongside Tailwind CSS v4 (`@tailwindcss/postcss`).
- **UI Primitives (`@base-ui/react`):**
  - `Tabs.Root` manages the `Canvas` / `List` view switch while sharing one `selectedProjectId`.
  - `Toolbar.Root` + `ToggleGroup` power the zoom/recenter bar and canvas tool dock.
  - `Dialog.Root` (`open` + `onOpenChange`) powers the mobile modal inspector with focus restoration; desktop renders the inspector inline.
- **Views:**
  - **Canvas tab:** `Full Canvas Studio · Welcome` (tilted colored live demo cards connected by a dashed path, zoom/recenter controls, and Coquí in the corner), mounted inside the shared App Router layout so camera/drag state persists when opening case studies.
  - **List tab:** **Layers** view (ordered layer tree with thumbnails, clients, indices, and inline desktop inspector / mobile modal inspector).
- **Camera & Motion Engine (Hybrid):**
  - Custom direct-DOM Pointer Events controller for canvas pan, wheel-toward-cursor zoom, and multi-touch pinch-to-zoom (writing transforms directly without React re-renders).
  - `motion/react` (`LazyMotion` + `MotionConfig reducedMotion="user"`) for velocity-seeded snap springs (`bounce: 0.2`), `0.2` edge resistance, interruptible project/panel choreography, and Coquí hop/leap arcs.
  - Under `prefers-reduced-motion`: dragging stays enabled; bounce, travel, delays, and hops collapse to instant or 150 ms opacity crossfades.
- **Coquí Visual Runtime:**
  - **v1:** 2D expression state machine animating the 8 transparent `1024 × 1024` Coquí PNGs (`neutral`, `half-blink`, `closed`, `smile`, `curious`, `thinking`, `co`, `qui`) behind an isolated `CoquiActor` interface.
  - **v2:** Lazy-loaded Three.js renderer + 24-joint Blender GLB drops behind `CoquiActor` with the flat PNG as progressive fallback.
- **Accessibility & Release Checks:** Full SSR semantic HTML + Schema.org JSON-LD (`Person`, `CreativeWork`, `WebAPI`), `44px` minimum touch targets with `8px` separation, `focus-visible`, VoiceOver reading order, `200%` text scaling, and keyboard alternatives for every drag action.

---

## 4. Shared Data Contracts & v1 Scope (`packages/portfolio-schema`)

### v1 Scope vs. v1.1 Expansion

- **v1 (Launch):**
  - **5 Canvas Projects:**
    - **Deep (full interactive demo + full case study):** `yunque` (Google · via Deloitte Digital), `arecibo` (Converge Sports · via Deloitte Digital).
    - **Summary (canvas card + concise written summary):** `ceiba` (State of California · via Deloitte Digital), `morro` (Spectrum by Charter · via Deloitte Digital), `planning-toolkit` (Independent).
  - **Pages & Surfaces:** Canvas view, Layers list view + inspector, About Jaran, phone layouts, live Coquí chat with canvas actuation, progressive-enhancement WebMCP, Hono OpenAPI (`/openapi.json`), `/llms.txt`, `/llms-full.txt`, and stateless Remote MCP (`/mcp`).
- **v1.1 (Schema-ready, UI/content deferred):**
  - `newspaper-cms` (Regional News CMS) and `walmart` (schema enum already includes both IDs with `publishedInV1: false` / deferred stubs).
  - Archive UI (`client-work`, `research`, `teaching`) and Ideas tab.
  - PDF job-description upload routed through `gemini-decision-2` via Cloudflare AI Gateway BYOK.

### Shared Canvas Action Contracts (Coquí + WebMCP)

Declared once in `packages/portfolio-schema/src/canvas-tools.ts` with concise descriptions (`< 500` chars per tool, `< 150` chars per parameter) and exported as both Zod schemas and JSON Schema (`z.toJSONSchema`):

| Tool Name | Input Schema | Output Schema | Hints |
| :--- | :--- | :--- | :--- |
| `select_project` | `{ projectId: V1ProjectId }` | `{ selectedProjectId: V1ProjectId, view: "canvas" \| "list" }` | `readOnlyHint: true` |
| `focus_canvas_node` | `{ nodeId: string, zoom?: number }` | `{ nodeId: string, appliedZoom: number }` | `readOnlyHint: true` |
| `switch_view` | `{ view: "canvas" \| "list" }` | `{ activeView: "canvas" \| "list" }` | `readOnlyHint: true` |
| `open_inspector` | `{ projectId: V1ProjectId, section?: string }` | `{ open: true, projectId: V1ProjectId, section?: string }` | `readOnlyHint: true` |

---

## 5. Backend API, AI Decision Pipeline & Machine Discovery (`apps/api`)

### HTTP Surface (`OpenAPIHono` exporting `type AppType`)

| Method & Path | Purpose | Response Format |
| :--- | :--- | :--- |
| `GET /health` | Worker health & build metadata | `application/json` |
| `POST /api/chat` | Coquí conversational endpoint (Decision pre-router + `streamText`) | AI SDK UI Message Stream |
| `POST /mcp` (`GET`/`DELETE`) | Stateless Remote MCP server via `createMcpHandler` | MCP Streamable HTTP |
| `GET /openapi.json` | Auto-generated OpenAPI 3.0 spec | `application/json` |
| `GET /llms.txt` | Concise Markdown portfolio index + API/MCP instructions | `text/markdown; charset=utf-8` |
| `GET /llms-full.txt` | Full Markdown portfolio dossier generated from schema content | `text/markdown; charset=utf-8` |
| `GET /api/projects` | List published projects (`ProjectSummary[]`) | `application/json` |
| `GET /api/projects/:id` | Full project case study DTO (`ProjectCaseStudy`) | `application/json` |
| `GET /api/archive` | Filterable archive (`?category=...&q=...`) | `application/json` |

### Decision Pre-Router & Streaming LLM (`POST /api/chat`)

1. **Stage 1 — Decision Gate (`@cf/cloudflare/clef-flash` via `env.AI`):** Evaluates `off_topic_or_abuse` (`noul`), `target_surface` (`choice`), and `complexity` (`score`) in a single zero-output-token pass.
   - `off_topic_or_abuse > 0.85` → short-circuits with a polite static Coquí deflection (0 LLM tokens).
   - `target_surface` trims the injected context slice.
   - `complexity < 0.8` → routes to `dynamic/coqui-fast`; `>= 0.8` → routes to `dynamic/coqui-primary`.
2. **Stage 2 — Streaming LLM (`createAI` from `agents/models/ai-sdk` + AI SDK v7 `streamText`):**
   - Routes through Cloudflare AI Gateway (`open-studio-gw`) using `env.AI` binding (`dynamic/coqui-primary` BYOK Gemini → Workers AI fallback; `dynamic/coqui-fast` Workers AI → Gemini Flash fallback).
   - Server-executed retrieval tools (`list_projects`, `get_project_case_study`, `search_work_archive`) + client-executed canvas tools (no `execute`, handled in browser `useChat` `onToolCall` + non-awaited `addToolOutput`).
   - Autonomous loop capped with `stopWhen: isStepCount(5)`.

### Security, Rate Limiting & Origins

- **Workers Rate Limiting Bindings (`wrangler.jsonc`):** Separate `ratelimits` bindings for `CHAT_RATE_LIMITER` (strict per-IP window protecting LLM spend) and `API_RATE_LIMITER` (moderate window for `/api/*` and `/mcp`).
- **Env-Driven Origins:** `SITE_URL`, `API_URL`, `ALLOWED_ORIGINS`, `ALLOWED_HOSTNAMES`, and `WEBMCP_ORIGIN_TRIAL_TOKEN` are configured via env vars so launch starts cleanly on `*.workers.dev` and switches to a custom domain via Cloudflare Routes (`yourdomain.com` + `yourdomain.com/api/*` + `/mcp`, or `api.yourdomain.com`) with zero code changes.
- **Error Sanitization:** Tool `execute` handlers catch exceptions and return safe generic errors without leaking internals.

---

## 6. Infrastructure & Billing Prerequisites (Manual Setup Before Live AI Deploy)

1. **Google AI Studio Credits (BYOK):** Claim monthly Google AI subscription credits, attach the $5 minimum Cloud Prepay billing account, create a Gemini-API-only key, and configure a hard monthly spend cap on the AI Studio Spend page.
2. **Cloudflare AI Gateway (`open-studio-gw`):** Create gateway under **AI > AI Gateway**, store the Google AI Studio key under Provider Keys (BYOK / Secrets Store), configure `dynamic/coqui-primary` and `dynamic/coqui-fast` dynamic routes, and enable caching/logging/gateway rate limits.
3. **Cloudflare Workers Paid & Domains:** Deploy to `*.workers.dev` first; once a domain zone is added to Cloudflare, attach Workers Routes and register the Chrome/Edge WebMCP Origin Trial token for the production origin.

---

## 7. Phased Implementation Plan

| Phase | Scope | Verification Gate |
| :--- | :--- | :--- |
| **Phase 1: Workspace, Schema & Scaffolds** | Git init, Bun workspace (`bun@1.4.4`), `DESIGN.md` + deterministic CSS token export, `packages/portfolio-schema` (Zod/OpenAPI DTOs, 5 v1 projects with 2 deep case studies + v1.1 stubs, Coquí/WebMCP/decision schemas, strictly cleared content), `apps/api` Hono Worker skeleton, `apps/web` `vinext` Worker skeleton wired with Service Binding + tokens + self-hosted fonts + public assets. | `bun install`, `tokens:check`, `wrangler types`, strict `tsc --noEmit` across all workspaces, Vitest schema/content/red-line suite, `apps/web` `vite build`, `apps/api` `wrangler deploy --dry-run`, and live local smoke checks on both Workers. |
| **Phase 2: Hono Core & Discovery** | `OpenAPIHono` REST endpoints (`/api/projects`, `/api/projects/:id`, `/api/archive`), `/openapi.json`, `/llms.txt`, `/llms-full.txt`, Origin/CORS middleware, Workers Rate Limiting bindings, and `hono/client` typed RPC in `apps/web`. | Local `wrangler dev` serves valid OpenAPI 3.0 JSON, Markdown discovery docs, and rate-limited endpoints; typed RPC resolves end-to-end. |
| **Phase 3: Decision Gate & Coquí Chat** | `src/ai/decision.ts` (`@cf/cloudflare/clef-flash`), `src/ai/gateway.ts` (`createAI`), `src/ai/tools.ts`, `POST /api/chat` (`streamText` + `isStepCount(5)`), and automated confidentiality/red-line evals. | Off-topic prompt short-circuits at 0 LLM tokens; project query streams text + typed canvas tool call; red-line evals pass. |
| **Phase 4: Canvas, Layers, Demos & WebMCP** | SSR semantic shell + JSON-LD, custom Pointer Events DOM camera + `motion/react` springs, 5 canvas demo cards + full Yunque & Arecibo interactive demos/case studies, `@base-ui/react` Layers + inline/modal Inspector, Coquí 2D expression state machine + `useChat` bridge, About view, phone layouts, and `document.modelContext` WebMCP wrapper. | Coquí canvas actuation works across Chrome/Safari; WebMCP registers and invokes cleanly; Playwright checks pass for `44px` touch targets, `200%` text, keyboard nav, and `prefers-reduced-motion`. |
| **Phase 5: Remote MCP & Production Deploy** | Stateless `/mcp` via `createMcpHandler`, Cloudflare AI Gateway BYOK + dynamic routes, Origin Trial header wiring, and production deploy to Cloudflare Workers. | MCP Inspector & external MCP client connect over Streamable HTTP and invoke `get_project_case_study`; AI Gateway logs confirm edge routing and rate limiting. |
