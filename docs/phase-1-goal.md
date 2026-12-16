# Phase 1 Goal — Workspace, Schema, Tokens & Dual-Worker Scaffolds

## Objective

Complete **Phase 1** of [architecture-blueprint.md](./architecture-blueprint.md) end to end so the repository has a verified, strict-typed, zero-drift foundation ready to begin **Phase 2** (`apps/api` Hono OpenAPI routes & discovery endpoints).

## Deliverables

1. **Repository & Reference Docs**
   - Git repository initialized on `main` with clean `.gitignore`.
   - [docs/architecture-blueprint.md](./architecture-blueprint.md), [AGENTS.md](../AGENTS.md), and [README.md](../README.md) saved in the repo with zero local machine paths or confidential references.
   - Canonical [DESIGN.md](../DESIGN.md) copied to repo root.

2. **Root Bun Workspace (`package.json`, `tsconfig.base.json`)**
   - Native Bun workspaces (`packages/*`, `apps/*`) with `"packageManager": "bun@1.4.4"`.
   - Shared strict TypeScript configuration (`strict: true`, `noUncheckedIndexedAccess: true`).
   - Root scripts for token generation/verification, typechecking, testing, local dev, and production builds.

3. **Deterministic `DESIGN.md` Token Pipeline (`scripts/generate-tokens.ts`)**
   - Parses `DESIGN.md` YAML frontmatter using Bun's YAML parser and emits 96 CSS custom properties (`--studio-*`, `rem` font sizes, `em` proportional tracking) into `packages/portfolio-schema/src/generated/studio-tokens.css`.
   - Supports `--check` mode to fail CI/local checks if `DESIGN.md` and generated CSS ever drift.

4. **Single Schema & Content Source of Truth (`packages/portfolio-schema`)**
   - Zod v4 + `@hono/zod-openapi` schemas:
     - `projects.ts`: `ProjectIdSchema` (7 IDs for v1.1 readiness), `V1ProjectIdSchema` (5 v1 canvas projects), `ProjectSummarySchema`, `ProjectCaseStudySchema`, `ArchiveCategorySchema`, `ArchiveItemSchema`.
     - `profile.ts`: `ProfileSchema` (bio, pedigree spine, experience, education, stack, languages, contact).
     - `canvas-tools.ts`: `select_project`, `focus_canvas_node`, `switch_view`, `open_inspector` Zod + JSON Schema definitions enforcing `< 500` char tool descriptions and `< 150` char parameter descriptions.
     - `decision.ts`: `@cf/cloudflare/clef-flash` question schemas (`noul`, `choice`, `score`), thresholds, and routing tiers.
     - `tokens.ts`: Typed semantic token references matching `DESIGN.md`.
   - Cleared public-safe structured content (`src/content/`):
     - All 5 v1 canvas projects: **Yunque** and **Arecibo** with full case study sections and interactive demo data; **Ceiba**, **Morro**, and **Planning toolkit** with concise verified summaries; schema-ready placeholders/helpers for deferred v1.1 projects and archive.
     - Jaran's profile, pedigree spine, experience, education, awards, stack, languages, and contact.
   - Comprehensive Vitest suite verifying schema parsing, JSON Schema generation + WebMCP length budgets, token sync, and content safety/voice guardrails.

5. **Cloudflare Workers Scaffolds (`apps/api` & `apps/web`)**
   - `apps/api`: Hono `OpenAPIHono` Worker with `wrangler.jsonc` (`compatibility_date: "2026-12-15"`, `nodejs_compat`, `ai` binding, `observability` logs+traces, `ratelimits` bindings `CHAT_RATE_LIMITER` & `API_RATE_LIMITER`, env-driven origins), `/health` route exporting `type AppType`, and generated `worker-configuration.d.ts`.
   - `apps/web`: Official `create-vinext-app` scaffold (`vinext` + Vite 8 + `@cloudflare/vite-plugin` + Tailwind CSS v4 + React 19) wired to `@open-studio/portfolio-schema`, `@base-ui/react`, `motion`, `@ai-sdk/react`, self-hosted variable `Inter` + `Geist Mono`, generated `--studio-*` CSS custom properties, public retina assets (`public/assets/`), Cloudflare Service Binding (`API` -> `open-studio-api`), `observability`, and generated `worker-configuration.d.ts`.

## Exit Gates (All Must Pass Before Stopping)

- [x] `bun install` resolves cleanly with zero peer-dependency mismatches.
- [x] `bun run tokens:check` passes (exact 96 `--studio-*` custom properties in sync with `DESIGN.md`).
- [x] `wrangler types` succeeds cleanly in both `apps/api` and `apps/web`.
- [x] `bun run typecheck` passes with 0 errors across `packages/portfolio-schema`, `apps/api`, and `apps/web`.
- [x] `bun run test` passes all unit, schema, JSON Schema, token-sync, and content-guardrail tests.
- [x] `bun run build:web` (`vite build`) produces a clean Cloudflare Workers production bundle.
- [x] `bun run build:api` (`wrangler deploy --dry-run`) validates Worker packaging cleanly.
- [x] Live local smoke checks confirm both `apps/api` (`GET /health` -> 200 JSON) and `apps/web` (`GET /` -> 200 SSR HTML with studio tokens and project data) serve cleanly.
- [x] Clean git status review (no unintended temporary files, secrets, or local machine paths).
