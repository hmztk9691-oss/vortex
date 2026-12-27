# VORTEX Backend — Security Baseline

## Stack decision

VORTEX is already a Next.js 16 App Router application deployed to Cloudflare Workers, with Supabase Auth/PostgreSQL and Prisma in the repository. This backend remains on that stack; introducing a second Express server would duplicate routing, auth, deployment, and security boundaries without adding value.

## Implemented in this baseline

- Supabase Auth owns password hashing, access-token signing, refresh-token rotation, and credential verification. Application code never stores or logs passwords. Do not build a second password table or hand-roll JWT signing.
- Server-side Supabase sessions use cookie storage with HttpOnly, Secure-in-production, SameSite=Lax, and Path=/ settings. Access/refresh token lifetime and password policy must also be configured in the Supabase Auth project settings before enabling public accounts.
- Server authorization verifies JWT claims with `auth.getClaims()`. Roles are read only from trusted `app_metadata`, never user-editable `user_metadata`.
- Authentication POST handlers require an exact configured `APP_ORIGIN` / `NEXT_PUBLIC_APP_URL` origin and JSON content type.
- JSON bodies have a hard byte limit and Zod schemas must use `.strict()` to reject unknown fields.
- Cloudflare Rate Limiting bindings protect authentication and API routes. Cloudflare documents these counters as per-location; they are a first layer and do not replace global abuse detection or Supabase Auth's own limits.
- API errors are generic and no-store. Server logs record a limited error identifier, not credentials or request bodies.
- Next.js response headers provide the Helmet-equivalent baseline; no permissive CORS headers are enabled. Browser calls are same-origin only.
- Preview remains disconnected from the production database. Do not add a Preview Hyperdrive binding to the production project.

## Current endpoint inventory

| Method | Endpoint | Access | Status |
|---|---|---|---|
| GET | `/api/health` | Public, no DB access | Existing |
| POST | `/api/auth/sign-in` | Public + origin check + auth rate limit | Implemented |
| POST | `/api/auth/sign-out` | Authenticated cookie session + origin check + auth rate limit | Implemented |
| GET | `/api/auth/me` | Valid verified Supabase session | Implemented |
| GET/POST | `/api/listings` | Public active listings / seller-owned listing creation | Not implemented yet |
| GET/POST | `/api/orders` | Buyer-owned orders / buyer order creation | Not implemented yet |
| POST | `/api/payments/webhook` | Provider signature only; no browser session | Not implemented; provider not selected |
| POST | `/api/uploads` | Authenticated seller; MIME sniffing, byte limits, random object key | Not implemented; storage policy not selected |

## Database and RLS gates

The current hosted Supabase project is production and there is no separate free staging project available. No schema or RLS policy is applied to that project by this work.

Before marketplace endpoints are enabled, create a reviewed migration that maps `auth.users.id` to an application profile UUID and adds the domain tables. Every exposed table must have RLS enabled and explicit least-privilege policies. UPDATE policies need both `USING` and `WITH CHECK`; user roles must not be editable by the user. Orders, payments, audit events, and payout records must not be directly writable by browser clients. Use atomic database functions for stock/order state transitions and keep any SECURITY DEFINER function in a non-exposed schema with a fixed search_path, explicit `auth.uid()` checks, and revoked default EXECUTE grants.

## Not enabled yet

- Public signup, password recovery, MFA, and profile provisioning.
- Marketplace tables, order workflow, payment providers, seller payouts, uploads, and messaging.
- Admin operations and audit logging.
- Production Auth configuration and staging environment.

These are deliberately gated. The project currently has an empty `public.users` table, an existing role enum that differs from the Supabase Auth identity model, and no separate staging database. Enabling marketplace writes before identity mapping and RLS tests would create avoidable IDOR and privilege-escalation risk.

## Security review — attacker mindset

1. **Forged JWT/cookie:** server verifies claims with Supabase `getClaims()`; never trusts cookie contents or `getSession()` user data for authorization.
2. **Role escalation:** only trusted `app_metadata.role` is accepted; role changes are not exposed to users.
3. **CSRF / cross-origin POST:** exact configured origin required; no wildcard CORS.
4. **JSON mass assignment:** strict Zod schemas reject unexpected fields; body size is capped.
5. **Credential stuffing:** Cloudflare auth limiter plus Supabase Auth rate limits; add CAPTCHA/MFA and monitoring before public launch.
6. **SQL injection:** database access must use Supabase query builder or Prisma parameterized ORM calls; no string-concatenated SQL.
7. **IDOR:** not considered closed until every future query is scoped to verified `auth.uid()` and backed by RLS. Do not expose order/listing write routes until those policies exist.
8. **Webhook spoof/replay:** no payment state mutation endpoint exists yet. Implement only after provider selection, signature verification, event idempotency, amount/currency/order matching, and replay handling.
9. **File upload abuse:** no upload endpoint exists yet; do not accept files until server-side content sniffing, size limits, random object keys, and Storage RLS are implemented.
10. **Secrets exposure:** only publishable Supabase key may use NEXT_PUBLIC_; service-role/payment secrets remain server-only and must never be committed.

## Deployment notes

- Cloudflare Rate Limiting is configured in `wrangler.jsonc`; verify binding availability and limits in the actual Preview build before relying on it.
- Set `APP_ORIGIN` to the exact deployed origin in each environment.
- Set Supabase JWT expiry to 900 seconds (15 minutes) and configure refresh-token rotation/session limits in Supabase Auth settings before enabling public login.
- Never deploy this branch to production until CI, Preview, Auth, and RLS integration tests pass.
