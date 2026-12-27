# VORTEX Backend — Security Baseline

## Stack decision

VORTEX is a Next.js 16 App Router application deployed to Cloudflare Workers, with Supabase Auth/PostgreSQL and Prisma in the repository. Keep this stack; a second Express server would duplicate routing, auth, deployment, and security boundaries.

## Implemented

- Supabase Auth uses bcrypt to hash passwords, verifies credentials, signs JWTs, and rotates refresh tokens. Application code never stores passwords.
- Server sessions use HttpOnly cookies, Secure in production, SameSite=Lax, Path=/, and a bounded cookie lifetime. Browser-side Supabase Auth is deliberately disabled; client components must call same-origin API routes.
- The Next.js 16 root proxy refreshes sessions using verified `auth.getClaims()`.
- Admin authorization reads only server-controlled `app_metadata.role`, never editable `user_metadata`.
- Auth POST handlers enforce an exact configured origin, strict Zod schemas, bounded JSON bodies, and Cloudflare rate-limit bindings.
- Generic no-store errors; limited server-side error identifiers; no wildcard CORS.
- Next.js response headers provide the Helmet-equivalent baseline.
- Preview remains disconnected from the production database.

## Endpoint inventory

| Method | Endpoint | Access | Status |
|---|---|---|---|
| GET | `/api/health` | Public; no DB access | Existing |
| POST | `/api/auth/sign-up` | Public; rate-limited; disabled until identity migration/RLS is verified | Implemented, gated |
| POST | `/api/auth/sign-in` | Public; same-origin; rate-limited | Implemented |
| POST | `/api/auth/sign-out` | Verified session; same-origin; rate-limited | Implemented |
| GET | `/api/auth/me` | Verified session and trusted role claim | Implemented |
| GET/POST | `/api/listings` | Public active listings / seller-only draft creation | Implemented; requires RLS draft in staging |
| GET/POST | `/api/orders` | Authenticated participants; atomic RPC + buyer-scoped idempotency key | Implemented; requires RLS/RPC draft in staging |
| GET/POST | `/api/seller-applications` | Authenticated; own application only | Implemented; requires RLS draft in staging |
| GET/POST | `/api/seller-applications` | Authenticated user; own application only | Implemented; requires RLS draft in staging |
| POST | `/api/payments/webhook` | Provider signature; no browser session | Not implemented; provider not selected |
| POST | `/api/uploads` | Authenticated seller; content sniffing, size limit, random key | Not implemented; storage policy not selected |

## Database and RLS

`supabase/sql/marketplace-rls-draft.sql` contains a reviewable SQL design for Auth UUID mapping, profile provisioning, marketplace tables, and table-specific RLS. The core migration was applied to the production Supabase project on 2026-12-27. All marketplace tables have RLS enabled. A second migration optimized policy evaluation and removed duplicate permissive read policies.

Every table in the draft enables RLS. Orders have no direct client INSERT/UPDATE; order creation is restricted to a database function that derives price and seller from the listing. Payments and audit logs have no client write policy. Profile roles cannot be changed through user profile updates.

The production Supabase project now contains the marketplace schema and RLS policies. No separate staging project was created.

## Security decisions

1. **Password storage:** Supabase Auth performs password hashing; never add a plaintext password column or duplicate password storage.
2. **Session storage:** HttpOnly cookies prevent JavaScript from reading access/refresh tokens. Server-only auth endpoints manage sessions; do not use localStorage.
3. **Short access token:** configure Supabase JWT expiry to 900 seconds and keep refresh-token rotation enabled in Auth settings.
4. **Authorization:** validate JWT signatures using `getClaims()`; role is trusted only from `app_metadata`.
5. **Validation:** use strict Zod objects, reject unknown fields, and cap request bytes before parsing.
6. **SQL injection:** use Supabase query builder or Prisma parameterized ORM calls. Never interpolate user input into SQL.
7. **Rate limiting:** Cloudflare Worker rate-limit bindings enforce 5 auth requests/minute and 60 API requests/minute per IP per Cloudflare location. They are a first layer, not globally atomic.
8. **HTTP hardening:** set nosniff, frame denial, strict referrer policy, and restrictive permissions policy. No permissive CORS headers are emitted.
9. **Errors:** clients receive generic errors; server logs contain only limited error identifiers, not passwords or request bodies.
10. **IDOR:** order queries rely on participant-scoped RLS; listing writes derive seller_id from verified claims; order creation uses an atomic RPC that derives price and seller from the database and deduplicates retries with a buyer-scoped idempotency key.
11. **Payments:** no webhook exists yet. Paymob/Fawry must be selected before implementation; verify provider HMAC/signature in constant time, correlate amount/currency/order, enforce idempotency, and only then update payment/order state.
12. **Uploads:** no upload endpoint exists yet. Before enabling it, sniff actual file content, enforce byte limits, use random object keys, and define Storage RLS.
13. **Secrets:** only publishable Supabase key may use NEXT_PUBLIC_. Payment and service-role secrets stay server-only and out of Git.

## Required before production

- Buyer/seller/admin and cross-account IDOR integration tests against production-safe test identities.
- Verify Auth UUID/profile provisioning and buyer/seller/admin and cross-account IDOR behavior with dedicated test identities before enabling public signup.
- Configure Supabase Auth JWT expiry, refresh rotation, email confirmation, and password policy.
- Select a payment provider and verify webhook signature/replay behavior.
- Select upload/storage rules and test file-type spoofing.
- Implement password recovery, MFA for admins, seller approval, and audit log writes.
- Verify current Cloudflare Preview build and runtime behavior before merging.
