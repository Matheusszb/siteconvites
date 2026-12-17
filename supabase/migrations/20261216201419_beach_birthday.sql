-- The guest list already has event-scoped RLS. Keep the extra answers on the
-- same row so removal and access revocation also cover them.
alter table public.rsvp_submissions
 add column arrival text check (arrival in ('morning','start','undecided')),
 add column guess text check (length(guess)<=400);

create function public.record_beach_group(eid uuid, names text[], tel text,
 request_key uuid, arrival_choice text, prediction text) returns uuid
language plpgsql security invoker set search_path='' as $$
declare receipt uuid;
begin
 if arrival_choice is null then raise exception 'arrival'; end if;
 -- record_group locks the event, verifies publication, limits and retries.
 receipt := public.record_group(eid,'eremilson-e-carlos',names,tel,request_key);
 update public.rsvp_submissions set arrival=arrival_choice,guess=prediction
 where event_id=eid and code=receipt and arrival is null;
 if not found and not exists (
   select 1 from public.rsvp_submissions where event_id=eid and code=receipt
   and arrival=arrival_choice and guess is not distinct from prediction
 ) then raise exception 'conflict'; end if;
 return receipt;
end $$;
revoke all on function public.record_beach_group(uuid,text[],text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.record_beach_group(uuid,text[],text,uuid,text,text) to service_role;

-- The model trigger also runs on drafts. Keep the sample private.
do $$
declare draft uuid;
begin
 insert into public.events(title,hosts,kind,slug,starts_at,venue,address,whatsapp,deadline,status)
 values ('Três Brindes à Beira-Mar','Eremilson Moura & Carlos A Botella','Aniversário',
 'eremilson-e-carlos','2027-03-27 13:00 America/Fortaleza','Casa de praia',
 'Porto das Dunas, Aquiraz, Ceará','5585998196180','2027-03-27 13:00 America/Fortaleza','draft')
 on conflict (slug) do nothing returning id into draft;
 update public.invitation_models set visible=false where id=draft;
end $$;
