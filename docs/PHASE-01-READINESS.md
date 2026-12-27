# VORTEX — Production Readiness

## Current release

- Repository: `hmztk9691-oss/vortex`
- Production branch: `main`
- Production Worker: `vortex`
- Production URL: https://vortex.hmztk9691.workers.dev
- Arabic entry point: https://vortex.hmztk9691.workers.dev/ar
- English entry point: https://vortex.hmztk9691.workers.dev/en
- Health endpoint: https://vortex.hmztk9691.workers.dev/api/health
- Latest observed Cloudflare deployment: Worker version 42, routed to 100% of traffic.
- Worker auth binding: `AUTH_SIGNUP_ENABLED=false`.
- Latest application validation for commit `d1a80a12046894ff9466e936199c1850c220fffb`: Prisma Client generation, localization contract check, TypeScript, ESLint, and Cloudflare production build all passed.
- A later documentation-only commit updates this readiness record. Its own workflow must be checked separately.
- A browser-based visual smoke test of production routes has not been completed in this audit.

## Implemented marketplace surfaces

- Localized storefront and landing page.
- Game directory with search and matching artwork where available.
- Dedicated game detail pages and game-category pages.
- Marketplace and category listing directories.
- Product/listing detail route.
- Buyer order-history page.
- Account dashboard and account-area routes.
- Seller center with draft creation and seller-owned listing management.
- Help, community, about, contact, terms, and privacy content pages.
- Simplified desktop navigation and mobile bottom navigation.
- Unknown store paths return not-found rather than generic fallback content.

## Catalog and seller rules

- Current catalog: 102 curated games and 408 categories.
- Current active seller listings: 0.
- Seller-defined prices are stored in EGP; no market price is invented.
- New seller listings remain drafts until approved.
- Game artwork is displayed only when a relevant image exists; no unrelated placeholder artwork is forced onto games.
- Buyer-facing game and category pages show actual active listings only.

## Authentication and payments

- Public registration remains disabled.
- Do not enable sign-up until account provisioning, email confirmation, RLS, and abuse controls are reviewed and tested.
- Checkout is still a preview/information surface; it does not yet create a payable order or produce a verified amount/reference.
- Payment gateways are not integrated or enabled.
- Manual transfer details are informational only. A screenshot, transfer reference, or button click must never automatically confirm payment; authorized staff must verify funds.
- Commission percentage has not been selected. Do not assume a default rate.
- Seller payout processing is not active.
- Keep payment and seller-payout activation blocked until order accounting, commission snapshots, reconciliation, and staff verification are implemented and tested.

## Database and security

- The production Supabase project contains the active game/category catalog used by the storefront.
- Do not apply new production schema migrations as part of routine UI work.
- Any new schema change must be reviewed as a migration, tested against an isolated staging database, and explicitly approved before production application.
- Keep RLS enabled and fail-closed on exposed tables.
- Keep service-role credentials server-side only.
- Trust authorization roles only from verified server-side claims and protected app metadata.
- Preserve origin/CSRF checks, request validation, rate limiting, and no-store behavior on sensitive API routes.
- Do not connect a preview environment to production data.

## Required before a public transactional launch

1. Complete browser-based smoke tests for Arabic and English routes on mobile and desktop.
2. Exercise authentication and account recovery in a separate test environment; keep public sign-up disabled until approved.
3. Test seller listing submission, editing, moderation, and publication with separate buyer/seller/admin accounts.
4. Verify buyer/seller order visibility and cross-account access controls.
5. Complete order lifecycle, cancellation/dispute handling, idempotency, and immutable price snapshots.
6. Define commission rules and snapshot the selected rate per order before calculating seller balances.
7. Implement payment-provider integration only after contracts are completed, including signed webhook verification and reconciliation.
8. Implement staff-only manual payment verification and an auditable payout workflow.
9. Complete secure media upload rules and operational monitoring.
10. Review the latest CI, dependency audit, and CodeQL results before each release.

## Operational guardrails

- Do not claim that payment, registration, order checkout, or seller payouts are live until their complete end-to-end flows are implemented and verified.
- Do not fabricate products, sellers, listing prices, transaction statuses, or payment confirmations.
- Do not make production database or account-security changes without explicit approval.
