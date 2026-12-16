# Open Studio — Agent Guidelines

Personal interactive canvas portfolio built as an all-Cloudflare 2-Worker Bun monorepo (`apps/web` on Next.js App Router via `vinext` + `apps/api` on Hono Workers + `packages/portfolio-schema`).

See [docs/architecture-blueprint.md](./docs/architecture-blueprint.md) for the complete architecture and phased roadmap.

## Package Manager & Runtime Rules

- **Use Bun** (`bun@1.4.4+`) for workspace installs and script orchestration. Do not add `package-lock.json`, `pnpm-lock.yaml`, or `yarn.lock`.
- **Run `wrangler` and `vite`/`vinext` on Node.js**, never with `bun --bun`.
- Do not use `bun build` for production app bundles (`apps/web` uses `vite build` via `vinext`; `apps/api` uses `wrangler`).

## Architecture Invariants

- **Single schema source of truth:** Define all portfolio DTOs, API schemas, decision-gate schemas, Coquí tools, MCP tools, and WebMCP actions in `packages/portfolio-schema`. Never duplicate schemas in `apps/web` or `apps/api`.
- **Design tokens:** Edit `DESIGN.md` first, then run `bun run tokens:generate`. Never hand-edit `packages/portfolio-schema/src/generated/studio-tokens.css`.
- **Cloudflare Workers config:**
  - Keep `wrangler.jsonc` `compatibility_date` current and `compatibility_flags: ["nodejs_compat"]` enabled.
  - Keep `observability.enabled` and `observability.traces.enabled` set to `true`.
  - Run `bun run types:cf` (`wrangler types`) after any binding change; never hand-write `Env`.
  - Never commit API keys, secrets, or `.dev.vars` files.
- **Content guardrails:** Only cleared, publish-safe facts belong in `packages/portfolio-schema/src/content`. Never add internal client tool codenames, retired counts, unverified metrics, or personal local filesystem paths.
- **Accessibility & design checks:** Follow `DESIGN.md` (`@base-ui/react`, `44px` minimum touch targets, `8px` spacing separation, `focus-visible`, `prefers-reduced-motion`, semantic SSR HTML).

## Verification Commands

- `bun run tokens:check` — verify `DESIGN.md` matches generated CSS tokens
- `bun run types:cf` — regenerate Cloudflare `worker-configuration.d.ts` files
- `bun run typecheck` — run strict TypeScript checks across all workspaces
- `bun run test` — run Vitest test suites
- `bun run build:web` — build `apps/web` Cloudflare Workers bundle with Vite/vinext
- `bun run build:api` — validate `apps/api` Worker bundle (`wrangler deploy --dry-run`)
