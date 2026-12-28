create table if not exists private.launch_settings (
  setting_key text primary key,
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table private.launch_settings enable row level security;
revoke all on private.launch_settings from public, anon, authenticated;

insert into private.launch_settings (setting_key, enabled)
values ('order_creation_enabled', false), ('seller_applications_enabled', false)
on conflict (setting_key) do nothing;

drop policy if exists seller_applications_insert_own on public.seller_applications;

create or replace function public.submit_seller_application(
  p_business_name text,
  p_about text
) returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_application_id uuid;
  v_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', 'buyer');
begin
  if v_user_id is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  if v_role <> 'buyer' then
    raise exception 'buyer role required' using errcode = '42501';
  end if;
  if not coalesce((
    select s.enabled from private.launch_settings s
    where s.setting_key = 'seller_applications_enabled'
  ), false) then
    raise exception 'seller applications are not open' using errcode = '55000';
  end if;
  if p_business_name is null or length(btrim(p_business_name)) < 2
     or length(btrim(p_business_name)) > 120
     or p_about is null or length(btrim(p_about)) < 20
     or length(btrim(p_about)) > 3000 then
    raise exception 'invalid seller application' using errcode = '22023';
  end if;

  insert into public.seller_applications (user_id, business_name, about)
  values (v_user_id, btrim(p_business_name), btrim(p_about))
  returning id into v_application_id;

  return v_application_id;
end;
$function$;

revoke all on function public.submit_seller_application(text, text) from public, anon;
grant execute on function public.submit_seller_application(text, text) to authenticated;

create or replace function public.create_order(
  p_listing_id uuid,
  p_quantity integer,
  p_idempotency_key uuid
) returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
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

  if not coalesce((
    select s.enabled from private.launch_settings s
    where s.setting_key = 'order_creation_enabled'
  ), false) then
    raise exception 'order placement is not open' using errcode = '55000';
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
$function$;

revoke all on function public.create_order(uuid, integer, uuid) from public, anon;
grant execute on function public.create_order(uuid, integer, uuid) to authenticated;
