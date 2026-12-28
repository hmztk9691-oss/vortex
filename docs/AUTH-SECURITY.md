# VORTEX — Authentication and Authorization Security

## Current implementation

- Supabase Auth owns password hashing, credential verification, JWT signing, and refresh-token rotation. New password hashes use bcrypt; application code never stores passwords.
- Supabase SSR sessions use HttpOnly cookies, Secure in production, SameSite=Lax, Path=/, and a bounded cookie lifetime.
- The Next.js 16 root `src/proxy.ts` refreshes sessions with `auth.getClaims()`.
- Admin routes fail closed unless a verified JWT contains server-controlled `app_metadata.role = "admin"` and the signed `aal` claim is `aal2`. The MFA enrollment page remains reachable to an authenticated admin at AAL1 so a verified factor can be challenged after a fresh sign-in.
- Authorization never reads user-editable `user_metadata`.
- Auth POST routes enforce exact configured origin, strict Zod validation, bounded JSON bodies, and Cloudflare rate limiting.
- Supabase Data API schema usage is granted explicitly to `anon` and `authenticated`, never to `PUBLIC`; table grants and RLS continue to constrain access.
- Public signup is disabled by default with `AUTH_SIGNUP_ENABLED=false`.

## Auth UUID/profile synchronization

Migration `20261228113200_auth_profile_backfill_and_sync.sql` is applied to the production Supabase project. Migration `20261228114000_restore_public_schema_usage_for_supabase_api_roles.sql` restores only the schema-level access required by the app's Supabase Data API clients; it does not grant table access beyond existing grants and RLS.

- Existing Auth users are backfilled idempotently into `public.users` using the immutable Auth UUID mapping.
- Profile roles are mapped from server-controlled `auth.users.raw_app_meta_data.role` to the Prisma enum (`admin → ADMIN`, `seller → SELLER`, otherwise `BUYER`).
- The Auth INSERT trigger provisions new profiles.
- The Auth UPDATE trigger synchronizes email, email-confirmation state, and trusted app-metadata role changes.
- Profile deletion continues to follow the existing `authUserId → auth.users(id) ON DELETE CASCADE` relationship.
- Production verification confirmed one Auth user, one matching profile, zero missing profiles, zero orphan profiles, one ADMIN profile, and a verified email state.
- A transactional trigger test created a temporary synthetic seller identity, verified INSERT role/email mapping, changed its trusted role and email-confirmation state, verified UPDATE synchronization, then deleted the test identity and confirmed cascade cleanup. No test identity was retained.
- RLS checks passed after restoring schema usage: anonymous catalog access returns active games only; an authenticated test context sees only its own profile; `authenticated` cannot update profile role or email columns; `PUBLIC` still has no `public` schema usage. Tests ran inside rolled-back transactions.

## Required settings

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `APP_ORIGIN` set to the exact origin in each environment.
- Set Supabase JWT expiry to 900 seconds and enable refresh-token rotation/session controls in Supabase Auth settings.
- Enable email confirmation and configure the exact redirect URLs before opening public signup.
- Configure a trusted custom SMTP provider and verify confirmation/recovery email delivery.
- Enable leaked-password protection.
- TOTP enrollment is enabled for the administrator account. Admin pages, admin read/review APIs, privileged admin order transitions, and direct Data API admin RLS paths require AAL2.

## MFA and AAL2 enforcement

- Supabase TOTP factor support is enabled. The admin MFA page uses same-origin server routes and HttpOnly-cookie sessions; it does not expose a client-side Supabase Auth client.
- `getAuthorizationContext()` reads the signed `aal` claim from verified Supabase JWT claims and fails closed to `aal1` when the claim is missing or unexpected.
- The admin layout checks the trusted admin role only so the MFA challenge page remains reachable. The admin overview and catch-all admin workspaces call `requireAdmin()`, which redirects AAL1 sessions to the MFA page.
- Admin listing and seller-application read/review APIs require AAL2. Admin order transitions are rejected at the API boundary for AAL1 sessions.
- Database migration `enforce_aal2_for_admin_operations` adds a private `private.assert_admin_aal2()` guard to `review_listing`, `review_seller_application`, and the admin branch of `transition_order`. The order guard runs before order lookup to avoid disclosing record existence to an AAL1 admin.
- Migrations `20261228110655_enforce_aal2_in_admin_rls_policies.sql` and `20261228110700_allow_public_policy_checks_for_admin_aal2_helper.sql` add `private.is_admin_aal2()` and apply it to all admin-specific RLS policy paths, including privileged catalog reads/writes, audit logs, listings, orders, messages, payments, reviews, and seller applications.
- The RLS helper is `SECURITY DEFINER`, has an empty `search_path`, and returns only a boolean based on the signed JWT role and AAL claims. Its execute permission is limited to `anon` and `authenticated` because policies on public-read tables must evaluate it; `PUBLIC` cannot execute it. The separate `private.assert_admin_aal2()` guard remains non-executable directly by `anon` or `authenticated`.
- Isolated SQL checks passed: anonymous users retain active catalog visibility; buyer and seller contexts cannot see protected admin/order/payment/application data; an AAL1 admin does not satisfy the helper; an AAL2 admin does. Tests used mocked claims and rolled-back transactions; no business records were changed.

## Role model

Roles are lower-case values matching `src/config/roles.ts`: `buyer`, `seller`, and `admin`.

- New accounts default to buyer privileges.
- Users cannot assign or update their own role.
- Only a trusted operator/server-side process may set `app_metadata.role`.
- Seller privileges require reviewed seller approval.
- Admin privileges are assigned manually until an audited workflow exists.
- The profile table's uppercase Prisma enum is a separate representation and must remain synchronized only from trusted Auth app metadata.

## Endpoints

- `POST /api/auth/sign-up`: disabled until identity mapping, RLS, email delivery, and the complete signup/session flow are verified.
- `POST /api/auth/sign-in`: strict email/password schema, same-origin, rate-limited.
- `POST /api/auth/sign-out`: requires a verified session and signs out the current session only.
- `GET /api/auth/me`: returns verified user ID and trusted role.
- Auth POST handlers use strict schemas, body byte limits, generic errors, and no-store responses.

## Verification still required before enabling public signup

1. Configure exact Auth redirect URLs for Production and any approved Preview environment.
2. Configure custom SMTP and test confirmation, recovery, and password-update emails end to end.
3. Enable email confirmations and leaked-password protection.
4. Verify JWT expiry, refresh-token rotation, session lifetime, and session termination behavior in Auth settings.
5. MFA/AAL2 enforcement is implemented. Verify a fresh admin sign-in is redirected to `/admin/security/mfa`, complete a TOTP challenge, and confirm admin access is restored only at AAL2.
6. Use separate test identities for buyer, seller, and admin; verify forged cookies and edited `user_metadata.role` cannot gain access.
7. Verify buyer/seller/admin and cross-account IDOR behavior against isolated test data.
8. Confirm all exposed tables have RLS and all privileged RPCs enforce explicit role/ownership checks.
9. Keep service-role credentials server-only.
10. Run database advisors and CI before production rollout.

## Current launch posture

- Production Auth profile mapping is repaired and verified.
- `AUTH_SIGNUP_ENABLED=false` remains set in the deployed Worker.
- Seller application and order creation gates remain disabled.
- No payment configuration or live payment path is enabled.
- Do not open registration until the remaining Auth settings and end-to-end tests above pass.
