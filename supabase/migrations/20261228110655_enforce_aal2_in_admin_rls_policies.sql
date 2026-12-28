create or replace function private.is_admin_aal2()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select
    auth.uid() is not null
    and coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2';
$function$;

revoke all on function private.is_admin_aal2() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_admin_aal2() to authenticated;

drop policy if exists audit_logs_admin_read on public.audit_logs;
create policy audit_logs_admin_read on public.audit_logs
for select to authenticated
using (private.is_admin_aal2());

drop policy if exists categories_admin_delete on public.categories;
create policy categories_admin_delete on public.categories
for delete to authenticated
using (private.is_admin_aal2());

drop policy if exists categories_admin_insert on public.categories;
create policy categories_admin_insert on public.categories
for insert to authenticated
with check (private.is_admin_aal2());

drop policy if exists categories_admin_update on public.categories;
create policy categories_admin_update on public.categories
for update to authenticated
using (private.is_admin_aal2())
with check (private.is_admin_aal2());

drop policy if exists categories_read_active on public.categories;
create policy categories_read_active on public.categories
for select to anon, authenticated
using (
  (
    is_active
    and exists (
      select 1 from public.games g
      where g.id = categories.game_id and g.is_active
    )
  )
  or (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin' and private.is_admin_aal2())
);

drop policy if exists games_admin_delete on public.games;
create policy games_admin_delete on public.games
for delete to authenticated
using (private.is_admin_aal2());

drop policy if exists games_admin_insert on public.games;
create policy games_admin_insert on public.games
for insert to authenticated
with check (private.is_admin_aal2());

drop policy if exists games_admin_update on public.games;
create policy games_admin_update on public.games
for update to authenticated
using (private.is_admin_aal2())
with check (private.is_admin_aal2());

drop policy if exists games_read_active on public.games;
create policy games_read_active on public.games
for select to anon, authenticated
using (
  is_active
  or (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin' and private.is_admin_aal2())
);

drop policy if exists listings_delete_owner on public.listings;
create policy listings_delete_owner on public.listings
for delete to authenticated
using (
  seller_id = (select auth.uid())
  and (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'seller'
    or private.is_admin_aal2()
  )
);

drop policy if exists listings_insert_seller on public.listings;
create policy listings_insert_seller on public.listings
for insert to authenticated
with check (
  seller_id = (select auth.uid())
  and (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'seller'
    or private.is_admin_aal2()
  )
  and status = 'DRAFT'
);

drop policy if exists listings_read_active_or_owner on public.listings;
create policy listings_read_active_or_owner on public.listings
for select to anon, authenticated
using (
  status = 'ACTIVE'
  or seller_id = (select auth.uid())
  or (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin' and private.is_admin_aal2())
);

drop policy if exists listings_update_owner on public.listings;
create policy listings_update_owner on public.listings
for update to authenticated
using (
  seller_id = (select auth.uid())
  and (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'seller'
    or private.is_admin_aal2()
  )
)
with check (
  seller_id = (select auth.uid())
  and (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'seller'
    or private.is_admin_aal2()
  )
);

drop policy if exists order_messages_read_participant on public.order_messages;
create policy order_messages_read_participant on public.order_messages
for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_messages.order_id
      and (o.buyer_id = (select auth.uid()) or o.seller_id = (select auth.uid()))
  )
  or private.is_admin_aal2()
);

drop policy if exists orders_read_participant on public.orders;
create policy orders_read_participant on public.orders
for select to authenticated
using (
  buyer_id = (select auth.uid())
  or seller_id = (select auth.uid())
  or private.is_admin_aal2()
);

drop policy if exists payments_admin_read on public.payments;
create policy payments_admin_read on public.payments
for select to authenticated
using (private.is_admin_aal2());

drop policy if exists reviews_moderate_admin on public.reviews;
create policy reviews_moderate_admin on public.reviews
for update to authenticated
using (private.is_admin_aal2())
with check (private.is_admin_aal2());

drop policy if exists reviews_read_published_or_participant on public.reviews;
create policy reviews_read_published_or_participant on public.reviews
for select to anon, authenticated
using (
  is_published
  or buyer_id = (select auth.uid())
  or seller_id = (select auth.uid())
  or (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin' and private.is_admin_aal2())
);

drop policy if exists seller_applications_read_own_or_admin on public.seller_applications;
create policy seller_applications_read_own_or_admin on public.seller_applications
for select to authenticated
using (
  user_id = (select auth.uid())
  or private.is_admin_aal2()
);

drop policy if exists seller_applications_update_admin on public.seller_applications;
create policy seller_applications_update_admin on public.seller_applications
for update to authenticated
using (private.is_admin_aal2())
with check (private.is_admin_aal2());
