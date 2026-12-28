-- Restrict listing media uploads to verified seller accounts.
-- Allow object owners to delete their own files; admin deletion requires AAL2.
-- Public read access is intentionally unchanged.

drop policy if exists vortex_listing_media_seller_upload on storage.objects;
create policy vortex_listing_media_seller_upload
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'vortex-listing-media'
  and owner_id = (select auth.uid())::text
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'seller'
);

drop policy if exists vortex_listing_media_owner_delete on storage.objects;
create policy vortex_listing_media_owner_delete
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'vortex-listing-media'
  and (
    owner_id = (select auth.uid())::text
    or (select private.is_admin_aal2())
  )
);
