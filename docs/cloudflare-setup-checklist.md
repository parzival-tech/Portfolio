# Open Studio — Cloudflare & Google AI Studio Setup Checklist

Complete these manual dashboard steps before deploying `open-studio-api` and `open-studio-web` to production. No API keys or secrets are committed to this repository.

## 1. Google AI Studio & Spend Cap (Gemini BYOK)

1. Open Google Cloud / Google AI Studio on the project holding your Gemini credits.
2. Confirm billing is active (for example, a small prepaid balance + credits) and set a **monthly budget alert / spend cap** in Google Cloud Billing so unexpected traffic cannot overrun your budget.
3. Create a **Gemini API key** restricted strictly to the **Generative Language API** (do not reuse an unrestricted GCP key).
4. Copy the key temporarily — you will store it once inside Cloudflare AI Gateway BYOK (not inside Worker source or `.dev.vars`).

## 2. Cloudflare Workers Paid & AI Gateway (`open-studio-gw`)

1. Open the **Cloudflare Dashboard** and verify **Workers Paid** is enabled on your account (required for production Workers AI + AI Gateway dynamic routing & comfortable CPU/memory headroom).
2. Navigate to **AI → AI Gateway → Create Gateway**:
   - Name / ID: `open-studio-gw` (must match `AI_GATEWAY_ID` in `apps/api/wrangler.jsonc`).
   - Enable **Logging** and **Response Caching** (default TTL `60` s matches `createAI({ cacheTtl: 60 })`).
3. Add **BYOK (Bring Your Own Key)** for **Google AI Studio**:
   - In `open-studio-gw` → **Provider Keys (BYOK)** → **Google AI Studio**, paste your restricted Gemini API key and save.
4. Create **Dynamic Routes** in `open-studio-gw` → **Routes**:
   - Route 1: `coqui-fast` (addressed in code as `dynamic/coqui-fast`)
     - Primary model: `google-ai-studio/gemini-2.5-flash` (or current Flash tier)
     - Optional fallback: `workers-ai/@cf/meta/llama-3.3-70b-instruct-fp8-fast`
   - Route 2: `coqui-primary` (addressed in code as `dynamic/coqui-primary`)
     - Primary model: `google-ai-studio/gemini-2.5-pro` (or current Pro/reasoning tier)
     - Fallback: `google-ai-studio/gemini-2.5-flash`
5. Confirm Workers AI access to `@cf/cloudflare/clef-flash` (Stage 1 decision gate runs directly on `env.AI` with zero output tokens).

## 3. Production Worker Environment Variables

Start on `*.workers.dev` first, then switch the same variables when you attach your custom domain.

### `apps/api` (`open-studio-api`)

Set in **Workers & Pages → `open-studio-api` → Settings → Variables and Secrets** (or a production env block in `apps/api/wrangler.jsonc`):

- `AI_GATEWAY_ID`: `open-studio-gw`
- `SITE_URL`: `https://open-studio-web.<your-subdomain>.workers.dev` (later `https://<yourdomain.com>`)
- `API_URL`: `https://open-studio-api.<your-subdomain>.workers.dev` (later `https://api.<yourdomain.com>`)
- `ALLOWED_ORIGINS`: `https://open-studio-web.<your-subdomain>.workers.dev` (comma-separate custom domain when migrating)
- `ALLOWED_HOSTNAMES`: `open-studio-api.<your-subdomain>.workers.dev` (comma-separate `api.<yourdomain.com>` when migrating)

Verify bindings on `open-studio-api`:
- `AI` (Workers AI)
- `CHAT_RATE_LIMITER` (`15` requests / `60` s)
- `API_RATE_LIMITER` (`120` requests / `60` s)
- Observability logs (`1.0`) + traces (`0.1`) enabled.

### `apps/web` (`open-studio-web`)

Set in **Workers & Pages → `open-studio-web` → Settings → Variables and Secrets** (and at build time for `NEXT_PUBLIC_API_URL`):

- `SITE_URL`: `https://open-studio-web.<your-subdomain>.workers.dev`
- `API_URL`: `https://open-studio-api.<your-subdomain>.workers.dev`
- `NEXT_PUBLIC_API_URL`: `https://open-studio-api.<your-subdomain>.workers.dev`
- `WEBMCP_ORIGIN_TRIAL_TOKEN`: optional (see Step 5)

Verify Service Binding on `open-studio-web`:
- `API` → `open-studio-api` (deploy `open-studio-api` **first** so the Service Binding target exists!).

## 4. Deploy Order & Post-Deploy Smoke Checks

Deploy `apps/api` first, then build and deploy `apps/web`:

```bash
# 1. Verify workspace health before deploying
bun run tokens:check
bun run typecheck
bun run test

# 2. Deploy API Worker first (so Service Binding target exists)
cd apps/api && npx wrangler deploy

# 3. Build and deploy Web Worker with production public API URL
cd ../web && NEXT_PUBLIC_API_URL="https://open-studio-api.<your-subdomain>.workers.dev" bun run build
npx vinext-cloudflare deploy --config dist/server/wrangler.json
```

Post-deploy smoke checks:

```bash
API="https://open-studio-api.<your-subdomain>.workers.dev"
WEB="https://open-studio-web.<your-subdomain>.workers.dev"

curl -sf "$API/health"
curl -sf "$API/api/projects" | head -c 300
curl -sf "$API/openapi.json" | head -c 300
curl -sf "$API/llms.txt"
curl -sf -X POST "$API/mcp" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
curl -sI "$WEB/projects/yunque" | head -n 10
```

## 5. Custom Domain & Optional WebMCP Origin Trial

1. Add your domain zone in Cloudflare DNS and bind **Workers Routes** (or Custom Domains) for `open-studio-web` (`yourdomain.com/*`) and `open-studio-api` (`api.yourdomain.com/*`).
2. Update `SITE_URL`, `API_URL`, `NEXT_PUBLIC_API_URL`, `ALLOWED_ORIGINS`, and `ALLOWED_HOSTNAMES` on both Workers, then redeploy.
3. Optional — register your origin in the **Chrome / Edge WebMCP Origin Trial** and paste the token into `WEBMCP_ORIGIN_TRIAL_TOKEN` on `open-studio-web`. `apps/web/app/layout.tsx` automatically emits `<meta http-equiv="origin-trial" ...>` when non-empty.
