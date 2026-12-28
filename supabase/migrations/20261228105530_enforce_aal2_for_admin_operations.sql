create or replace function private.assert_admin_aal2()
returns void
language plpgsql
set search_path = ''
as $function$
begin
  if auth.uid() is null
     or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'admin access required' using errcode = '42501';
  end if;

  if coalesce(auth.jwt() ->> 'aal', 'aal1') <> 'aal2' then
    raise exception 'multi-factor authentication required' using errcode = '42501';
  end if;
end;
$function$;

revoke all on function private.assert_admin_aal2() from public, anon, authenticated;

do $migration$
declare
  v_definition text;
  v_updated text;
begin
  v_definition := pg_get_functiondef('public.review_listing(uuid, text)'::regprocedure);
  v_updated := replace(
    v_definition,
    $find$  if v_actor is null or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'admin access required' using errcode = '42501';
  end if;$find$,
    $replacement$  if v_actor is null or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'admin access required' using errcode = '42501';
  end if;

  perform private.assert_admin_aal2();$replacement$
  );
  if v_updated = v_definition then
    raise exception 'Could not add AAL2 guard to review_listing';
  end if;
  execute v_updated;

  v_definition := pg_get_functiondef('public.review_seller_application(uuid, text)'::regprocedure);
  v_updated := replace(
    v_definition,
    $find$  if v_actor is null or coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'admin access required' using errcode = '42501';
  end if;$find$,
    $replacement$  if v_actor is null or coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'admin access required' using errcode = '42501';
  end if;
  perform private.assert_admin_aal2();$replacement$
  );
  if v_updated = v_definition then
    raise exception 'Could not add AAL2 guard to review_seller_application';
  end if;
  execute v_updated;

  v_definition := pg_get_functiondef('public.transition_order(uuid, text)'::regprocedure);
  v_updated := replace(
    v_definition,
    $find$  if v_role = 'admin' then
    if p_action = 'OPEN_DISPUTE'$find$,
    $replacement$  if v_role = 'admin' then
    perform private.assert_admin_aal2();
    if p_action = 'OPEN_DISPUTE'$replacement$
  );
  if v_updated = v_definition then
    raise exception 'Could not add AAL2 guard to transition_order';
  end if;
  execute v_updated;
end;
$migration$;
