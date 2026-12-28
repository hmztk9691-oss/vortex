-- VORTEX guarded payment, dispute and refund operations.
-- Prepared for review/testing only. Do not apply to production until separately approved.
-- All amounts are integer EGP piastres. Every state transition is atomic.
begin;

insert into private.launch_settings (setting_key, enabled)
values
  ('manual_payments_enabled', false),
  ('disputes_enabled', false),
  ('manual_refunds_enabled', false)
on conflict (setting_key) do nothing;

create or replace function private.assert_launch_flag(p_key text)
returns void
language plpgsql
set search_path = ''
as $function$
begin
  if p_key not in ('manual_payments_enabled', 'disputes_enabled', 'manual_refunds_enabled') then
    raise exception 'invalid launch feature' using errcode = '22023';
  end if;
  if not exists (
    select 1 from private.launch_settings s
    where s.setting_key = p_key and s.enabled is true
  ) then
    raise exception 'feature is not enabled' using errcode = '42501';
  end if;
end;
$function$;

revoke all on function private.assert_launch_flag(text) from public, anon, authenticated;

create unique index if not exists manual_refunds_one_live_or_paid_per_order
on public.manual_refunds(order_id)
where status in ('REQUESTED', 'UNDER_REVIEW', 'APPROVED', 'PAID');

-- A legacy OPEN_DISPUTE transition only changed orders.status and created no
-- dispute record. Block it so every dispute must use open_order_dispute().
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

  if v_role = 'admin' then
    perform private.assert_admin_aal2();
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

  if v_role = 'admin' then
    if p_action = 'CANCEL' and v_order.status <> 'PENDING_PAYMENT' then
      raise exception 'invalid cancellation state' using errcode = '22023';
    end if;
    if p_action = 'START_WORK' and v_order.status <> 'PAID' then
      raise exception 'payment required' using errcode = '22023';
    end if;
    if p_action = 'CONFIRM_COMPLETION' and v_order.status <> 'IN_PROGRESS' then
      raise exception 'work not in progress' using errcode = '22023';
    end if;
  else
    if p_action = 'CANCEL' then
      if v_order.buyer_id <> v_actor or v_order.status <> 'PENDING_PAYMENT' then
        raise exception 'not allowed' using errcode = '42501';
      end if;
    elsif p_action = 'START_WORK' then
      if v_order.seller_id <> v_actor or v_role <> 'seller' or v_order.status <> 'PAID' then
        raise exception 'not allowed' using errcode = '42501';
      end if;
    elsif p_action = 'CONFIRM_COMPLETION' then
      if v_order.buyer_id <> v_actor or v_order.status <> 'IN_PROGRESS' then
        raise exception 'not allowed' using errcode = '42501';
      end if;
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

revoke all on function public.transition_order(uuid, text) from public, anon;
grant execute on function public.transition_order(uuid, text) to authenticated;

