-- VORTEX manual transfer submissions, verification audit, disputes and refunds.
-- Additive only: does not enable order creation, payments or seller applications.
-- Amounts use integer EGP piastres. Receipt/evidence fields are private object paths,
-- never public URLs. All state changes must be performed by guarded server RPCs.

begin;

create table public.manual_payment_submissions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  buyer_id uuid not null references auth.users(id) on delete restrict,
  transfer_reference text not null
    check (char_length(btrim(transfer_reference)) between 5 and 128),
  claimed_amount_minor bigint not null check (claimed_amount_minor > 0),
  currency text not null default 'EGP' check (currency = 'EGP'),
  receipt_object_path text
    check (
      receipt_object_path is null
      or (
        char_length(receipt_object_path) between 1 and 1024
        and left(receipt_object_path, 1) <> '/'
        and position('..' in receipt_object_path) = 0
      )
    ),
  status text not null default 'SUBMITTED'
    check (status in ('SUBMITTED', 'UNDER_REVIEW', 'CONFIRMED', 'REJECTED')),
  buyer_message text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, order_id),
  check (
    (status in ('SUBMITTED', 'UNDER_REVIEW') and reviewed_at is null)
    or
    (status in ('CONFIRMED', 'REJECTED') and reviewed_at is not null)
  ),
  check (buyer_message is null or char_length(buyer_message) <= 1000)
);

create unique index manual_payment_transfer_reference_unique
  on public.manual_payment_submissions (
    lower(regexp_replace(btrim(transfer_reference), '\\s+', '', 'g'))
  );

create unique index manual_payment_one_active_per_order
  on public.manual_payment_submissions (order_id)
  where status in ('SUBMITTED', 'UNDER_REVIEW');

create index manual_payment_buyer_submitted_idx
  on public.manual_payment_submissions (buyer_id, submitted_at desc);

create index manual_payment_status_submitted_idx
  on public.manual_payment_submissions (status, submitted_at asc);

create table public.payment_verification_events (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null,
  order_id uuid not null references public.orders(id) on delete restrict,
  reviewer_id uuid not null references auth.users(id) on delete restrict,
  decision text not null
    check (decision in ('UNDER_REVIEW', 'CONFIRMED', 'REJECTED')),
  received_amount_minor bigint,
  currency text not null default 'EGP' check (currency = 'EGP'),
  internal_note text,
  created_at timestamptz not null default now(),
  foreign key (submission_id, order_id)
    references public.manual_payment_submissions(id, order_id) on delete restrict,
  check (
    (decision = 'CONFIRMED' and received_amount_minor is not null and received_amount_minor > 0)
    or
    (decision <> 'CONFIRMED' and received_amount_minor is null)
  ),
  check (internal_note is null or char_length(internal_note) <= 2000)
);

create unique index payment_verification_one_confirmation
  on public.payment_verification_events (submission_id)
  where decision = 'CONFIRMED';

create index payment_verification_order_created_idx
  on public.payment_verification_events (order_id, created_at desc);

create table public.order_disputes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  opened_by uuid not null references auth.users(id) on delete restrict,
  reason text not null check (char_length(btrim(reason)) between 10 and 3000),
  order_status_before_dispute text not null
    check (order_status_before_dispute in ('PAID', 'IN_PROGRESS', 'COMPLETED')),
  status text not null default 'OPEN'
    check (status in ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED')),
  resolution text
    check (resolution in ('BUYER_FAVOR', 'SELLER_FAVOR', 'NO_ACTION')),
  resolution_note text,
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, order_id),
  check (
    (status in ('OPEN', 'UNDER_REVIEW')
      and resolution is null and resolved_by is null and resolved_at is null)
    or
    (status in ('RESOLVED', 'REJECTED')
      and resolution is not null and resolved_by is not null and resolved_at is not null)
  ),
  check (resolution_note is null or char_length(resolution_note) <= 3000)
);

create unique index order_disputes_one_active_per_order
  on public.order_disputes (order_id)
  where status in ('OPEN', 'UNDER_REVIEW');

create index order_disputes_opened_by_created_idx
  on public.order_disputes (opened_by, created_at desc);

create index order_disputes_status_created_idx
  on public.order_disputes (status, created_at asc);

create table public.order_dispute_events (
  id uuid primary key default gen_random_uuid(),
  dispute_id uuid not null,
  order_id uuid not null references public.orders(id) on delete restrict,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null
    check (event_type in ('OPENED', 'UNDER_REVIEW', 'MESSAGE', 'RESOLVED', 'REJECTED', 'EVIDENCE_ADDED')),
  visibility text not null default 'PARTICIPANTS'
    check (visibility in ('PARTICIPANTS', 'STAFF')),
  body text,
  metadata jsonb not null default '{}'::jsonb
    check (pg_column_size(metadata) <= 8192),
  created_at timestamptz not null default now(),
  foreign key (dispute_id, order_id)
    references public.order_disputes(id, order_id) on delete restrict,
  check (body is null or char_length(body) <= 4000)
);

