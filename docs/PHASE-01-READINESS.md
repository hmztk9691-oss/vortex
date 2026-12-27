# VORTEX — Phase 01 Readiness

This document records the verified foundation state before feature development.

## Repository and CI

- Work branch: `fix/phase-01-stabilization`
- Production branch: `main`
- Open draft PR: #1
- Latest branch commit: `6ed9714c9af372a5515518118b982ff9a6d8ae54`
- Dependency management: pnpm 9.15.9
- Supported Node.js: 22.18+
- Dependabot checks npm dependencies and GitHub Actions weekly.
- Application Validation passed on the latest documentation commit.
- Dependency Security Audit passed on the latest documentation commit.
- CodeQL is configured; the latest observed run was still in progress. An earlier run failed during analysis; root cause remains under investigation.

## Cloudflare preview

- Worker: `vortex`
- Cloudflare Git build trigger: `fix/phase-01-stabilization`
- Preview URL: https://fix-phase-01-stabilization-vortex.hmztk9691.workers.dev
- User confirmed the homepage opened and rendered normally on mobile.
- Build for commit `6cabf3adf79af69ff0725856a12971de109f6ba7` succeeded.
- The next Preview build for commit `6ed9714c9af372a5515518118b982ff9a6d8ae54` was still running at last inspection.
- Cloudflare reported no `HYPERDRIVE` binding on Preview. This is intentional: Preview must not access the production database.
- Production `workers.dev` remains disabled; preview URLs are enabled.
- A successful build and homepage render do not verify database-backed routes, authentication, or marketplace transactions.
- No production deploy was made as part of this phase.

## Free preview data strategy

- Supabase organization currently contains two active projects: `vortex` and `HANA`.
- The free project allowance is already occupied; no third project or paid Branching resource has been created.
- The public-facing homepage catalog currently reads from `src/lib/mock-data.ts`.
- The admin overview currently reads from `src/lib/mock-admin-data.ts`.
- These are static demonstration datasets, not real users, listings, orders, payments, or marketplace activity.
- Keep Preview on mock data until a separate free staging database becomes available.
- Do not add a Preview Hyperdrive binding to the production Supabase database.
- `withDb` throws when the Cloudflare runtime has no Hyperdrive binding, which is the required fail-closed behavior for database-backed routes.

## Current application routes

- `/[locale]`: marketplace landing page (mock data).
- `/[locale]/admin/overview`: admin dashboard (mock data); now protected by a verified Supabase JWT and a server-controlled `app_metadata.role=admin` claim.
- `/api/health`: lightweight runtime health response; does not query the database.
- `POST /api/auth/sign-in` and `POST /api/auth/sign-out`: same-origin, no-store session endpoints; unavailable until Supabase Auth is configured.

The admin dashboard fails closed when Supabase Auth is not configured, the JWT cannot be verified, or the verified role is not `admin`. The role is read only from `app_metadata`; user-editable `user_metadata` is never used for authorization. The dashboard data itself remains mock data.

## Authentication foundation

- Added request-scoped Supabase SSR client helpers for browser and server use.
- Added root proxy session refresh using `auth.getClaims()`, preserving Next.js 16 `proxy.ts` and next-intl routing.
- Supabase Auth remains disabled until `NEXT_PUBLIC_SUPABASE_URL` and a publishable (or legacy anon) key are configured.
- Sign-in/sign-out API handlers are present; no signup/login UI or user profile provisioning has been added yet.
- No Auth users, profile rows, database policies, or hosted schema have been changed.
- See `docs/AUTH-SECURITY.md` for the role and identity model required before enabling account flows.

## Database security

- Supabase project: `vortex` (PostgreSQL 17).
- The `public.users` table is empty.
- RLS is enabled and currently has no policies; access is intentionally fail-closed.
- No broad table access or permissive RLS policies should be added before the Auth identity mapping is implemented.
- Do not use the Supabase `service_role` key in browser code.
- Do not send database passwords or secret keys through chat.

## Remaining gates before real marketplace data

1. Finalize the Auth UUID ↔ application profile identity mapping.
2. Create and review local migration files for the marketplace domain schema.
3. Define ownership-aware RLS policies and verify buyer, seller, and admin access separately.
4. Obtain a genuinely separate staging database at no cost, or obtain explicit approval before any paid service.
5. Configure Preview database access only to that staging database.
6. Add signup, sign-in, email confirmation, password reset, and sign-out flows with abuse protection.
7. Complete admin authorization and audit logging before exposing admin operations.
8. Add scoped deployment credentials to GitHub Actions only when automated deployment is approved.
9. Configure production domain and Auth redirect URLs.
10. Establish off-site backups and test restore before customer data is stored.
11. Enable branch protection/rulesets when the repository plan supports it.

## Data safety

- No customer data has been inserted.
- Do not merge the draft PR or deploy production without explicit approval.
- Keep the current Preview isolated from production data.
