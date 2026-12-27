-- Privileged seller-application review with trusted Auth role promotion.
create or replace function public.review_seller_application(
  p_application_id uuid,
  p_decision text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_application public.seller_applications%rowtype;
  v_next_status text;
begin
  if v_actor is null or (select auth.jwt()) -> 'app_metadata' ->> 'role' <> 'admin' then
    raise exception 'admin access required' using errcode = '42501';
  end if;

  if p_decision not in ('APPROVE', 'REJECT') then
    raise exception 'invalid decision' using errcode = '22023';
  end if;

  select * into v_application
  from public.seller_applications
  where id = p_application_id
  for update;

  if not found then
    raise exception 'application not found' using errcode = 'P0002';
  end if;

  if v_application.status <> 'PENDING' then
    raise exception 'application already reviewed' using errcode = '22023';
  end if;

  v_next_status := case p_decision when 'APPROVE' then 'APPROVED' else 'REJECTED' end;

  update public.seller_applications
  set status = v_next_status, reviewed_at = now()
  where id = p_application_id;

  if p_decision = 'APPROVE' then
    update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'seller'),
        updated_at = now()
    where id = v_application.user_id;

    update public.users
    set role = 'SELLER'::public."Role", "updatedAt" = now()
    where "authUserId" = v_application.user_id;
  end if;

  insert into public.audit_logs(actor_id, action, entity, entity_id, metadata)
  values (
    v_actor,
    'SELLER_APPLICATION_' || v_next_status,
    'seller_applications',
    p_application_id,
    jsonb_build_object('user_id', v_application.user_id)
  );

  return v_next_status;
end;
$$;

revoke all on function public.review_seller_application(uuid, text) from public, anon;
grant execute on function public.review_seller_application(uuid, text) to authenticated;
