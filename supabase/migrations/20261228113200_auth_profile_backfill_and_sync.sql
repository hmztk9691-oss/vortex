-- Backfill pre-existing Supabase Auth users and keep profile identity fields in sync.
-- The initial profile trigger was installed after the first admin account existed,
-- so AFTER INSERT alone could not provision that existing account.
-- Role is sourced only from server-controlled auth.users.raw_app_meta_data.

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_profile_role public."Role";
begin
  v_profile_role := case coalesce(new.raw_app_meta_data ->> 'role', 'buyer')
    when 'admin' then 'ADMIN'::public."Role"
    when 'seller' then 'SELLER'::public."Role"
    else 'BUYER'::public."Role"
  end;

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
    v_profile_role,
    new.email_confirmed_at is not null,
    new.id,
    coalesce(new.created_at, now()),
    now()
  )
  on conflict ("authUserId") do update
  set
    email = excluded.email,
    role = excluded.role,
    "emailVerified" = excluded."emailVerified",
    "updatedAt" = now();

  return new;
end;
$function$;

revoke all on function private.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_vortex on auth.users;
create trigger on_auth_user_created_vortex
after insert on auth.users
for each row execute function private.handle_new_auth_user();

drop trigger if exists on_auth_user_updated_vortex on auth.users;
create trigger on_auth_user_updated_vortex
after update of email, email_confirmed_at, raw_app_meta_data on auth.users
for each row execute function private.handle_new_auth_user();

-- Idempotent backfill: existing mapped profiles are left untouched.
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
select
  u.id::text,
  coalesce(u.email, ''),
  'u_' || replace(u.id::text, '-', ''),
  case coalesce(u.raw_app_meta_data ->> 'role', 'buyer')
    when 'admin' then 'ADMIN'::public."Role"
    when 'seller' then 'SELLER'::public."Role"
    else 'BUYER'::public."Role"
  end,
  u.email_confirmed_at is not null,
  u.id,
  coalesce(u.created_at, now()),
  now()
from auth.users u
where not exists (
  select 1 from public.users p where p."authUserId" = u.id
)
on conflict ("authUserId") do nothing;
