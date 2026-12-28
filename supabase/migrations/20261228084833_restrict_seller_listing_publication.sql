-- Version 20261228084833: sellers may submit drafts but cannot publish or change listing state directly.
-- Only a privileged moderation function may move a listing into ACTIVE.
begin;

revoke insert, update on public.listings from authenticated;

grant insert (
  seller_id,
  game_id,
  category_id,
  title,
  description,
  listing_type,
  price_minor
) on public.listings to authenticated;

grant update (price_minor, updated_at) on public.listings to authenticated;

drop policy if exists listings_insert_seller on public.listings;
create policy listings_insert_seller on public.listings
for insert to authenticated
with check (
  seller_id = (select auth.uid())
  and (select auth.jwt() -> 'app_metadata' ->> 'role') in ('seller', 'admin')
  and status = 'DRAFT'
);

commit;
