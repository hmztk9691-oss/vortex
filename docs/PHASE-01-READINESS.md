# VORTEX — Phase 01 Readiness

## Repository and CI

- Work branch: `fix/phase-01-stabilization`
- Production branch: `main`
- Open draft PR: #1
- Dependency management: pnpm 9.15.9
- Supported Node.js: 22.18+
- Application Validation, Dependency Security Audit, and CodeQL must be checked against the current head commit before merge.

## Cloudflare Preview

- Worker: `vortex`
- Preview URL: https://fix-phase-01-stabilization-vortex.hmztk9691.workers.dev
- User confirmed the homepage renders normally on mobile.
- Preview must remain disconnected from production database.
- Production `workers.dev` remains disabled; Preview URLs are enabled.
- Homepage rendering does not verify Auth, database access, or transactions.
- No production deployment or PR merge has occurred.

## Current routes

- `/[locale]`: marketplace landing page, mock data.
- `/[locale]/admin/overview`: mock data; requires verified JWT with `app_metadata.role=admin`.
- `GET /api/health`: public, no database access.
- `POST /api/auth/sign-up`: gated off until identity migration/RLS verification.
- `POST /api/auth/sign-in`: strict Zod, exact origin, body cap, Cloudflare auth limiter.
- `POST /api/auth/sign-out`: verified session, exact origin, Cloudflare auth limiter.
- `GET /api/auth/me`: verified user ID and trusted role claim.
- `GET /api/listings`: active public listings, strict query validation, API rate limit.
- `POST /api/listings`: seller/admin only; creates DRAFT listings with seller ID derived from JWT.
- `GET /api/orders`: authenticated; results restricted by participant RLS.
- `POST /api/orders`: authenticated; calls atomic `create_order` RPC with buyer-scoped idempotency key; direct order INSERT is denied.
- `GET/POST /api/seller-applications`: authenticated; can read/submit only own application.
- `GET /api/seller-applications`: authenticated; reads the current user's application only.
- `POST /api/seller-applications`: authenticated; submits one seller application; user ID is derived from verified claims.

## Security baseline

- Supabase Auth handles password hashing and JWT/refresh lifecycle.
- Server sessions use HttpOnly cookies; Secure in production; SameSite=Lax.
- JWT claims verified by `auth.getClaims()`; roles trusted only from `app_metadata`.
- Strict Zod schemas reject unknown properties; JSON request bodies are byte-limited.
- Cloudflare auth rate limiter: 5 requests/60s/IP/location. General API limiter: 60 requests/60s/IP/location. Counters are per Cloudflare location, not globally atomic.
- Next.js sets security headers; no wildcard CORS is enabled.
- See `docs/BACKEND-SECURITY-BASELINE.md` and `docs/AUTH-SECURITY.md`.

## Database and RLS

- Current Supabase project `vortex` is production; no separate free staging project is available.
- Existing `public.users` is empty, uses text/CUID IDs, and has RLS enabled with no policies.
- `supabase/sql/marketplace-rls-draft.sql` contains proposed Auth UUID mapping, marketplace tables, and table-specific RLS policies. It is review-only and NOT applied.
- Do not add Preview database bindings to production.
- Listings and orders handlers are present but remain inactive until the SQL/RLS draft is applied and verified in a separate staging project.

## Remaining gates

1. Review and test SQL draft against a separate staging database.
2. Apply the SQL/RLS draft in staging and integration-test listings, orders, and seller applications; then build messaging and admin APIs.
3. Add order/payment idempotency and state transitions.
4. Select Paymob or Fawry and implement signed webhook verification.
5. Select storage policy and implement secure uploads.
6. Add password recovery, email confirmation, MFA, seller approval, and audit logging.
7. Run buyer/seller/admin and cross-account IDOR integration tests.
8. Verify current Preview build and runtime before merge.
9. Do not merge PR #1 or deploy production without explicit approval.

## Data safety

- No customer data inserted.
- No hosted database schema or RLS policy changed.
- Keep Preview isolated from production data.