create index order_dispute_events_dispute_created_idx
  on public.order_dispute_events (dispute_id, created_at asc);

create table public.manual_refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  dispute_id uuid,
  requested_by uuid not null references auth.users(id) on delete restrict,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null default 'EGP' check (currency = 'EGP'),
  reason text not null check (char_length(btrim(reason)) between 5 and 2000),
  status text not null default 'REQUESTED'
    check (status in ('REQUESTED', 'UNDER_REVIEW', 'APPROVED', 'PAID', 'REJECTED')),
  external_transfer_reference text,
  evidence_object_path text
    check (
      evidence_object_path is null
      or (
        char_length(evidence_object_path) between 1 and 1024
        and left(evidence_object_path, 1) <> '/'
        and position('..' in evidence_object_path) = 0
      )
    ),
  processed_by uuid references auth.users(id) on delete set null,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (dispute_id, order_id)
    references public.order_disputes(id, order_id) on delete restrict,
  check (
    (status = 'PAID'
      and external_transfer_reference is not null
      and btrim(external_transfer_reference) <> ''
      and char_length(btrim(external_transfer_reference)) between 5 and 128
      and processed_by is not null
      and processed_at is not null)
    or
    (status <> 'PAID')
  )
);

create unique index manual_refunds_paid_reference_unique
  on public.manual_refunds (
    lower(regexp_replace(btrim(external_transfer_reference), '\\s+', '', 'g'))
  )
  where status = 'PAID' and external_transfer_reference is not null;

create index manual_refunds_order_created_idx
  on public.manual_refunds (order_id, created_at desc);

create index manual_refunds_requester_created_idx
  on public.manual_refunds (requested_by, created_at desc);

create index manual_refunds_status_created_idx
  on public.manual_refunds (status, created_at asc);

-- Exposed public-schema tables are fail-closed: authenticated users can only
-- read their own/participant-safe rows. All writes are reserved for guarded RPCs.
alter table public.manual_payment_submissions enable row level security;
alter table public.payment_verification_events enable row level security;
alter table public.order_disputes enable row level security;
alter table public.order_dispute_events enable row level security;
alter table public.manual_refunds enable row level security;

revoke all on public.manual_payment_submissions,
  public.payment_verification_events,
  public.order_disputes,
  public.order_dispute_events,
  public.manual_refunds
from public, anon, authenticated;

grant select on public.manual_payment_submissions,
  public.order_disputes,
  public.order_dispute_events,
  public.manual_refunds
to authenticated;

grant select on public.payment_verification_events to authenticated;

grant all on public.manual_payment_submissions,
  public.payment_verification_events,
  public.order_disputes,
  public.order_dispute_events,
  public.manual_refunds
to service_role;

create policy manual_payment_submissions_read_own_or_admin
on public.manual_payment_submissions
for select to authenticated
using (
  buyer_id = (select auth.uid())
  or (select private.is_admin_aal2())
);

create policy payment_verification_events_admin_read
on public.payment_verification_events
for select to authenticated
using ((select private.is_admin_aal2()));

create policy order_disputes_read_participant_or_admin
on public.order_disputes
for select to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_disputes.order_id
      and (o.buyer_id = (select auth.uid()) or o.seller_id = (select auth.uid()))
  )
  or (select private.is_admin_aal2())
);

create policy order_dispute_events_read_visible_participant_or_admin
on public.order_dispute_events
for select to authenticated
using (
  (visibility = 'PARTICIPANTS' and exists (
    select 1
    from public.orders o
    where o.id = order_dispute_events.order_id
      and (o.buyer_id = (select auth.uid()) or o.seller_id = (select auth.uid()))
  ))
  or (select private.is_admin_aal2())
);

create policy manual_refunds_read_requester_or_admin
on public.manual_refunds
for select to authenticated
using (
  requested_by = (select auth.uid())
  or (select private.is_admin_aal2())
);

comment on table public.manual_payment_submissions is
  'Buyer-submitted external transfer claims. A claim or receipt is not proof of settlement.';
comment on table public.payment_verification_events is
  'Append-only staff decisions after matching incoming funds against the operator account.';
comment on table public.order_disputes is
  'Buyer/seller order disputes. State changes must be performed by guarded server-side operations.';
comment on table public.order_dispute_events is
  'Dispute timeline. STAFF visibility is restricted to AAL2 administrators.';
comment on table public.manual_refunds is
  'Manual refund requests and verified outgoing transfers. PAID requires a reference and staff actor.';

commit;
