create or replace function public.transition_order(p_order_id uuid, p_action text)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', 'buyer');
  v_order public.orders%rowtype;
  v_next_status text;
begin
  if v_actor is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if v_role not in ('buyer', 'seller') then
    raise exception 'buyer or seller role required' using errcode = '42501';
  end if;

  if p_action = 'OPEN_DISPUTE' then
    raise exception 'use open_order_dispute to create a dispute record' using errcode = '22023';
  end if;

  if p_action not in ('CANCEL', 'START_WORK', 'CONFIRM_COMPLETION') then
    raise exception 'invalid action' using errcode = '22023';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'order not found' using errcode = 'P0002';
  end if;

  if p_action = 'CANCEL' then
    if v_order.buyer_id <> v_actor or v_role <> 'buyer' or v_order.status <> 'PENDING_PAYMENT' then
      raise exception 'not allowed' using errcode = '42501';
    end if;
  elsif p_action = 'START_WORK' then
    if v_order.seller_id <> v_actor or v_role <> 'seller' or v_order.status <> 'PAID' then
      raise exception 'not allowed' using errcode = '42501';
    end if;
  elsif p_action = 'CONFIRM_COMPLETION' then
    if v_order.buyer_id <> v_actor or v_role <> 'buyer' or v_order.status <> 'IN_PROGRESS' then
      raise exception 'not allowed' using errcode = '42501';
    end if;
  end if;

  v_next_status := case p_action
    when 'CANCEL' then 'CANCELLED'
    when 'START_WORK' then 'IN_PROGRESS'
    when 'CONFIRM_COMPLETION' then 'COMPLETED'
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
$function$;
