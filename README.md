# fixloop-frontend

Next.js dashboard for Fixloop (working name): setup, inbox, issue detail and approval, jobs, settings.

All `/api/*` requests are proxied to fixloop-api (see `next.config.ts`), so the session cookie stays same-origin.

## Run locally

```bash
pnpm install
cp .env.example .env.local    # API_URL=http://localhost:4000
pnpm dev                      # http://localhost:3000
```

## Checks

```bash
pnpm test        # typecheck + lint
pnpm build
```

Note: this is Next.js 16. Read `node_modules/next/dist/docs/` before using an API you remember from older versions (see AGENTS.md).
