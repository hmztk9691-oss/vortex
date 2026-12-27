-- VORTEX marketplace schema + RLS review draft.
-- IMPORTANT: this is a review artifact, NOT an applied migration.
-- Apply only to a separate staging project after review and integration tests.
-- Never execute against the current production project from this branch.

begin;

-- Map the existing application profile to Supabase Auth's immutable UUID.
alter table public.users
  add column if not exists "authUserId" uuid unique
  references auth.users(id) on delete cascade;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- A profile is provisioned from auth.users. Users cannot choose their own role.
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (
    id,
    email,
    username,
    role,
    "emailVerified",
    "authUserId",
    "createdAt",
    "updatedAt"
  )
  values (
    new.id::text,
    coalesce(new.email, ''),
    'u_' || replace(new.id::text, '-', ''),
    'BUYER'::public."Role",
    new.email_confirmed_at is not null,
    new.id,
    now(),
    now()
  )
  on conflict ("authUserId") do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_vortex on auth.users;
create trigger on_auth_user_created_vortex
after insert on auth.users
for each row execute function private.handle_new_auth_user();

-- Domain tables. Monetary values are integer minor units (EGP piasters).
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) between 2 and 80),
  name text not null check (length(name) between 2 and 120),
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete restrict,
  slug text not null check (length(slug) between 2 and 80),
  name text not null check (length(name) between 2 and 120),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  unique (game_id, slug)
);

alter table public.categories add constraint categories_id_game_unique unique (id, game_id);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete restrict,
  game_id uuid not null references public.games(id) on delete restrict,
  category_id uuid not null,
  title text not null check (length(title) between 4 and 140),
  description text not null check (length(description) between 10 and 5000),
  listing_type text not null default 'GAME_TOPUP' check (listing_type in ('GAME_TOPUP', 'DIGITAL_ITEM', 'SERVICE')),
  price_minor bigint not null check (price_minor between 1 and 100000000),
  currency text not null default 'EGP' check (currency = 'EGP'),
  status text not null default 'DRAFT'
    check (status in ('DRAFT', 'ACTIVE', 'PAUSED', 'REMOVED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (category_id, game_id) references public.categories(id, game_id) on delete restrict
);

create index if not exists listings_active_created_idx
  on public.listings (created_at desc) where status = 'ACTIVE';
create index if not exists listings_seller_created_idx
  on public.listings (seller_id, created_at desc);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id) on delete restrict,
  seller_id uuid not null references auth.users(id) on delete restrict,
  listing_id uuid not null references public.listings(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 10),
  idempotency_key uuid not null,
  unit_price_minor bigint not null check (unit_price_minor > 0),
  total_price_minor bigint not null check (total_price_minor > 0),
  currency text not null default 'EGP' check (currency = 'EGP'),
  status text not null default 'PENDING_PAYMENT'
    check (status in ('PENDING_PAYMENT', 'PAID', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED', 'REFUNDED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (buyer_id <> seller_id),
  check (total_price_minor = unit_price_minor * quantity),
  unique (buyer_id, idempotency_key)
);

create index if not exists orders_buyer_created_idx
  on public.orders (buyer_id, created_at desc);
create index if not exists orders_seller_created_idx
  on public.orders (seller_id, created_at desc);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  provider text not null check (provider in ('PAYMOB', 'FAWRY')),
  provider_reference text not null,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null check (currency = 'EGP'),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED')),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, provider_reference)
);

create table if not exists public.seller_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_name text not null check (length(business_name) between 2 and 120),
  about text not null check (length(about) between 20 and 3000),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (user_id)
);

