-- Public seller identity only. Private account fields remain in public.users.
-- Rows are provisioned from the trusted public.users role sync and removed on demotion.

begin;

create table if not exists public.seller_public_profiles (
  seller_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null
    check (char_length(btrim(display_name)) between 2 and 80),
  avatar_url text
    check (avatar_url is null or (char_length(avatar_url) <= 2048 and avatar_url ~ '^https?://')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.seller_public_profiles enable row level security;

revoke all on table public.seller_public_profiles from anon, authenticated;
grant select on table public.seller_public_profiles to anon, authenticated;
grant update (display_name, avatar_url) on table public.seller_public_profiles to authenticated;

drop policy if exists seller_public_profiles_read on public.seller_public_profiles;
create policy seller_public_profiles_read
on public.seller_public_profiles
for select
to anon, authenticated
using (true);

drop policy if exists seller_public_profiles_update_own on public.seller_public_profiles;
create policy seller_public_profiles_update_own
on public.seller_public_profiles
for update
to authenticated
using (
  seller_id = (select auth.uid())
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'seller'
)
with check (
  seller_id = (select auth.uid())
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'seller'
);

create or replace function private.sync_seller_public_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new."authUserId" is null then
    return new;
  end if;

  if new.role = 'SELLER'::public."Role" then
    insert into public.seller_public_profiles (
      seller_id,
      display_name,
      avatar_url
    )
    values (
      new."authUserId",
      coalesce(nullif(btrim(new.name), ''), nullif(btrim(new.username), ''), 'VORTEX Seller'),
      new."avatarUrl"
    )
    on conflict (seller_id) do update
    set
      display_name = excluded.display_name,
      avatar_url = excluded.avatar_url,
      updated_at = now();
  else
    delete from public.seller_public_profiles
    where seller_id = new."authUserId";
  end if;

  return new;
end;
$$;

revoke all on function private.sync_seller_public_profile() from public, anon, authenticated;

drop trigger if exists sync_seller_public_profile on public.users;
create trigger sync_seller_public_profile
after insert or update of role, "authUserId", username, name, "avatarUrl"
on public.users
for each row
execute function private.sync_seller_public_profile();

insert into public.seller_public_profiles (seller_id, display_name, avatar_url)
select
  u."authUserId",
  coalesce(nullif(btrim(u.name), ''), nullif(btrim(u.username), ''), 'VORTEX Seller'),
  u."avatarUrl"
from public.users u
where u.role = 'SELLER'::public."Role"
  and u."authUserId" is not null
on conflict (seller_id) do nothing;

commit;
