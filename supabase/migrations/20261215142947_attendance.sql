-- Only server-validated public requests may enter this function.
create function public.record_group(eid uuid, slug_check text, names text[], tel text, request_key uuid, actor uuid default null)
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
 if actor is null and (e.status<>'active' or not e.accepting or e.deadline<clock_timestamp()) then raise exception 'closed'; end if;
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

-- Authenticated users have no direct UPDATE privileges on guests or submissions.
create function private.edit_guest(eid uuid,gid uuid,op text,full_name text,tel text,present boolean)
returns void language plpgsql security definer set search_path='' as $$
declare g public.guests;
begin
 if auth.uid() is null or not private.allowed(eid) then raise exception 'denied'; end if;
 perform 1 from public.events where id=eid for update;
 select * into strict g from public.guests where event_id=eid and id=gid and status='confirmed';
 case op
 when 'attendance' then update public.guests set attended=present where id=gid;
 when 'edit' then
 update public.guests set name=full_name where id=gid;
 update public.rsvp_submissions set phone=tel,contact=case when g.position=1 then full_name else contact end where id=g.submission_id;
 when 'cancel' then
 update public.rsvp_submissions set status='cancelled' where id=g.submission_id;
 update public.guests set status='cancelled',attended=false where submission_id=g.submission_id;
 else raise exception 'invalid';
 end case;
end $$;
create function public.manage_guest(eid uuid,gid uuid,op text,full_name text default null,tel text default null,present boolean default null)
returns void language sql security invoker set search_path='' as $$ select private.edit_guest(eid,gid,op,full_name,tel,present) $$;
revoke all on function private.edit_guest(uuid,uuid,text,text,text,boolean),public.manage_guest(uuid,uuid,text,text,text,boolean) from public,anon;
grant execute on function private.edit_guest(uuid,uuid,text,text,text,boolean),public.manage_guest(uuid,uuid,text,text,text,boolean) to authenticated;