-- Existing invitations remain available until explicitly expired or disabled.
alter table public.events add column if not exists expires_at timestamptz;

create or replace function public.save_event(data jsonb, members uuid[]) returns uuid language plpgsql security invoker set search_path='' as $$
declare e public.events;
begin
 if not private.admin() then raise exception 'denied'; end if;
 e=jsonb_populate_record(null::public.events,data);
 if e.id is null then
 insert into public.events(title,hosts,kind,slug,starts_at,venue,address,whatsapp,deadline,per_group,capacity,status,accepting,expires_at)
 values(e.title,e.hosts,e.kind,e.slug,e.starts_at,e.venue,e.address,e.whatsapp,e.deadline,e.per_group,e.capacity,e.status,e.accepting,e.expires_at) returning id into e.id;
 else
 update public.events set title=e.title,hosts=e.hosts,kind=e.kind,slug=e.slug,starts_at=e.starts_at,venue=e.venue,address=e.address,whatsapp=e.whatsapp,deadline=e.deadline,per_group=e.per_group,capacity=e.capacity,status=e.status,accepting=e.accepting,
 expires_at=case when data ? 'expires_at' then e.expires_at else expires_at end
 where id=e.id and updated_at=e.updated_at;
 if not found then raise exception 'stale'; end if;
 end if;
 delete from public.event_members where event_id=e.id;
 insert into public.event_members select e.id, unnest(members);
 return e.id;
end $$;
revoke all on function public.save_event(jsonb,uuid[]) from public,anon;
grant execute on function public.save_event(jsonb,uuid[]) to authenticated;

-- Only server-validated public requests may enter this function.
create or replace function public.record_group(eid uuid, slug_check text, names text[], tel text, request_key uuid, actor uuid default null)
returns uuid language plpgsql security invoker set search_path='' as $$
declare e public.events; s public.rsvp_submissions; n int:=cardinality(names);
begin
 select * into e from public.events where id=eid for update;
 if not found or e.slug is distinct from slug_check then raise exception 'missing'; end if;
 if actor is not null and not exists(
 select 1 from public.profiles p where p.id=actor and p.active and
 (exists(select 1 from public.platform_roles where user_id=actor) or exists(select 1 from public.event_members where event_id=eid and user_id=actor))
 ) then raise exception 'denied'; end if;
 select * into s from public.rsvp_submissions where event_id=eid and request_id=request_key;
 if found then
 if s.status='cancelled' or s.phone is distinct from tel or names is distinct from
 (select array_agg(name order by position) from public.guests where submission_id=s.id)
 then raise exception 'conflict'; end if;
 return s.code;
 end if;
 if actor is null and (e.status<>'active' or not e.accepting or clock_timestamp() >= e.deadline + interval '1 second' or clock_timestamp() >= e.expires_at) then raise exception 'closed'; end if;
 if n is null or n<1 or n>e.per_group then raise exception 'size'; end if;
 if e.capacity is not null and n+(select coalesce(sum(quantity),0) from public.rsvp_submissions where event_id=eid and status='confirmed')>e.capacity then raise exception 'capacity'; end if;
 insert into public.rsvp_submissions(event_id,contact,phone,quantity,request_id) values(eid,names[1],tel,n,request_key) returning * into s;
 insert into public.guests(event_id,submission_id,name,position)
 select eid,s.id,x,i from unnest(names) with ordinality as u(x,i);
 insert into public.notifications(event_id,submission_id) values(eid,s.id);
 return s.code;
end $$;
revoke all on function public.record_group(uuid,text,text[],text,uuid,uuid) from public,anon,authenticated;
grant execute on function public.record_group(uuid,text,text[],text,uuid,uuid) to service_role;
