# VORTEX — Phase 01 Readiness

This document records the verified foundation state before feature development.

## Repository and CI

- Work branch: `fix/phase-01-stabilization`
- Production branch: `main`
- Open draft PR: #1
- Dependency management: pnpm 9.15.9
- Supported Node.js: 22.18+
- Dependabot checks npm dependencies and GitHub Actions weekly.
- Latest Application Validation and Dependency Security Audit results must be checked against the current head commit before merge.
- CodeQL is configured; a previous run failed during analysis and the root cause remains under investigation.

## Cloudflare preview

- Worker: `vortex`
- Cloudflare Git build trigger: `fix/phase-01-stabilization`
- Preview URL: https://fix-phase-01-stabilization-vortex.hmztk9691.workers.dev
- User confirmed the homepage opened and rendered normally on mobile.
- Preview must remain disconnected from the production database.
- Production `workers.dev` remains disabled; preview URLs are enabled.
- A successful build and homepage render do not verify database-backed routes, authentication, or marketplace transactions.
- No production deploy was made as part of this phase.

## Free preview data strategy

- Supabase organization currently contains two active projects: `vortex` and `HANA`.
- No third free project or paid Branching resource has been created.
- The homepage and admin overview use mock datasets only.
- Keep Preview on mock data until a separate free staging database is available.
- Do not add a Preview Hyperdrive binding to the production Supabase database.

## Current application routes

- `/[locale]`: marketplace landing page (mock data).
- `/[locale]/admin/overview`: mock dashboard; requires a verified Supabase JWT with trusted `app_metadata.role=admin`.
- `/api/health`: lightweight runtime health response; no database access.
- `POST /api/auth/sign-in`: strict input, origin check, Cloudflare rate limit, Supabase Auth.
- `POST /api/auth/sign-out`: verified session, origin check, Cloudflare rate limit.
- `GET /api/auth/me`: verified identity and role.
- `POST /api/auth/sign-up`: disabled by default until identity mapping and RLS are deployed.

## Security baseline

- Supabase Auth manages password hashing and JWT/refresh-token lifecycle; application code never stores plaintext passwords.
- Server auth cookies are HttpOnly, Secure in production, SameSite=Lax, and Path=/.
- JWT claims are verified with `auth.getClaims()`; roles come only from trusted `app_metadata`.
- Auth POST routes use strict Zod schemas, bounded JSON request bodies, exact configured `APP_ORIGIN`, and Cloudflare rate-limit bindings.
- Next.js adds security response headers; no wildcard CORS is enabled.
- Cloudflare rate-limit counters are per-location and are a first layer, not a global anti-abuse system.

## Database security

- Supabase project `vortex` is the production project; no separate staging project is currently available.
- Existing `public.users` is empty, uses a text/CUID ID, and has RLS enabled without policies.
- No hosted schema or RLS policy was modified by this work.
- Marketplace APIs remain disabled until Auth UUID mapping and table-specific ownership RLS policies are implemented and tested.
- Never expose Supabase service-role credentials to browser code.

## Remaining gates before real marketplace data

1. Create and review the Auth UUID/profile mapping and marketplace schema in a separate staging database.
2. Add RLS to every exposed table with ownership-aware SELECT/INSERT/UPDATE/DELETE policies.
3. Add an atomic order/stock state machine and idempotency.
4. Select Paymob or Fawry before implementing signed webhook verification.
5. Select Supabase Storage policies before adding uploads.
6. Implement password recovery, email confirmation, MFA, seller approval, and admin audit logging.
7. Run integration tests for buyer/seller/admin and cross-account IDOR attempts.
8. Verify Cloudflare Preview build and runtime checks.
9. Do not merge the draft PR or deploy production without explicit approval.

## Data safety

- No customer data has been inserted.
- Keep Preview isolated from production data.
- Do not store real payments, listings, or orders until RLS and staging tests pass.
