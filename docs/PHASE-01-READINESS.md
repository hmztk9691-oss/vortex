# VORTEX — Phase 01 Readiness

This document records the foundation state before feature development begins.

## Repository and CI

- Work branch: `fix/phase-01-stabilization`
- Production branch: `main`
- Dependency management: pnpm 9.15.9
- Supported Node.js: 22.18+
- Dependabot checks npm dependencies and GitHub Actions weekly.
- Dependency audit checks production dependencies.
- CodeQL runs on pull requests to `main` and weekly.
- Application validation runs TypeScript, ESLint, and the Cloudflare production build.

## Runtime target

- Target: Cloudflare Workers using OpenNext.
- Next.js 16.5.3 with `@opennextjs/cloudflare` 1.21.2.
- Prisma Client is generated for the Cloudflare runtime.
- Wrangler configuration is in `wrangler.jsonc`.
- No Worker has been deployed yet.
- No production domain has been attached.

## Database security

- Supabase project: `vortex` (PostgreSQL 17).
- The `public.users` table is empty.
- RLS is enabled and currently has no policies; access is intentionally fail-closed.
- `anon` and `authenticated` have no direct table privileges on `public.users` and no `USAGE` on the `public` schema; the `PUBLIC` role also has no `USAGE` on `public`.
- `service_role` and the dedicated `vortex_runtime` role retain explicit schema usage.
- Default privileges for objects created by `postgres` in `public` are hardened.
- Supabase-managed defaults for `supabase_admin` could not be changed with the available database permissions. Application schema migrations must continue to run as `postgres`, followed by an access review.
- A dedicated `vortex_runtime` role exists with `NOLOGIN`, `NOINHERIT`, and `NOBYPASSRLS`. It has no table privileges. Do not grant it `BYPASSRLS` or use the Supabase `service_role` key for application database access.

## Remaining infrastructure gates

1. Set a strong password for `vortex_runtime` in the Supabase dashboard/SQL editor; do not send it through chat.
2. Create the Cloudflare Hyperdrive configuration using the Supabase direct PostgreSQL endpoint and the dedicated runtime role.
3. Add the Hyperdrive binding ID to `wrangler.jsonc` and wire the runtime database adapter to that binding.
4. Add a scoped Cloudflare API token and account ID as GitHub Actions secrets before enabling automated deployment.
5. Configure Supabase Auth URLs and the final user/profile RLS policies after the app's authentication flow is implemented.
6. Choose and configure the production domain and authentication redirect URLs.
7. Establish automatic or scheduled off-site database backups and test a restore before customer data is stored.
8. Enable branch protection/rulesets for `main`. GitHub currently rejects ruleset creation for this private repository unless the account/repository is on a plan that supports private-repository rulesets.

## Data safety

- No customer data has been inserted.
- No production deployment has been made.
- Do not use the Supabase `postgres` or `service_role` credentials in the running application.
- Do not enable broad RLS policies such as `USING (true)`.