create or replace function public.submit_manual_payment(
  p_order_id uuid,
  p_transfer_reference text,
  p_claimed_amount_minor bigint,
  p_buyer_message text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', 'buyer');
  v_order public.orders%rowtype;
  v_submission_id uuid;
begin
  if v_actor is null or v_role <> 'buyer' then
    raise exception 'buyer authentication required' using errcode = '42501';
  end if;
  perform private.assert_launch_flag('manual_payments_enabled');

  if p_transfer_reference is null or char_length(btrim(p_transfer_reference)) not between 5 and 128
     or p_claimed_amount_minor is null or p_claimed_amount_minor <= 0
     or (p_buyer_message is not null and char_length(p_buyer_message) > 1000) then
    raise exception 'invalid payment submission' using errcode = '22023';
  end if;

  select * into v_order
  from public.orders o
  where o.id = p_order_id
  for update;

  if not found or v_order.buyer_id <> v_actor then
    raise exception 'order not found' using errcode = '42501';
  end if;
  if v_order.status <> 'PENDING_PAYMENT' then
    raise exception 'order is not awaiting payment' using errcode = '22023';
  end if;
  if p_claimed_amount_minor <> v_order.total_price_minor then
    raise exception 'claimed amount must match the order total' using errcode = '22023';
  end if;

  insert into public.manual_payment_submissions (
    order_id, buyer_id, transfer_reference, claimed_amount_minor, currency, buyer_message
  )
  values (
    v_order.id, v_actor, btrim(p_transfer_reference), p_claimed_amount_minor, 'EGP', nullif(btrim(p_buyer_message), '')
  )
  returning id into v_submission_id;

  insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
  values (
    v_actor, 'MANUAL_PAYMENT_SUBMITTED', 'manual_payment_submissions', v_submission_id,
    jsonb_build_object('order_id', v_order.id, 'claimed_amount_minor', p_claimed_amount_minor)
  );

  return v_submission_id;
end;
$function$;

revoke all on function public.submit_manual_payment(uuid, text, bigint, text) from public, anon;
grant execute on function public.submit_manual_payment(uuid, text, bigint, text) to authenticated;

create or replace function public.review_manual_payment(
  p_submission_id uuid,
  p_decision text,
  p_received_amount_minor bigint default null,
  p_internal_note text default null,
  p_buyer_message text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_submission public.manual_payment_submissions%rowtype;
  v_order public.orders%rowtype;
begin
  perform private.assert_admin_aal2();
  perform private.assert_launch_flag('manual_payments_enabled');

  if p_decision is null or p_decision not in ('UNDER_REVIEW', 'CONFIRMED', 'REJECTED')
     or (p_internal_note is not null and char_length(p_internal_note) > 2000)
     or (p_buyer_message is not null and char_length(p_buyer_message) > 1000) then
    raise exception 'invalid payment decision' using errcode = '22023';
  end if;

  select * into v_submission
  from public.manual_payment_submissions s
  where s.id = p_submission_id
  for update;

  if not found or v_submission.status not in ('SUBMITTED', 'UNDER_REVIEW') then
    raise exception 'payment submission is not reviewable' using errcode = '22023';
  end if;

  select * into v_order
  from public.orders o
  where o.id = v_submission.order_id
  for update;

  if not found or v_order.status <> 'PENDING_PAYMENT' then
    raise exception 'order is not awaiting payment' using errcode = '22023';
  end if;

  if p_decision = 'CONFIRMED' then
    if p_received_amount_minor is null or p_received_amount_minor <> v_order.total_price_minor
       or p_received_amount_minor <> v_submission.claimed_amount_minor then
      raise exception 'received amount must exactly match the order total' using errcode = '22023';
    end if;

    update public.manual_payment_submissions
    set status = 'CONFIRMED',
        reviewed_by = v_actor,
        reviewed_at = now(),
        buyer_message = coalesce(nullif(btrim(p_buyer_message), ''), buyer_message),
        updated_at = now()
    where id = p_submission_id;

    insert into public.payment_verification_events (
      submission_id, order_id, reviewer_id, decision, received_amount_minor, currency, internal_note
    )
    values (
      p_submission_id, v_order.id, v_actor, 'CONFIRMED', p_received_amount_minor, 'EGP', nullif(btrim(p_internal_note), '')
    );

    update public.orders
    set status = 'PAID', updated_at = now()
    where id = v_order.id;

    insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
    values (
      v_actor, 'MANUAL_PAYMENT_CONFIRMED', 'orders', v_order.id,
      jsonb_build_object('submission_id', p_submission_id, 'received_amount_minor', p_received_amount_minor)
    );

  elsif p_decision = 'REJECTED' then
    update public.manual_payment_submissions
    set status = 'REJECTED',
        reviewed_by = v_actor,
        reviewed_at = now(),
        buyer_message = coalesce(nullif(btrim(p_buyer_message), ''), buyer_message),
        updated_at = now()
    where id = p_submission_id;

    insert into public.payment_verification_events (
      submission_id, order_id, reviewer_id, decision, internal_note
    )
    values (
      p_submission_id, v_order.id, v_actor, 'REJECTED', nullif(btrim(p_internal_note), '')
    );

    insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
    values (
      v_actor, 'MANUAL_PAYMENT_REJECTED', 'manual_payment_submissions', p_submission_id,
      jsonb_build_object('order_id', v_order.id)
    );

  else
    update public.manual_payment_submissions
    set status = 'UNDER_REVIEW', updated_at = now()
    where id = p_submission_id;

    insert into public.payment_verification_events (
      submission_id, order_id, reviewer_id, decision, internal_note
    )
    values (
      p_submission_id, v_order.id, v_actor, 'UNDER_REVIEW', nullif(btrim(p_internal_note), '')
    );

    insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
    values (
      v_actor, 'MANUAL_PAYMENT_REVIEW_STARTED', 'manual_payment_submissions', p_submission_id,
      jsonb_build_object('order_id', v_order.id)
    );
  end if;

  return jsonb_build_object('submission_id', p_submission_id, 'decision', p_decision);
end;
$function$;

revoke all on function public.review_manual_payment(uuid, text, bigint, text, text) from public, anon;
grant execute on function public.review_manual_payment(uuid, text, bigint, text, text) to authenticated;

create or replace function public.open_order_dispute(p_order_id uuid, p_reason text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_role text := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', 'buyer');
  v_order public.orders%rowtype;
  v_dispute_id uuid;
begin
  if v_actor is null or v_role not in ('buyer', 'seller') then
    raise exception 'order participant authentication required' using errcode = '42501';
  end if;
  perform private.assert_launch_flag('disputes_enabled');

  if p_reason is null or char_length(btrim(p_reason)) not between 10 and 3000 then
    raise exception 'dispute reason must contain 10 to 3000 characters' using errcode = '22023';
  end if;

  select * into v_order
  from public.orders o
  where o.id = p_order_id
  for update;

  if not found or (v_order.buyer_id <> v_actor and v_order.seller_id <> v_actor) then
    raise exception 'order not found' using errcode = '42501';
  end if;
  if v_order.status not in ('PAID', 'IN_PROGRESS', 'COMPLETED') then
    raise exception 'order cannot be disputed in its current state' using errcode = '22023';
  end if;

  insert into public.order_disputes (
    order_id, opened_by, reason, order_status_before_dispute
  )
  values (
    v_order.id, v_actor, btrim(p_reason), v_order.status
  )
  returning id into v_dispute_id;

  update public.orders set status = 'DISPUTED', updated_at = now()
  where id = v_order.id;

  insert into public.order_dispute_events (
    dispute_id, order_id, actor_id, event_type, visibility, body
  )
  values (
    v_dispute_id, v_order.id, v_actor, 'OPENED', 'PARTICIPANTS', btrim(p_reason)
  );

  insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
  values (
    v_actor, 'ORDER_DISPUTE_OPENED', 'order_disputes', v_dispute_id,
    jsonb_build_object('order_id', v_order.id, 'previous_status', v_order.status)
  );

  return v_dispute_id;
end;
$function$;

revoke all on function public.open_order_dispute(uuid, text) from public, anon;
grant execute on function public.open_order_dispute(uuid, text) to authenticated;

create or replace function public.add_order_dispute_message(p_dispute_id uuid, p_body text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_dispute public.order_disputes%rowtype;
  v_event_id uuid;
begin
  if v_actor is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  perform private.assert_launch_flag('disputes_enabled');

  if p_body is null or char_length(btrim(p_body)) not between 1 and 4000 then
    raise exception 'message must contain 1 to 4000 characters' using errcode = '22023';
  end if;

  select d.* into v_dispute
  from public.order_disputes d
  join public.orders o on o.id = d.order_id
  where d.id = p_dispute_id
    and (o.buyer_id = v_actor or o.seller_id = v_actor)
  for update of d;

  if not found or v_dispute.status not in ('OPEN', 'UNDER_REVIEW') then
    raise exception 'dispute is not available for messages' using errcode = '42501';
  end if;

  insert into public.order_dispute_events (
    dispute_id, order_id, actor_id, event_type, visibility, body
  )
  values (
    v_dispute.id, v_dispute.order_id, v_actor, 'MESSAGE', 'PARTICIPANTS', btrim(p_body)
  )
  returning id into v_event_id;

  return v_event_id;
end;
$function$;

revoke all on function public.add_order_dispute_message(uuid, text) from public, anon;
grant execute on function public.add_order_dispute_message(uuid, text) to authenticated;

create or replace function public.review_order_dispute(
  p_dispute_id uuid,
  p_action text,
  p_resolution text default null,
  p_resolution_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_dispute public.order_disputes%rowtype;
  v_next_status text;
  v_next_resolution text;
begin
  perform private.assert_admin_aal2();
  perform private.assert_launch_flag('disputes_enabled');

  if p_action is null or p_action not in ('UNDER_REVIEW', 'RESOLVE', 'REJECT')
     or (p_resolution_note is not null and char_length(p_resolution_note) > 3000) then
    raise exception 'invalid dispute action' using errcode = '22023';
  end if;
  if p_action = 'RESOLVE' and (p_resolution is null or p_resolution not in ('BUYER_FAVOR', 'SELLER_FAVOR', 'NO_ACTION')) then
    raise exception 'a valid resolution is required' using errcode = '22023';
  end if;

  select * into v_dispute
  from public.order_disputes d
  where d.id = p_dispute_id
  for update;

  if not found or v_dispute.status not in ('OPEN', 'UNDER_REVIEW') then
    raise exception 'dispute is not reviewable' using errcode = '22023';
  end if;

  if p_action = 'UNDER_REVIEW' then
    update public.order_disputes
    set status = 'UNDER_REVIEW', updated_at = now()
    where id = p_dispute_id;

    insert into public.order_dispute_events (
      dispute_id, order_id, actor_id, event_type, visibility, body
    )
    values (
      p_dispute_id, v_dispute.order_id, v_actor, 'UNDER_REVIEW', 'STAFF', nullif(btrim(p_resolution_note), '')
    );

    v_next_status := 'UNDER_REVIEW';
    v_next_resolution := null;

  elsif p_action = 'REJECT' then
    update public.order_disputes
    set status = 'REJECTED',
        resolution = 'NO_ACTION',
        resolution_note = nullif(btrim(p_resolution_note), ''),
        resolved_by = v_actor,
        resolved_at = now(),
        updated_at = now()
    where id = p_dispute_id;

    update public.orders
    set status = v_dispute.order_status_before_dispute, updated_at = now()
    where id = v_dispute.order_id and status = 'DISPUTED';

    insert into public.order_dispute_events (
      dispute_id, order_id, actor_id, event_type, visibility, body
    )
    values (
      p_dispute_id, v_dispute.order_id, v_actor, 'REJECTED', 'PARTICIPANTS', nullif(btrim(p_resolution_note), '')
    );

    v_next_status := 'REJECTED';
    v_next_resolution := 'NO_ACTION';

  else
    update public.order_disputes
    set status = 'RESOLVED',
        resolution = p_resolution,
        resolution_note = nullif(btrim(p_resolution_note), ''),
        resolved_by = v_actor,
        resolved_at = now(),
        updated_at = now()
    where id = p_dispute_id;

    if p_resolution in ('SELLER_FAVOR', 'NO_ACTION') then
      update public.orders
      set status = v_dispute.order_status_before_dispute, updated_at = now()
      where id = v_dispute.order_id and status = 'DISPUTED';
    end if;

    insert into public.order_dispute_events (
      dispute_id, order_id, actor_id, event_type, visibility, body,
      metadata
    )
    values (
      p_dispute_id, v_dispute.order_id, v_actor, 'RESOLVED', 'PARTICIPANTS',
      nullif(btrim(p_resolution_note), ''),
      jsonb_build_object('resolution', p_resolution)
    );

    v_next_status := 'RESOLVED';
    v_next_resolution := p_resolution;
  end if;

  insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
  values (
    v_actor, 'ORDER_DISPUTE_' || p_action, 'order_disputes', p_dispute_id,
    jsonb_build_object('order_id', v_dispute.order_id, 'status', v_next_status, 'resolution', v_next_resolution)
  );

  return jsonb_build_object('dispute_id', p_dispute_id, 'status', v_next_status, 'resolution', v_next_resolution);
end;
$function$;

revoke all on function public.review_order_dispute(uuid, text, text, text) from public, anon;
grant execute on function public.review_order_dispute(uuid, text, text, text) to authenticated;

create or replace function public.request_manual_refund(
  p_dispute_id uuid,
  p_amount_minor bigint,
  p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_dispute public.order_disputes%rowtype;
  v_order public.orders%rowtype;
  v_refund_id uuid;
begin
  if v_actor is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  perform private.assert_launch_flag('manual_refunds_enabled');

  if p_reason is null or char_length(btrim(p_reason)) not between 5 and 2000
     or p_amount_minor is null or p_amount_minor <= 0 then
    raise exception 'invalid refund request' using errcode = '22023';
  end if;

  select d.* into v_dispute
  from public.order_disputes d
  join public.orders o on o.id = d.order_id
  where d.id = p_dispute_id
    and o.buyer_id = v_actor
  for update of d;

  if not found or v_dispute.status <> 'RESOLVED' or v_dispute.resolution <> 'BUYER_FAVOR' then
    raise exception 'a buyer-favour resolved dispute is required' using errcode = '42501';
  end if;

  select * into v_order
  from public.orders o
  where o.id = v_dispute.order_id
  for update;

  if v_order.status <> 'DISPUTED' or p_amount_minor <> v_order.total_price_minor then
    raise exception 'only a full-order refund can be requested for this case' using errcode = '22023';
  end if;

  insert into public.manual_refunds (
    order_id, dispute_id, requested_by, amount_minor, currency, reason
  )
  values (
    v_order.id, v_dispute.id, v_actor, p_amount_minor, 'EGP', btrim(p_reason)
  )
  returning id into v_refund_id;

  insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
  values (
    v_actor, 'MANUAL_REFUND_REQUESTED', 'manual_refunds', v_refund_id,
    jsonb_build_object('order_id', v_order.id, 'amount_minor', p_amount_minor)
  );

  return v_refund_id;
end;
$function$;

revoke all on function public.request_manual_refund(uuid, bigint, text) from public, anon;
grant execute on function public.request_manual_refund(uuid, bigint, text) to authenticated;

create or replace function public.review_manual_refund(
  p_refund_id uuid,
  p_action text,
  p_external_transfer_reference text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_refund public.manual_refunds%rowtype;
  v_order public.orders%rowtype;
  v_next_status text;
begin
  perform private.assert_admin_aal2();
  perform private.assert_launch_flag('manual_refunds_enabled');

  if p_action is null or p_action not in ('UNDER_REVIEW', 'APPROVE', 'REJECT', 'MARK_PAID') then
    raise exception 'invalid refund action' using errcode = '22023';
  end if;

  select * into v_refund
  from public.manual_refunds r
  where r.id = p_refund_id
  for update;

  if not found then
    raise exception 'refund request not found' using errcode = 'P0002';
  end if;

  if p_action = 'UNDER_REVIEW' then
    if v_refund.status <> 'REQUESTED' then
      raise exception 'refund is not awaiting review' using errcode = '22023';
    end if;
    v_next_status := 'UNDER_REVIEW';

  elsif p_action = 'APPROVE' then
    if v_refund.status not in ('REQUESTED', 'UNDER_REVIEW') then
      raise exception 'refund cannot be approved from this state' using errcode = '22023';
    end if;
    v_next_status := 'APPROVED';

  elsif p_action = 'REJECT' then
    if v_refund.status not in ('REQUESTED', 'UNDER_REVIEW') then
      raise exception 'refund cannot be rejected from this state' using errcode = '22023';
    end if;
    v_next_status := 'REJECTED';

  else
    if v_refund.status <> 'APPROVED'
       or p_external_transfer_reference is null
       or char_length(btrim(p_external_transfer_reference)) not between 5 and 128 then
      raise exception 'an approved refund and valid outgoing transfer reference are required' using errcode = '22023';
    end if;
    v_next_status := 'PAID';
  end if;

  if v_next_status = 'PAID' then
    select * into v_order
    from public.orders o
    where o.id = v_refund.order_id
    for update;
    if not found or v_order.status <> 'DISPUTED' or v_refund.amount_minor <> v_order.total_price_minor then
      raise exception 'refund must match a disputed order total' using errcode = '22023';
    end if;
  end if;

  update public.manual_refunds
  set status = v_next_status,
      external_transfer_reference = case when v_next_status = 'PAID' then btrim(p_external_transfer_reference) else external_transfer_reference end,
      processed_by = case when v_next_status in ('PAID', 'REJECTED') then v_actor else processed_by end,
      processed_at = case when v_next_status in ('PAID', 'REJECTED') then now() else processed_at end,
      updated_at = now()
  where id = p_refund_id;

  if v_next_status = 'PAID' then
    update public.orders
    set status = 'REFUNDED', updated_at = now()
    where id = v_refund.order_id and status = 'DISPUTED';
  end if;

  insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
  values (
    v_actor, 'MANUAL_REFUND_' || v_next_status, 'manual_refunds', p_refund_id,
    jsonb_build_object('order_id', v_refund.order_id, 'amount_minor', v_refund.amount_minor, 'status', v_next_status)
  );

  return jsonb_build_object('refund_id', p_refund_id, 'status', v_next_status);
end;
$function$;

revoke all on function public.review_manual_refund(uuid, text, text) from public, anon;
grant execute on function public.review_manual_refund(uuid, text, text) to authenticated;

commit;
