# Open Studio

Interactive canvas and layers portfolio for Jaran Arroyo, built on Cloudflare Workers with Next.js App Router (`vinext`), Hono, Cloudflare Workers AI, and Cloudflare AI Gateway.

## Architecture

- **`packages/portfolio-schema`** (`@open-studio/portfolio-schema`) — Shared Zod v4 + OpenAPI schemas, cleared portfolio content, Coquí/WebMCP canvas action contracts, decision-gate schemas, and generated `--studio-*` CSS custom properties from [`DESIGN.md`](./DESIGN.md).
- **`apps/api`** — Hono (`OpenAPIHono`) Cloudflare Worker powering REST endpoints, `/openapi.json`, `/llms.txt`, `/llms-full.txt`, stateless `/mcp`, and Coquí `/api/chat` (Workers AI decision pre-router + AI Gateway).
- **`apps/web`** — Next.js App Router frontend built with `vinext` + Vite 8 + `@cloudflare/vite-plugin`, Tailwind CSS v4, `@base-ui/react`, `motion/react`, and self-hosted variable `Inter` + `Geist Mono`.

Read the full blueprint in [`docs/architecture-blueprint.md`](./docs/architecture-blueprint.md).

## Quick Start

```bash
bun install
bun run tokens:check
bun run typecheck
bun run test
```

Local development (run in separate terminals):

```bash
bun run dev:api   # Hono Worker on http://localhost:8787
bun run dev:web   # vinext App Router on http://localhost:3000
```

## Scripts

| Command | Description |
| --- | --- |
| `bun run tokens:generate` | Regenerate CSS custom properties from `DESIGN.md` |
| `bun run tokens:check` | Verify generated CSS tokens match `DESIGN.md` |
| `bun run types:cf` | Regenerate Wrangler binding types for both Workers |
| `bun run typecheck` | Run strict TypeScript checks across all workspaces |
| `bun run test` | Run Vitest suites |
| `bun run build:web` | Build `apps/web` Cloudflare Workers bundle |
| `bun run build:api` | Dry-run validate `apps/api` Cloudflare Worker bundle |
