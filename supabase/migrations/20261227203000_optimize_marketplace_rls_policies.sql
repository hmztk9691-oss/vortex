-- VORTEX RLS performance hardening.
-- Replaces row-by-row auth.jwt() calls with init-plan-safe scalar subqueries.
-- Separates admin writes from reads to avoid duplicate permissive SELECT policies.
begin;
drop policy if exists audit_logs_admin_read on public.audit_logs;
create policy audit_logs_admin_read on public.audit_logs for select to authenticated
using ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
drop policy if exists games_admin_all on public.games;
drop policy if exists games_read_active on public.games;
create policy games_read_active on public.games for select to anon, authenticated
using (is_active or (select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
create policy games_admin_insert on public.games for insert to authenticated
with check ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
create policy games_admin_update on public.games for update to authenticated
using ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin')
with check ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
create policy games_admin_delete on public.games for delete to authenticated
using ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
drop policy if exists categories_admin_all on public.categories;
drop policy if exists categories_read_active on public.categories;
create policy categories_read_active on public.categories for select to anon, authenticated
using (
  (is_active and exists (select 1 from public.games g where g.id = game_id and g.is_active))
  or (select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin'
);
create policy categories_admin_insert on public.categories for insert to authenticated
with check ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
create policy categories_admin_update on public.categories for update to authenticated
using ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin')
with check ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
create policy categories_admin_delete on public.categories for delete to authenticated
using ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
drop policy if exists listings_read_active_or_owner on public.listings;
create policy listings_read_active_or_owner on public.listings for select to anon, authenticated
using (status = 'ACTIVE' or seller_id = (select auth.uid()) or (select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
drop policy if exists listings_insert_seller on public.listings;
create policy listings_insert_seller on public.listings for insert to authenticated
with check (seller_id = (select auth.uid()) and ((select auth.jwt()) -> 'app_metadata' ->> 'role') in ('seller','admin'));
drop policy if exists listings_update_owner on public.listings;
create policy listings_update_owner on public.listings for update to authenticated
using (seller_id = (select auth.uid()) and ((select auth.jwt()) -> 'app_metadata' ->> 'role') in ('seller','admin'))
with check (seller_id = (select auth.uid()) and ((select auth.jwt()) -> 'app_metadata' ->> 'role') in ('seller','admin'));
drop policy if exists listings_delete_owner on public.listings;
create policy listings_delete_owner on public.listings for delete to authenticated
using (seller_id = (select auth.uid()) and ((select auth.jwt()) -> 'app_metadata' ->> 'role') in ('seller','admin'));
drop policy if exists orders_read_participant on public.orders;
create policy orders_read_participant on public.orders for select to authenticated
using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or (select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
drop policy if exists payments_admin_read on public.payments;
create policy payments_admin_read on public.payments for select to authenticated
using ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
drop policy if exists seller_applications_read_own_or_admin on public.seller_applications;
create policy seller_applications_read_own_or_admin on public.seller_applications for select to authenticated
using (user_id = (select auth.uid()) or (select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
drop policy if exists seller_applications_update_admin on public.seller_applications;
create policy seller_applications_update_admin on public.seller_applications for update to authenticated
using ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin')
with check ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
drop policy if exists order_messages_read_participant on public.order_messages;
create policy order_messages_read_participant on public.order_messages for select to authenticated
using (
  exists (select 1 from public.orders o where o.id = order_id and (o.buyer_id = (select auth.uid()) or o.seller_id = (select auth.uid())))
  or (select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin'
);
drop policy if exists reviews_read_published_or_participant on public.reviews;
create policy reviews_read_published_or_participant on public.reviews for select to anon, authenticated
using (is_published or buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or (select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
drop policy if exists reviews_moderate_admin on public.reviews;
create policy reviews_moderate_admin on public.reviews for update to authenticated
using ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin')
with check ((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');
commit;