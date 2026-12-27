# VORTEX — Authentication and Authorization Security

## Current implementation

- Supabase SSR browser and server clients are request-safe and use cookie-backed sessions.
- The Next.js 16 root `src/proxy.ts` refreshes sessions with `auth.getClaims()` before next-intl routing.
- Public pages remain available when Auth is not configured.
- The admin route group fails closed unless a valid Supabase JWT contains the server-controlled claim `app_metadata.role = "admin"`.
- Authorization never reads `user_metadata`, because users can edit it.
- No service-role key is used by browser code.

## Required environment

Set these values in the Cloudflare Preview environment only when you are ready to test Auth against a dedicated staging Auth project:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

The legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` is accepted temporarily for compatibility. Prefer the publishable key for new setup.

Do not configure Preview to use the production Supabase project while a separate staging project is unavailable. With no Auth configuration, the public storefront works and admin access is denied.

## Role assignment model

Roles are lower-case values matching `src/config/roles.ts`: `buyer`, `seller`, and `admin`.

- New accounts must default to buyer privileges.
- A user must never be able to assign or update their own role.
- Do not authorize from `user_metadata`, form fields, query parameters, or client-side state.
- Only a trusted operator or a server-only administrative process may set `app_metadata.role`.
- Seller privileges should be granted only after a reviewed seller application. A buyer cannot self-promote to seller.
- Admin privileges must be assigned manually by a trusted project administrator until a separately audited admin-provisioning workflow exists.

The current `public.users` table uses a text/CUID primary key and is not yet mapped to Supabase Auth UUIDs. Do not create profile rows or enable marketplace database access until the identity mapping migration and RLS policies are reviewed.

## Not yet implemented

- Signup screens and signup endpoint.
- Email confirmation, password reset, and account recovery.
- User profile provisioning and Auth UUID mapping.
- Seller application and approval workflow.
- Buyer/seller ownership-aware RLS policies.
- Application-level rate limiting / CAPTCHA policy for public signup. Supabase Auth's provider-side limits remain an additional layer.
- Admin audit log and MFA requirement for privileged operations.

## Verification checklist before enabling real accounts

1. Use a separate staging project; never point Preview at production data.
2. Configure Auth redirect URLs for the exact Preview origin.
3. Test signed-out, buyer, seller, and admin sessions separately.
4. Confirm a forged cookie and a user-edited `user_metadata.role` cannot gain access.
5. Confirm a buyer and seller are redirected away from admin routes.
6. Verify Auth UUID to profile mapping and ownership predicates.
7. Enable RLS on every exposed table and test policies with real JWTs.
8. Add abuse protection and email delivery configuration before public signup.
9. Keep service-role credentials server-only and out of logs, browser bundles, and Git.
10. Run database advisors and CI before any production rollout.

## Session endpoints

- `POST /api/auth/sign-in` validates a same-origin JSON request and signs in with email/password.
- `POST /api/auth/sign-out` signs out only the current session.
- Both endpoints return generic errors, disable response caching, and require Supabase Auth configuration.
- No public signup endpoint is exposed until profile provisioning and abuse protection are designed.

## Safety status

This document and the code helpers do not change the hosted database, create Auth users, assign roles, or enable real marketplace transactions. The admin dashboard currently displays mock data only.
