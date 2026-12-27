# VORTEX page map

This document is the page-level implementation plan. Routes are intentionally present before live integrations so each area can be designed and reviewed independently.

## Public storefront

| Route | Page responsibility | Later integration |
|---|---|---|
| `/` | Landing page and discovery | Published games, listings, sellers |
| `/marketplace` | Browse all marketplace listings | Search, filters, sorting, pagination |
| `/games` | Game directory | Published game catalogue |
| `/games/[slug]` | Game-specific marketplace | Game metadata and related listings |
| `/categories` | Category directory | Category taxonomy |
| `/categories/[slug]` | Category results | Listing filters and category relations |
| `/products/[slug]` | Product/listing detail | Listing record, seller, availability |
| `/sellers/[slug]` | Public seller profile | Seller profile, rating, published listings |
| `/offers` | Featured offers | Valid active offers and promotion rules |
| `/search` | Search results | Server-side search and query validation |
| `/community` | Community feed | Moderated posts and discussions |
| `/community/[slug]` | Discussion detail | Thread, replies, moderation |
| `/cart` | Cart review | Server-validated listing and price snapshots |
| `/checkout` | Manual-transfer checkout | Transfer instructions, receipt/reference submission and manual verification |
| `/checkout/success` | Payment confirmation result | Admin-verified incoming transfer and order status |
| `/checkout/cancel` | Cancelled checkout | Safe recovery; no false payment state |
| `/login`, `/register` | Authentication | Supabase Auth; signup remains gated |
| `/forgot-password` | Account recovery | Supabase recovery flow |
| `/help`, `/contact` | Support entry points | Support tickets and notifications |
| `/about`, `/terms`, `/privacy` | Company and legal information | Reviewed final legal copy |

## Buyer account

- `/dashboard`: account overview.
- `/profile`: public profile and account identity.
- `/orders`: order history and status.
- `/wishlist`: saved listings.
- `/addresses`: saved address details, only if a future product needs delivery details.
- `/notifications`: account and order notifications.
- `/settings`: preferences and security.

## Seller center

- `/seller`: seller onboarding / application.
- `/seller/dashboard`: seller overview.
- `/seller/products`: listing management.
- `/seller/orders`: order fulfilment.
- `/seller/earnings`: earnings ledger.
- `/seller/payouts`: payout history and requests.
- `/seller/profile`: public store profile.
- `/seller/settings`: seller preferences.

## Admin

- `/admin/overview`
- `/admin/users`, `/admin/sellers`, `/admin/seller-applications`
- `/admin/products`, `/admin/categories`, `/admin/games`, `/admin/coupons`
- `/admin/orders`, `/admin/payments`, `/admin/refunds`, `/admin/disputes`
- `/admin/commissions`, `/admin/payouts`
- `/admin/kyc`, `/admin/support`, `/admin/audit-logs`, `/admin/reports`, `/admin/settings`

## Implementation boundaries

- Current generic and section pages are structural/visual previews. Demo labels and empty states are intentional.
- No demo value represents a real customer, payment, balance, product, seller, or transaction.
- Build the UI first; connect each page later through typed server-side data access and validated API contracts.
- Every private route must enforce authorization on the server. Hiding a link is not authorization.
- Prices, seller identity, stock, permissions and order state must be revalidated server-side at mutation time.
- Checkout is manual-transfer only: the buyer transfers outside VORTEX to the marketplace operator's disclosed phone/Instapay details. VORTEX records the payment reference and optional private receipt, but only an authorized admin verifies actual incoming funds and marks the payment received.
- Seller execution must be tied to an immutable order-item assignment and seller identity. Record who accepted, started and completed each task, with timestamps and audit events.
- Commission is snapshotted per order item at purchase time. Seller payable is calculated from the verified amount and the commission/adjustments; never recalculate historical orders from today's commission setting.
- Seller payouts are manual and may be partial or batched. Every payout record must allocate exact amounts to one or more seller payable entries; remaining payable stays outstanding. Store transfer reference, verifier, timestamp and private evidence where appropriate.
- Keep an append-only financial ledger with integer minor units (EGP piastres), idempotent state transitions, refund/dispute adjustments and reconciliation. Never treat a screenshot as proof of receipt; reconcile against the operator's actual payment account.
- Do not call the feature an escrow or wallet, and do not imply automatic custody or payout. Review Egyptian legal, tax and payment-provider requirements before operating real customer funds.
- Admin and seller mutations require role/ownership checks, audit logging and tests.
- Do not connect the preview deployment to the production Supabase project. Apply schema changes only after isolated staging and review are available.
