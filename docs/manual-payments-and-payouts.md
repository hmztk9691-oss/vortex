# VORTEX manual payments, order attribution and seller payouts

## Product model

VORTEX does not process card/online payments in the first release. The buyer transfers funds outside the platform to the operator's published phone/Instapay destination. VORTEX records the transfer submission, order attribution, verification decision, commission and seller payable. The operator manually pays sellers, including partial or batched payouts.

This is an operational workflow, not an automated payment gateway, stored-value wallet or escrow service. Confirm applicable Egyptian legal, tax and payment-provider rules before accepting real customer funds.

## Checkout and payment states

- `awaiting_transfer`: order created; transfer instructions shown.
- `transfer_submitted`: buyer entered a transfer reference and optionally uploaded a receipt.
- `under_review`: authorized staff are reconciling the claim.
- `payment_confirmed`: staff verified the incoming transfer against the operator's actual account.
- `payment_rejected`: reference/amount does not reconcile; buyer can resubmit or contact support.
- `cancelled`: order cancelled under policy before fulfilment.
- `partially_refunded` / `refunded`: only after a real refund is made and recorded.

A receipt image alone must never move an order to `payment_confirmed`. Record verifier ID, verification timestamp, received amount, currency, transfer reference and a private evidence pointer. Prevent duplicate use of a transfer reference unless an authorized reconciliation process explicitly resolves it.

## Who executed the order

Each order item stores:
- listing and price snapshot;
- buyer user ID;
- assigned seller user ID and seller profile ID;
- assignment/acceptance/start/completion actor IDs and timestamps;
- completion evidence pointer if needed;
- buyer confirmation or dispute outcome.

Never infer the executor from the listing's current owner after the order was placed. Assignment is snapshotted and changes are audited. For multi-seller carts, split fulfilment and seller payable per order item/seller.

## Commission and seller payable

At order creation, snapshot the commission rule and rate used for each item. Use integer EGP piastres, never floating point.

Example: verified gross amount EGP 1,000.00; commission 10%; platform commission EGP 100.00; seller payable EGP 900.00, before explicitly recorded adjustments/refunds.

Historical commission values must not change when the platform changes its rate later. Calculate payable only from reconciled payment and explicit ledger entries.

## Partial and batched payouts

A payout batch belongs to one seller and can allocate funds against multiple completed, eligible order items. It records:
- seller ID;
- amount and currency;
- payout method label (manual bank/Instapay transfer; do not store credentials);
- operator transfer reference;
- paid-at timestamp and staff actor;
- private proof/evidence pointer;
- allocation rows linking exact amounts to seller payable entries.

A payout may be partial. Example: seller payable EGP 900.00, payout EGP 500.00; remaining payable is EGP 400.00. Enforce that total allocations never exceed the outstanding payable. A batch cannot be marked paid until an authorized operator confirms the actual outgoing transfer.

## Core data model (future schema)

- `orders`: buyer, currency, totals, lifecycle status, created timestamp.
- `order_items`: listing snapshot, assigned seller, gross amount, commission snapshot, seller payable, fulfilment actors/timestamps.
- `payment_submissions`: order, buyer, transfer reference, claimed amount, private receipt path, state.
- `payment_verifications`: submission, verified amount, verifier, decision, timestamp, internal notes.
- `financial_ledger_entries`: immutable signed entries, source type/ID, seller/order references, currency, idempotency key, actor and timestamp.
- `seller_payouts`: seller, amount, state, transfer reference, paid timestamp, operator actor, private evidence path.
- `seller_payout_allocations`: payout-to-payable allocations and allocated amount.
- `order_events` / `audit_logs`: append-only actor, action, old/new state, timestamp and correlation ID.

Do not allow users or sellers to directly update financial ledger rows or payment verification state. Use server-side transactions/RPCs with strict authorization, row locking where needed, idempotency keys, and audit logging.

## Required screens

### Buyer checkout
- Order total and itemized seller/listing breakdown.
- Operator's current transfer instructions.
- Copyable phone/Instapay destination.
- Transfer reference and optional receipt submission.
- Clear pending-review state; never display success before staff verification.

### Admin payment review
- Pending submissions, order/buyer, claimed amount, reference and private receipt.
- Match against actual incoming account transaction.
- Confirm exact received amount or reject with reason.
- Immutable reviewer and timestamp.

### Admin order operations
- Buyer, assigned seller, listing/task, current fulfilment state.
- Timeline of acceptance, work started, completion and buyer confirmation.
- Dispute and refund handling.

### Admin seller payouts
- Seller's outstanding payable by order.
- Create partial or batched payout.
- Allocate exact amounts to payable entries.
- Confirm actual outgoing transfer and record reference/evidence.
- Show remaining outstanding amount after each payout.

### Seller earnings
- Completed eligible orders, gross, commission and net payable.
- Paid, partially paid and outstanding amounts.
- Payout history with references and dates.
- No ability to edit ledger or mark own payout as paid.

## Security and reconciliation rules

- Never store bank/Instapay PINs, passwords, full credentials or unnecessary personal financial data.
- Keep receipts and payout evidence in a private bucket; authorize every download.
- Verify incoming funds against the operator's account, not user-provided screenshots.
- Verify outgoing seller transfers before marking payouts paid.
- Use decimal-safe integer minor units and a fixed currency per transaction.
- Enforce idempotency and transactional updates to prevent double confirmation or double payout.
- Restrict payment verification and payout confirmation to authorized finance/admin roles; require re-authentication or a second approver for high-value thresholds if operationally appropriate.
- Maintain immutable audit trails and daily reconciliation between bank/app statements, payment confirmations, ledger entries and payout allocations.
- Never expose internal notes, receipts or another seller's financial data to buyers/sellers.
