# VORTEX — Phase 01 Readiness

This document records the verified foundation state before feature development.

## Repository and CI

- Work branch: `fix/phase-01-stabilization`
- Production branch: `main`
- Open draft PR: #1
- Current audited commit: `16868ff8bf2a9708178b86a95b21b011f630824e`
- Dependency management: pnpm 9.15.9
- Supported Node.js: 22.18+
- Dependabot checks npm dependencies and GitHub Actions weekly.
- Application Validation passed on the audited commit (TypeScript, ESLint, and Cloudflare build).
- Dependency Security Audit passed on the audited commit.
- CodeQL is configured, but the latest run failed during its analysis step. The cause has not yet been established; this is an open CI issue, not a clean security result.

## Cloudflare preview

- Worker: `vortex`
- Cloudflare Git build trigger: `fix/phase-01-stabilization`
- Preview build: `ead4d410-519f-4a07-9be9-e1dc42485ac9`
- Build outcome: success.
- Preview URL: https://fix-phase-01-stabilization-vortex.hmztk9691.workers.dev
- Health route: `/api/health`
- Cloudflare reported that the Preview has no `HYPERDRIVE` binding. This is intentional: the branch preview must not access the production database.
- The HTTP health route and rendered pages still need a direct browser smoke test. A successful build alone does not prove runtime behavior.
- Production `workers.dev` remains disabled; preview URLs are enabled.
- No production deploy was made as part of this phase.

## Free preview data strategy

- Supabase organization currently contains two active projects: `vortex` and `HANA`.
- The free project allowance is already occupied; no third project or paid Branching resource has been created.
- The public-facing homepage catalog currently reads from `src/lib/mock-data.ts`.
- The admin overview currently reads from `src/lib/mock-admin-data.ts`.
- These are static demonstration datasets, not real users, listings, orders, payments, or marketplace activity.
- Keep Preview on mock data until a separate free staging database becomes available.
- Do not add a Preview Hyperdrive binding to the production Supabase database.
- `withDb` currently throws when the Cloudflare runtime has no Hyperdrive binding, which is the required fail-closed behavior for any database-backed route.

## Current application routes

- `/[locale]`: marketplace landing page (mock data).
- `/[locale]/admin/overview`: admin dashboard (mock data; authentication/authorization is not implemented yet).
- `/api/health`: lightweight runtime health response; does not query the database.

The admin overview is not production-ready and must not be treated as a secured admin area. Implement authentication and role-based authorization before enabling real admin operations.

## Database security

- Supabase project: `vortex` (PostgreSQL 17).
- The `public.users` table is empty.
- RLS is enabled and currently has no policies; access is intentionally fail-closed.
- No broad table access or permissive RLS policies should be added before the authentication identity mapping is implemented.
- Do not use the Supabase `service_role` key in browser code.
- Do not send database passwords or secret keys through chat.

## Remaining gates before real marketplace data

1. Implement and test Supabase Auth/session handling.
2. Define the identity mapping between Supabase Auth users and the Prisma `User` model.
3. Design ownership-aware RLS policies and verify them with buyer, seller, and admin roles.
4. Obtain a genuinely separate staging database at no cost, or obtain explicit approval before any paid service.
5. Configure Preview database access only to that staging database.
6. Complete the admin authorization layer before exposing admin operations.
7. Add scoped deployment credentials to GitHub Actions only when automated deployment is approved.
8. Configure production domain and auth redirect URLs.
9. Establish off-site backups and test restore before customer data is stored.
10. Enable branch protection/rulesets when the repository plan supports it.

## Data safety

- No customer data has been inserted.
- Do not merge the draft PR or deploy production without explicit approval.
- Keep the current preview isolated from production data.
