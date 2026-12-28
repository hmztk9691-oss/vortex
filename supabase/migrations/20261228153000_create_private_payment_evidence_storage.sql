-- VORTEX private payment receipt storage and guarded attachment.
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vortex-payment-evidence',
  'vortex-payment-evidence',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
set name = excluded.name,
    public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists vortex_payment_evidence_buyer_upload on storage.objects;
create policy vortex_payment_evidence_buyer_upload
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'vortex-payment-evidence'
  and owner_id = (select auth.uid())::text
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'buyer'
  and name ~ (
    '^' || (select auth.uid())::text ||
    '/[0-9a-fA-F-]{36}/[0-9a-fA-F-]{36}/[A-Za-z0-9_-]+[.](jpg|jpeg|png|webp|pdf)$'
  )
  and exists (
    select 1
    from public.manual_payment_submissions s
    where s.id::text = (storage.foldername(name))[3]
      and s.order_id::text = (storage.foldername(name))[2]
      and s.buyer_id = (select auth.uid())
      and s.status in ('SUBMITTED', 'UNDER_REVIEW')
      and s.receipt_object_path is null
  )
);

drop policy if exists vortex_payment_evidence_admin_aal2_read on storage.objects;
create policy vortex_payment_evidence_admin_aal2_read
on storage.objects
for select
to authenticated
using (
  bucket_id = 'vortex-payment-evidence'
  and (select private.is_admin_aal2())
);

create or replace function public.attach_manual_payment_receipt(
  p_submission_id uuid,
  p_object_path text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_submission public.manual_payment_submissions%rowtype;
begin
  if v_actor is null
     or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'buyer' then
    raise exception 'buyer authentication required' using errcode = '42501';
  end if;

  perform private.assert_launch_flag('manual_payments_enabled');

  if p_submission_id is null
     or p_object_path is null
     or char_length(p_object_path) > 1024
     or p_object_path !~ (
       '^' || v_actor::text ||
       '/[0-9a-fA-F-]{36}/' || p_submission_id::text ||
       '/[A-Za-z0-9_-]+[.](jpg|jpeg|png|webp|pdf)$'
     ) then
    raise exception 'invalid receipt path' using errcode = '22023';
  end if;

  select * into v_submission
  from public.manual_payment_submissions s
  where s.id = p_submission_id
    and s.buyer_id = v_actor
  for update;

  if not found
     or v_submission.status not in ('SUBMITTED', 'UNDER_REVIEW')
     or v_submission.receipt_object_path is not null then
    raise exception 'payment submission is not eligible for a receipt' using errcode = '22023';
  end if;

  if not exists (
    select 1
    from storage.objects o
    where o.bucket_id = 'vortex-payment-evidence'
      and o.name = p_object_path
      and o.owner_id = v_actor::text
  ) then
    raise exception 'uploaded receipt object not found' using errcode = 'P0002';
  end if;

  update public.manual_payment_submissions
  set receipt_object_path = p_object_path,
      updated_at = now()
  where id = p_submission_id;

  insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
  values (
    v_actor,
    'MANUAL_PAYMENT_RECEIPT_ATTACHED',
    'manual_payment_submissions',
    p_submission_id,
    jsonb_build_object('order_id', v_submission.order_id, 'mime_scope', 'restricted_payment_evidence')
  );

  return p_submission_id;
end;
$function$;

revoke all on function public.attach_manual_payment_receipt(uuid, text) from public, anon;
grant execute on function public.attach_manual_payment_receipt(uuid, text) to authenticated;

comment on function public.attach_manual_payment_receipt(uuid, text) is
  'Attaches a buyer-owned private payment receipt object to an eligible manual payment submission.';

commit;
