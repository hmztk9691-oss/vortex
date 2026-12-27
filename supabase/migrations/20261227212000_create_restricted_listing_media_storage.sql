begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vortex-listing-media',
  'vortex-listing-media',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists vortex_listing_media_public_read on storage.objects;
create policy vortex_listing_media_public_read on storage.objects
for select to anon, authenticated
using (bucket_id = 'vortex-listing-media');

drop policy if exists vortex_listing_media_seller_upload on storage.objects;
create policy vortex_listing_media_seller_upload on storage.objects
for insert to authenticated
with check (
  bucket_id = 'vortex-listing-media'
  and owner_id = (select auth.uid())::text
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') in ('seller','admin')
);

drop policy if exists vortex_listing_media_owner_delete on storage.objects;
create policy vortex_listing_media_owner_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'vortex-listing-media'
  and (
    owner_id = (select auth.uid())::text
    or (select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin'
  )
);
commit;