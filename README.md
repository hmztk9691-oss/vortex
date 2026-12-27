# VORTEX

VORTEX is a gaming marketplace foundation built with Next.js, TypeScript, Tailwind CSS, Prisma, Supabase Postgres, and Cloudflare Workers via OpenNext.

## Current state

- The active stabilization branch is `fix/phase-01-stabilization`; production remains `main`.
- Cloudflare's connected Git build for the stabilization branch completed successfully and published a branch preview.
- Preview URL: https://fix-phase-01-stabilization-vortex.hmztk9691.workers.dev
- Health endpoint: https://fix-phase-01-stabilization-vortex.hmztk9691.workers.dev/api/health
- The homepage game catalog and the admin overview currently use local mock data. They are demonstration UI, not live marketplace data.
- The preview has no Hyperdrive binding by design. Any future route that calls the database must fail closed; never point Preview at the production Supabase database.
- No production deployment or PR merge is part of this stabilization work.

## Stack and requirements

- Node.js 22.18 or newer
- pnpm 9.15.9 (Corepack)
- Next.js 16.5.3
- Cloudflare Workers + OpenNext
- Supabase PostgreSQL 17 and Prisma 7

## Local development

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

## Validation

```bash
pnpm lint
pnpm build
pnpm cf:build
```

The GitHub Application Validation workflow runs TypeScript, ESLint, and the Cloudflare build. The dependency audit runs separately. CodeQL is configured, but its latest run on the private repository failed; do not treat it as a passing security check until the failure is diagnosed.

## Database safety

- Production database access is through the Cloudflare Hyperdrive binding.
- Local development requires a local `DATABASE_URL`.
- Cloudflare branch previews intentionally do not receive the production Hyperdrive binding.
- Do not add production database credentials to Preview variables.
- Keep RLS enabled and fail-closed. Do not add broad policies or expose privileged Supabase keys to browser code.

See [Phase 01 readiness](docs/PHASE-01-READINESS.md) for the audited infrastructure status and remaining gates.
