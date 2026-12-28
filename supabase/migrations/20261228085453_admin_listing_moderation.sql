-- Admin-only listing moderation. Sellers can submit drafts but cannot publish them.
begin;

create or replace function public.review_listing(
  p_listing_id uuid,
  p_decision text
) returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_listing public.listings%rowtype;
  v_seller_role text;
  v_next_status text;
begin
  if v_actor is null or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'admin access required' using errcode = '42501';
  end if;
  if p_decision not in ('APPROVE', 'REJECT', 'PAUSE', 'RESTORE', 'REMOVE') then
    raise exception 'invalid listing decision' using errcode = '22023';
  end if;
  select * into v_listing from public.listings where id = p_listing_id for update;
  if not found then raise exception 'listing not found' using errcode = 'P0002'; end if;
  if p_decision in ('APPROVE', 'REJECT') and v_listing.status <> 'DRAFT' then
    raise exception 'only draft listings can be reviewed' using errcode = '22023';
  end if;
  if p_decision = 'PAUSE' and v_listing.status <> 'ACTIVE' then
    raise exception 'only active listings can be paused' using errcode = '22023';
  end if;
  if p_decision = 'RESTORE' and v_listing.status <> 'PAUSED' then
    raise exception 'only paused listings can be restored' using errcode = '22023';
  end if;
  if p_decision = 'REMOVE' and v_listing.status = 'REMOVED' then
    raise exception 'listing is already removed' using errcode = '22023';
  end if;
  if p_decision in ('APPROVE', 'RESTORE') then
    select u.raw_app_meta_data ->> 'role' into v_seller_role from auth.users u where u.id = v_listing.seller_id;
    if coalesce(v_seller_role, '') <> 'seller' then raise exception 'seller account is not approved' using errcode = '42501'; end if;
    if not exists (
      select 1 from public.games g
      join public.categories c on c.game_id = g.id
      where g.id = v_listing.game_id and c.id = v_listing.category_id and g.is_active and c.is_active
    ) then raise exception 'game or category is inactive' using errcode = '22023'; end if;
  end if;
  v_next_status := case p_decision
    when 'APPROVE' then 'ACTIVE' when 'REJECT' then 'REMOVED'
    when 'PAUSE' then 'PAUSED' when 'RESTORE' then 'ACTIVE' when 'REMOVE' then 'REMOVED'
  end;
  update public.listings set status = v_next_status, updated_at = now() where id = p_listing_id;
  insert into public.audit_logs(actor_id, action, entity, entity_id, metadata)
  values (v_actor, 'LISTING_' || p_decision, 'listings', p_listing_id,
    jsonb_build_object('from', v_listing.status, 'to', v_next_status, 'seller_id', v_listing.seller_id));
  return v_next_status;
end;
$function$;

revoke all on function public.review_listing(uuid, text) from public, anon;
grant execute on function public.review_listing(uuid, text) to authenticated;

commit;
