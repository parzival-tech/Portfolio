# Open Studio

Interactive canvas and layers portfolio for Jaran Arroyo, built as an all-Cloudflare 2-Worker Bun monorepo with Next.js App Router (`vinext`), Hono (`OpenAPIHono`), Cloudflare Workers AI (`@cf/cloudflare/clef-flash`), Cloudflare AI Gateway, WebMCP (`document.modelContext`), and a stateless Remote MCP server (`/mcp`).

## Architecture

- **`packages/portfolio-schema`** (`@open-studio/portfolio-schema`) — Single source of truth for Zod v4 + OpenAPI DTOs, cleared v1 portfolio records (5 projects, profile, schema-ready archive), Coquí/WebMCP canvas action schemas, Clef decision-gate schemas, and 96 `--studio-*` CSS custom properties generated from [`DESIGN.md`](./DESIGN.md).
- **`apps/api`** (`open-studio-api`) — Hono (`OpenAPIHono`) Cloudflare Worker powering:
  - Typed REST routes: `GET /health`, `GET /api/projects`, `GET /api/projects/:id`, `GET /api/archive`, `GET /api/profile`
  - Machine discovery: `GET /openapi.json`, `GET /llms.txt`, `GET /llms-full.txt`
  - Coquí AI chat: `POST /api/chat` (Stage 1 `@cf/cloudflare/clef-flash` deflection & tier router → Stage 2 `createAI` + AI SDK v7 `streamText` via Cloudflare AI Gateway)
  - Stateless Remote MCP: `POST /mcp` (`createMcpHandler` + `@modelcontextprotocol/server` exposing `list_projects`, `get_project_case_study`, `search_work_archive`, `get_profile`)
  - Edge guardrails: strict `Origin` allowlist on `/api/chat`, `Host` DNS-rebinding protection on `/mcp`, and Workers Rate Limiting bindings (`CHAT_RATE_LIMITER`, `API_RATE_LIMITER`)
- **`apps/web`** (`open-studio-web`) — Next.js App Router frontend built with `vinext` + Vite 8 + `@cloudflare/vite-plugin`, Tailwind CSS v4, `@base-ui/react`, `motion/react` (`LazyMotion` + `MotionConfig reducedMotion="user"`), and self-hosted variable `Inter` + `Geist Mono`:
  - Direct-DOM Pointer Events spatial canvas (`Full Canvas Studio · Welcome`) + touch card deck on `< lg`
  - Keyboard-first `Layers` tree + inline desktop inspector + `@base-ui/react/dialog` mobile inspector
  - Interactive `Yunque` pixel-evaluation loupe demo and `Arecibo` Executive / Analyst SQL review-gate demo
  - Persistent Coquí 2D expression actor + `@ai-sdk/react` `useChat` canvas actuation + WebMCP progressive enhancement
  - SSR-indexable permalinks (`/projects/[id]`) + Schema.org JSON-LD

## Docs

- [`docs/architecture-blueprint.md`](./docs/architecture-blueprint.md) — Full technical architecture & phased plan
- [`docs/cloudflare-setup-checklist.md`](./docs/cloudflare-setup-checklist.md) — Production Cloudflare AI Gateway, Google AI Studio BYOK, Workers deploy, and Origin Trial checklist
- [`DESIGN.md`](./DESIGN.md) — Canonical design tokens, typography, motion, and accessibility spec

## Quick Start

```bash
bun install
bun run tokens:check
bun run typecheck
bun run test
```

Local development (run in separate terminals):

```bash
bun run dev:api   # Hono Worker on http://localhost:8787 (local-dev mode)
bun run dev:web   # vinext App Router on http://localhost:3000
```

See `apps/api/.dev.vars.example` and `apps/web/.env.example` for environment variable templates.

## Scripts

| Command | Description |
| --- | --- |
| `bun run tokens:generate` | Regenerate CSS custom properties from `DESIGN.md` |
| `bun run tokens:check` | Verify generated CSS tokens match `DESIGN.md` |
| `bun run types:cf` | Regenerate Wrangler binding types (`ApiEnv` / `WebEnv`) |
| `bun run typecheck` | Run strict TypeScript checks across all workspaces |
| `bun run test` | Run Vitest suites across schema, API, and web |
| `bun run build:web` | Build `apps/web` Cloudflare Workers bundle with Vite/vinext |
| `bun run build:api` | Dry-run validate `apps/api` Cloudflare Worker bundle |