create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete restrict,
  body text not null check (length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index if not exists order_messages_order_created_idx
  on public.order_messages (order_id, created_at);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete restrict,
  buyer_id uuid not null references auth.users(id) on delete restrict,
  seller_id uuid not null references auth.users(id) on delete restrict,
  rating integer not null check (rating between 1 and 5),
  body text not null check (length(body) between 5 and 2000),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (length(action) between 2 and 100),
  entity text not null check (length(entity) between 2 and 80),
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- RLS is enabled on EVERY table, including sensitive tables with no client write policy.
alter table public.users enable row level security;
alter table public.games enable row level security;
alter table public.categories enable row level security;
alter table public.listings enable row level security;
alter table public.orders enable row level security;
alter table public.payments enable row level security;
alter table public.seller_applications enable row level security;
alter table public.order_messages enable row level security;
alter table public.reviews enable row level security;
alter table public.audit_logs enable row level security;

-- Remove inherited broad access before granting the minimum needed.
revoke all on public.users, public.games, public.categories, public.listings,
  public.orders, public.payments, public.seller_applications,
  public.order_messages, public.reviews, public.audit_logs
from anon, authenticated;

-- Profiles: a user can see and update only their own profile. Role/emailVerified
-- are not updateable through the Data API.
grant select on public.users to authenticated;
grant update (username, name, "avatarUrl") on public.users to authenticated;

drop policy if exists users_select_own on public.users;
create policy users_select_own on public.users
for select to authenticated
using ("authUserId" = (select auth.uid()));

drop policy if exists users_update_own on public.users;
create policy users_update_own on public.users
for update to authenticated
using ("authUserId" = (select auth.uid()))
with check ("authUserId" = (select auth.uid()));

-- Games and categories are public-read only when active; writes are admin-only.
grant select on public.games, public.categories to anon, authenticated;
grant insert, update, delete on public.games, public.categories to authenticated;

create policy games_read_active on public.games
for select to anon, authenticated using (is_active);
create policy games_admin_all on public.games
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy categories_read_active on public.categories
for select to anon, authenticated
using (
  is_active and exists (
    select 1 from public.games g
    where g.id = game_id and g.is_active
  )
);
create policy categories_admin_all on public.categories
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Listings: public can read ACTIVE offers; sellers can manage only their own.
grant select on public.listings to anon, authenticated;
grant insert, update, delete on public.listings to authenticated;

create policy listings_read_active_or_owner on public.listings
for select to anon, authenticated
using (
  status = 'ACTIVE'
  or seller_id = (select auth.uid())
  or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

create policy listings_insert_seller on public.listings
for insert to authenticated
with check (
  seller_id = (select auth.uid())
  and (select auth.jwt() -> 'app_metadata' ->> 'role') in ('seller', 'admin')
);

create policy listings_update_owner on public.listings
for update to authenticated
using (
  seller_id = (select auth.uid())
  and (select auth.jwt() -> 'app_metadata' ->> 'role') in ('seller', 'admin')
)
with check (
  seller_id = (select auth.uid())
  and (select auth.jwt() -> 'app_metadata' ->> 'role') in ('seller', 'admin')
);

create policy listings_delete_owner on public.listings
for delete to authenticated
using (
  seller_id = (select auth.uid())
  and (select auth.jwt() -> 'app_metadata' ->> 'role') in ('seller', 'admin')
);

-- Orders: client can read only their buyer/seller side. Creation is via RPC below.
grant select on public.orders to authenticated;
create policy orders_read_participant on public.orders
for select to authenticated
using (
  buyer_id = (select auth.uid())
  or seller_id = (select auth.uid())
  or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

-- Payment records are private; only admins may read. No client insert/update/delete.
grant select on public.payments to authenticated;
create policy payments_admin_read on public.payments
for select to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Seller applications: user may submit/read their own; only admins can review.
grant select on public.seller_applications to authenticated;
grant insert (user_id, business_name, about) on public.seller_applications to authenticated;
grant update (status, reviewed_at) on public.seller_applications to authenticated;

create policy seller_applications_read_own_or_admin on public.seller_applications
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);
create policy seller_applications_insert_own on public.seller_applications
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'PENDING'
);
create policy seller_applications_update_admin on public.seller_applications
for update to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Order messages: only the buyer or seller attached to the order can read/send.
grant select, insert on public.order_messages to authenticated;
create policy order_messages_read_participant on public.order_messages
for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
      and (o.buyer_id = (select auth.uid()) or o.seller_id = (select auth.uid()))
  )
  or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);
create policy order_messages_insert_participant on public.order_messages
for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and exists (
    select 1 from public.orders o
    where o.id = order_id
      and (o.buyer_id = (select auth.uid()) or o.seller_id = (select auth.uid()))
  )
);

-- Reviews: a buyer may review only their completed order once; moderation is admin-only.
grant select on public.reviews to anon, authenticated;
grant insert (order_id, buyer_id, seller_id, rating, body) on public.reviews to authenticated;
grant update (is_published) on public.reviews to authenticated;
create policy reviews_read_published_or_participant on public.reviews
for select to anon, authenticated
using (
  is_published
  or buyer_id = (select auth.uid())
  or seller_id = (select auth.uid())
  or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);
