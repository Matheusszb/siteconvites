-- These fields inherit the existing event-scoped RLS of rsvp_submissions.
alter table public.rsvp_submissions
  add column attendance boolean,
  add column message text check (length(message) <= 1000);

-- Only the server, after bot validation, may call this transaction.
create function public.record_wedding_group(
  eid uuid, names text[], tel text, request_key uuid,
  attending boolean, note text
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare e public.events; s public.rsvp_submissions; receipt uuid;
begin
  if attending is null or length(note) > 1000 then raise exception 'answer'; end if;
  select * into e from public.events where id=eid for update;
  if not found or e.slug <> 'gleidson-e-irene' then raise exception 'missing'; end if;
  select * into s from public.rsvp_submissions where event_id=eid and request_id=request_key;
  if found then
    if s.attendance is distinct from attending
      or coalesce(s.message,'') is distinct from coalesce(note,'')
      or s.phone is distinct from tel
      or (attending and s.status <> 'confirmed')
      or names is distinct from (select array_agg(name order by position) from public.guests where submission_id=s.id)
    then raise exception 'conflict'; end if;
    return s.code;
  end if;
  if attending then
    receipt := public.record_group(eid, 'gleidson-e-irene', names, tel, request_key);
    update public.rsvp_submissions set attendance=true, message=nullif(note,'') where event_id=eid and code=receipt;
  else
    if e.status <> 'active' or not e.accepting or e.deadline < clock_timestamp()
      or (e.expires_at is not null and e.expires_at <= clock_timestamp()) then raise exception 'closed'; end if;
    if cardinality(names) is distinct from 1 then raise exception 'size'; end if;
    insert into public.rsvp_submissions(event_id,contact,phone,quantity,request_id,status,attendance,message)
      values(eid,names[1],tel,1,request_key,'cancelled',false,nullif(note,'')) returning * into s;
    insert into public.guests(event_id,submission_id,name,position,status) values(eid,s.id,names[1],1,'cancelled');
    insert into public.notifications(event_id,submission_id) values(eid,s.id);
    receipt := s.code;
  end if;
  return receipt;
end $$;
revoke all on function public.record_wedding_group(uuid,text[],text,uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.record_wedding_group(uuid,text[],text,uuid,boolean,text) to service_role;

-- A reviewable draft; publication and couple account assignment use the panel.
do $$
declare invitation uuid;
begin
  insert into public.events(title,hosts,kind,slug,starts_at,venue,address,whatsapp,deadline,status,per_group)
  values('Gleidson & Irene','Gleidson & Irene','Casamento','gleidson-e-irene',
    '2026-12-29 16:00 America/Fortaleza','6º Ofício de Registro Civil',
    'Av. 19 de Outubro, Quadra 38, Casa 01 — Parque Piauí, Teresina–PI',
    '5586995678819','2026-12-29 16:00 America/Fortaleza','draft',20)
  on conflict(slug) do nothing returning id into invitation;
  update public.invitation_models set visible=false where id=invitation;
end $$;
