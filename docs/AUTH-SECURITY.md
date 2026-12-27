# VORTEX — Authentication and Authorization Security

## Current implementation

- Supabase Auth owns password hashing, credential verification, JWT signing, and refresh-token rotation. Application code never stores passwords.
- Supabase SSR sessions are stored in HttpOnly cookies with Secure in production, SameSite=Lax, Path=/, and a bounded cookie lifetime.
- The Next.js 16 root `src/proxy.ts` refreshes sessions with `auth.getClaims()`.
- The admin route group fails closed unless a verified JWT contains the server-controlled `app_metadata.role = "admin"` claim.
- Authorization never reads user-editable `user_metadata`.
- Sign-in, sign-out, and sign-up API handlers enforce exact configured origin, strict Zod validation, bounded JSON bodies, and Cloudflare auth rate limiting.
- Public signup is disabled by default using `AUTH_SIGNUP_ENABLED=false`.

## Required environment and provider settings

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `APP_ORIGIN` set to the exact HTTPS origin in Preview/production.
- Set Supabase JWT expiry to 900 seconds and configure refresh-token rotation/session limits in Supabase Auth settings before enabling public accounts.
- Configure email confirmation and password policy in Supabase Auth.
- Keep Preview disconnected from the production Supabase project until a separate staging project exists.

The legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` is accepted temporarily. Prefer the publishable key.

## Role assignment model

Roles are lower-case values matching `src/config/roles.ts`: `buyer`, `seller`, and `admin`.

- New accounts must default to buyer privileges.
- A user must never assign or update their own role.
- Only a trusted operator or server-only administrative process may set `app_metadata.role`.
- Seller privileges require a reviewed seller application.
- Admin privileges are manually assigned by a trusted project administrator until a separately audited workflow exists.

The current `public.users` table uses a text/CUID primary key and is not yet mapped to Supabase Auth UUIDs. Do not enable public signup until that identity migration, profile provisioning, and ownership RLS policies are applied in staging.

## Session endpoints

- `POST /api/auth/sign-in`: email/password sign-in; generic credential error; HttpOnly session cookies.
- `POST /api/auth/sign-out`: requires a verified session; signs out the current session only.
- `GET /api/auth/me`: returns verified user ID and trusted role claim.
- `POST /api/auth/sign-up`: disabled unless explicitly enabled after profile migration and RLS verification.
- Auth POST routes require exact `APP_ORIGIN`, JSON content type, strict schemas, and a request byte limit.
- Cloudflare auth rate limit is 5 requests per 60 seconds per IP per Cloudflare location. This is not a globally atomic limit; retain Supabase Auth limits and add monitoring/CAPTCHA/MFA before public launch.

## Not yet implemented

- Password reset and account recovery.
- Auth UUID ↔ profile mapping and profile provisioning.
- Seller application/approval workflow.
- Buyer/seller ownership-aware RLS policies.
- Admin audit log and MFA enforcement.

## Verification checklist before enabling real accounts

1. Use a separate staging project; never point Preview at production data.
2. Configure Auth redirect URLs for the exact Preview origin.
3. Test signed-out, buyer, seller, and admin sessions separately.
4. Confirm a forged cookie and user-edited `user_metadata.role` cannot gain access.
5. Confirm a buyer and seller are denied admin routes.
6. Verify Auth UUID to profile mapping and ownership predicates.
7. Enable RLS on every exposed table and test policies with real JWTs.
8. Add abuse protection and email delivery configuration before public signup.
9. Keep service-role credentials server-only and out of logs, browser bundles, and Git.
10. Run database advisors and CI before production rollout.

## Safety status

No hosted database schema, Auth users, or RLS policies were changed. The admin dashboard still displays mock data only.