create policy reviews_insert_completed_order on public.reviews
for insert to authenticated
with check (
  buyer_id = (select auth.uid())
  and exists (
    select 1 from public.orders o
    where o.id = order_id
      and o.buyer_id = (select auth.uid())
      and o.seller_id = seller_id
      and o.status = 'COMPLETED'
  )
);
create policy reviews_moderate_admin on public.reviews
for update to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Audit logs are admin-readable but never client-writable.
grant select on public.audit_logs to authenticated;
create policy audit_logs_admin_read on public.audit_logs
for select to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Atomic order creation. SECURITY DEFINER is justified only for this operation:
-- it must insert into orders while clients have no direct INSERT privilege.
-- The function lives in public for Supabase RPC, has a fixed search_path,
-- checks auth.uid(), derives price/seller from the locked listing, and has
-- EXECUTE revoked from PUBLIC/anon.
create or replace function public.create_order(
  p_listing_id uuid,
  p_quantity integer,
  p_idempotency_key uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_buyer_id uuid := auth.uid();
  v_listing record;
  v_order_id uuid;
  v_existing record;
begin
  if v_buyer_id is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', 'buyer') <> 'buyer' then
    raise exception 'buyer role required' using errcode = '42501';
  end if;

  if p_quantity is null or p_quantity < 1 or p_quantity > 10 or p_idempotency_key is null then
    raise exception 'invalid order request' using errcode = '22023';
  end if;

  select o.id, o.listing_id, o.quantity
    into v_existing
  from public.orders o
  where o.buyer_id = v_buyer_id and o.idempotency_key = p_idempotency_key;

  if found then
    if v_existing.listing_id <> p_listing_id or v_existing.quantity <> p_quantity then
      raise exception 'idempotency key reused with different request' using errcode = '23505';
    end if;
    return v_existing.id;
  end if;

  select l.id, l.seller_id, l.price_minor, l.currency, l.status
    into v_listing
  from public.listings l
  where l.id = p_listing_id
  for share;

  if not found or v_listing.status <> 'ACTIVE' then
    raise exception 'listing unavailable' using errcode = 'P0002';
  end if;

  if v_listing.seller_id = v_buyer_id then
    raise exception 'cannot buy own listing' using errcode = '42501';
  end if;

  insert into public.orders (
    buyer_id, seller_id, listing_id, quantity, idempotency_key,
    unit_price_minor, total_price_minor, currency, status
  )
  values (
    v_buyer_id, v_listing.seller_id, v_listing.id, p_quantity, p_idempotency_key,
    v_listing.price_minor, v_listing.price_minor * p_quantity,
    v_listing.currency, 'PENDING_PAYMENT'
  )
  on conflict (buyer_id, idempotency_key) do nothing
  returning id into v_order_id;

  if v_order_id is null then
    select o.id, o.listing_id, o.quantity
      into v_existing
    from public.orders o
    where o.buyer_id = v_buyer_id and o.idempotency_key = p_idempotency_key;

    if not found or v_existing.listing_id <> p_listing_id or v_existing.quantity <> p_quantity then
      raise exception 'idempotency key conflict' using errcode = '23505';
    end if;
    return v_existing.id;
  end if;

  return v_order_id;
end;
$$;

revoke all on function public.create_order(uuid, integer, uuid) from public, anon;
grant execute on function public.create_order(uuid, integer, uuid) to authenticated;

commit;


-- Controlled order lifecycle. No direct client UPDATE grant exists on orders.
-- The RPC validates actor, current state, and allowed transition under a row lock.
create or replace function public.transition_order(
  p_order_id uuid,
  p_action text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', 'buyer');
  v_order public.orders%rowtype;
  v_next_status text;
begin
  if v_actor is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if p_action not in ('CANCEL', 'START_WORK', 'CONFIRM_COMPLETION', 'OPEN_DISPUTE') then
    raise exception 'invalid action' using errcode = '22023';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'order not found' using errcode = 'P0002';
  end if;

  if v_role = 'admin' then
    if p_action = 'OPEN_DISPUTE' and v_order.status in ('PENDING_PAYMENT', 'CANCELLED', 'REFUNDED') then
      raise exception 'invalid dispute state' using errcode = '22023';
    end if;
    if p_action = 'CANCEL' and v_order.status <> 'PENDING_PAYMENT' then
      raise exception 'invalid cancellation state' using errcode = '22023';
    end if;
    if p_action = 'START_WORK' and v_order.status <> 'PAID' then
      raise exception 'payment required' using errcode = '22023';
    end if;
    if p_action = 'CONFIRM_COMPLETION' and v_order.status <> 'IN_PROGRESS' then
      raise exception 'work not in progress' using errcode = '22023';
    end if;
  else
    if p_action = 'CANCEL' then
      if v_order.buyer_id <> v_actor or v_order.status <> 'PENDING_PAYMENT' then
        raise exception 'not allowed' using errcode = '42501';
      end if;
    elsif p_action = 'START_WORK' then
      if v_order.seller_id <> v_actor or v_role <> 'seller' or v_order.status <> 'PAID' then
        raise exception 'not allowed' using errcode = '42501';
      end if;
    elsif p_action = 'CONFIRM_COMPLETION' then
      if v_order.buyer_id <> v_actor or v_order.status <> 'IN_PROGRESS' then
        raise exception 'not allowed' using errcode = '42501';
      end if;
    elsif p_action = 'OPEN_DISPUTE' then
      if (v_order.buyer_id <> v_actor and v_order.seller_id <> v_actor)
         or v_order.status not in ('PAID', 'IN_PROGRESS', 'COMPLETED') then
        raise exception 'not allowed' using errcode = '42501';
      end if;
    end if;
  end if;

  v_next_status := case p_action
    when 'CANCEL' then 'CANCELLED'
    when 'START_WORK' then 'IN_PROGRESS'
    when 'CONFIRM_COMPLETION' then 'COMPLETED'
    when 'OPEN_DISPUTE' then 'DISPUTED'
  end;

  update public.orders
  set status = v_next_status, updated_at = now()
  where id = p_order_id;

  insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
  values (
    v_actor,
    'ORDER_' || p_action,
    'orders',
    p_order_id,
    jsonb_build_object('from', v_order.status, 'to', v_next_status)
  );

  return v_next_status;
end;
$$;

revoke all on function public.transition_order(uuid, text) from public, anon;
grant execute on function public.transition_order(uuid, text) to authenticated;
