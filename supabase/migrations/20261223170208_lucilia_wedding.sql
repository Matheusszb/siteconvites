-- Existing event-scoped SELECT RLS also protects the category of each guest.
alter table public.guests add column category text check (category in ('adult','child'));

create function public.record_lucilia_group(
 eid uuid, names text[], tel text, request_key uuid,
 attending boolean, note text, categories text[]
) returns uuid language plpgsql security invoker set search_path='' as $$
declare e public.events; s public.rsvp_submissions; receipt uuid;
begin
 select * into e from public.events where id=eid for update;
 if not found or e.slug <> 'lucilia-e-pedro-henrique' then raise exception 'missing'; end if;
 if attending is null or length(note)>1000 or cardinality(names) is null
   or cardinality(names)<1 or cardinality(names)>e.per_group
   or cardinality(categories) is distinct from cardinality(names)
   or categories[1] is distinct from 'adult'
   or exists(select 1 from unnest(categories) c where c is null or c not in ('adult','child'))
   or (not attending and cardinality(names)<>1) then raise exception 'answer'; end if;
 select * into s from public.rsvp_submissions where event_id=eid and request_id=request_key;
 if found then
   if s.attendance is distinct from attending
    or coalesce(s.message,'') is distinct from coalesce(note,'')
    or s.phone is distinct from tel
    or (attending and s.status <> 'confirmed')
    or names is distinct from (select array_agg(name order by position) from public.guests where submission_id=s.id)
    or categories is distinct from (select array_agg(category order by position) from public.guests where submission_id=s.id)
   then raise exception 'conflict'; end if;
   return s.code;
 end if;
 if attending then
   receipt := public.record_group(eid,'lucilia-e-pedro-henrique',names,tel,request_key);
   select * into s from public.rsvp_submissions where event_id=eid and code=receipt;
   update public.rsvp_submissions set attendance=true,message=nullif(note,'') where id=s.id;
   update public.guests g set category=categories[g.position] where submission_id=s.id;
 else
   if e.status <> 'active' or not e.accepting or e.deadline<clock_timestamp()
    or (e.expires_at is not null and e.expires_at<=clock_timestamp()) then raise exception 'closed'; end if;
   insert into public.rsvp_submissions(event_id,contact,phone,quantity,request_id,status,attendance,message)
    values(eid,names[1],tel,1,request_key,'cancelled',false,nullif(note,'')) returning * into s;
   insert into public.guests(event_id,submission_id,name,position,status,category)
    values(eid,s.id,names[1],1,'cancelled','adult');
   insert into public.notifications(event_id,submission_id) values(eid,s.id);
   receipt:=s.code;
 end if;
 return receipt;
end $$;
revoke all on function public.record_lucilia_group(uuid,text[],text,uuid,boolean,text,text[]) from public,anon,authenticated;
grant execute on function public.record_lucilia_group(uuid,text[],text,uuid,boolean,text,text[]) to service_role;

-- No invented deadline: keep RSVP closed until the owner chooses one in the panel.
do $$
declare invitation uuid;
begin
 insert into public.events(title,hosts,kind,slug,starts_at,venue,address,whatsapp,deadline,status,per_group,accepting)
 values('Lucília & Pedro Henrique','Lucília & Pedro Henrique','Casamento','lucilia-e-pedro-henrique',
  '2027-04-17 18:30:00-03','Cerimônia religiosa','Avenida João XXIII, nº 351 — Bairro Centro',
  null,'2027-04-17 18:30:00-03','draft',20,false)
 on conflict(slug) do nothing returning id into invitation;
 update public.invitation_models set visible=false where id=invitation;
end $$;
