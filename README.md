# VORTEX

VORTEX is a gaming marketplace built with Next.js, TypeScript, Tailwind CSS, Prisma, Supabase Postgres, and Cloudflare Workers via OpenNext.

## Production

- Repository: `hmztk9691-oss/vortex`
- Production branch: `main`
- Production URL: https://vortex.hmztk9691.workers.dev
- Arabic entry point: https://vortex.hmztk9691.workers.dev/ar
- English entry point: https://vortex.hmztk9691.workers.dev/en
- Health endpoint: https://vortex.hmztk9691.workers.dev/api/health
- Cloudflare Worker: `vortex`
- The latest observed Cloudflare deployment routes 100% of Worker traffic to version 42.
- Public account registration remains disabled by the `AUTH_SIGNUP_ENABLED=false` Worker binding.

The production UI and routes have been built and committed to `main`. A successful CI build confirms static validation and production compilation; it does not replace a real browser smoke test of every route.

## Current marketplace behavior

- The catalog contains 102 curated games and 408 game categories.
- Game pages and category pages use active catalog records and published seller listings.
- No fabricated seller offers or prices are displayed.
- Sellers define their own EGP listing prices. New listings are saved as drafts and require approval before publication.
- Game artwork is shown only when a matching image is available; missing artwork is not replaced with unrelated imagery.
- Buyer order history and seller workspace pages are implemented, subject to authentication and database policies.
- Unknown store routes return a not-found response rather than a generic fallback page.

## Payments and account safety

- Public sign-up is disabled.
- Payment gateways are not enabled or represented as integrated.
- Checkout transfer details are informational only; checkout does not yet create a payable order or a verified payment amount. Users must not transfer money based on the preview.
- Etisalat Cash and InstaPay details are displayed only as manual-transfer information; staff verification is required before any payment is treated as received.
- Commission configuration and seller payouts are not active. No default commission rate is assumed.
- Production database schema changes, payment activation, and auth-setting changes require explicit approval.

## Stack and requirements

- Node.js 22.18 or newer
- pnpm 9.15.9 (Corepack)
- Next.js 16.5.3
- Cloudflare Workers + OpenNext
- Supabase PostgreSQL and Prisma 7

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
pnpm check:locales
```

The GitHub Application Validation workflow checks Prisma Client generation, localization contracts, TypeScript, ESLint, and the Cloudflare production build. Check the latest workflow run before treating a commit as validated. Dependency audit and CodeQL are separate checks and must be reviewed independently.

## Database and security

- Production data access is configured through the Cloudflare/Supabase integration.
- Keep RLS enabled and fail-closed.
- Never expose service-role credentials or other privileged secrets to browser code.
- Do not point previews or local development at production data without an explicit, reviewed need.
- Auth roles must come from verified trusted claims, not user-editable metadata.

See [Phase 01 readiness](docs/PHASE-01-READINESS.md) for the current operational status and remaining launch gates.
