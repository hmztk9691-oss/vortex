do $migration$
declare
  v_definition text;
  v_updated text;
begin
  v_definition := pg_get_functiondef('public.transition_order(uuid, text)'::regprocedure);

  v_updated := replace(
    v_definition,
    $find$  if v_actor is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if p_action not in$find$,
    $replacement$  if v_actor is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if v_role = 'admin' then
    perform private.assert_admin_aal2();
  end if;

  if p_action not in$replacement$
  );

  if v_updated = v_definition then
    raise exception 'Could not move the order AAL2 guard before record lookup';
  end if;

  v_definition := v_updated;
  v_updated := replace(
    v_definition,
    $find$  if v_role = 'admin' then
    perform private.assert_admin_aal2();
    if p_action = 'OPEN_DISPUTE'$find$,
    $replacement$  if v_role = 'admin' then
    if p_action = 'OPEN_DISPUTE'$replacement$
  );

  if v_updated = v_definition then
    raise exception 'Could not remove the redundant order AAL2 guard';
  end if;

  execute v_updated;
end;
$migration$;
