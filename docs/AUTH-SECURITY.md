# VORTEX — Authentication and Authorization Security

## Current implementation

- Supabase Auth owns password hashing, credential verification, JWT signing, and refresh-token rotation. New password hashes use bcrypt; application code never stores passwords.
- Supabase SSR sessions use HttpOnly cookies, Secure in production, SameSite=Lax, Path=/, and a bounded cookie lifetime.
- The Next.js 16 root `src/proxy.ts` refreshes sessions with `auth.getClaims()`.
- Admin routes fail closed unless a verified JWT contains server-controlled `app_metadata.role = "admin"`.
- Authorization never reads user-editable `user_metadata`.
- Auth POST routes enforce exact configured origin, strict Zod validation, bounded JSON bodies, and Cloudflare rate limiting.
- Public signup is disabled by default with `AUTH_SIGNUP_ENABLED=false`.

## Required settings

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `APP_ORIGIN` set to the exact origin in each environment.
- Set Supabase JWT expiry to 900 seconds and enable refresh-token rotation/session controls in Supabase Auth settings.
- Configure email confirmation and password policy in Supabase Auth.
- Production Worker is connected to the production Supabase project; public signup remains disabled pending end-to-end auth verification.

## Role model

Roles are lower-case values matching `src/config/roles.ts`: `buyer`, `seller`, and `admin`.

- New accounts default to buyer privileges.
- Users cannot assign or update their own role.
- Only a trusted operator/server-side process may set `app_metadata.role`.
- Seller privileges require reviewed seller approval.
- Admin privileges are assigned manually until an audited workflow exists.

The existing `public.users` table has a text/CUID ID and needs a reviewed Auth UUID mapping. The Auth UUID mapping and profile trigger were applied in `supabase/migrations/20261227201315_vortex_marketplace_core_and_rls.sql`.

## Endpoints

- `POST /api/auth/sign-up`: disabled until identity mapping and RLS are deployed.
- `POST /api/auth/sign-in`: strict email/password schema, same-origin, rate-limited.
- `POST /api/auth/sign-out`: requires a verified session and signs out the current session only.
- `GET /api/auth/me`: returns verified user ID and trusted role.
- Auth POST handlers use strict schemas, body byte limits, generic errors, and no-store responses.

## Verification before enabling accounts

1. Use a separate staging project.
2. Configure exact Auth redirect URLs.
3. Test signed-out, buyer, seller, and admin sessions.
4. Confirm forged cookies and edited `user_metadata.role` cannot gain access.
5. Confirm buyers/sellers cannot access admin routes.
6. Verify Auth UUID/profile mapping and ownership predicates.
7. Enable and test RLS on every exposed table.
8. Configure email delivery, abuse protection, and MFA for privileged users.
9. Keep service-role credentials server-only.
10. Run database advisors and CI before production.

No hosted schema, Auth users, or RLS policies were changed by this work.
