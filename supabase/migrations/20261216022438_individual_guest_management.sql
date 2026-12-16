-- Individual changes remain atomic under the same event lock as public RSVP.
create or replace function private.edit_guest(eid uuid,gid uuid,op text,full_name text,tel text,present boolean)
returns void language plpgsql security definer set search_path='' as $$
declare g public.guests; item record; remaining int;
begin
 if auth.uid() is null or not private.allowed(eid) then raise exception 'denied'; end if;
 perform 1 from public.events where id=eid for update;
 select * into strict g from public.guests where event_id=eid and id=gid;
 case op
 when 'attendance' then
  if g.status<>'confirmed' then raise exception 'cancelled'; end if;
  update public.guests set attended=present where id=gid;
 when 'edit' then
  update public.guests set name=full_name where id=gid;
  update public.rsvp_submissions set phone=tel,contact=case when g.position=1 then full_name else contact end where id=g.submission_id;
 when 'cancel' then
  update public.rsvp_submissions set status='cancelled' where id=g.submission_id;
  update public.guests set status='cancelled',attended=false where submission_id=g.submission_id;
 when 'delete' then
  delete from public.guests where id=gid;
  select count(*) into remaining from public.guests where submission_id=g.submission_id;
  if remaining=0 then
   delete from public.rsvp_submissions where id=g.submission_id;
  else
   for item in select id,position from public.guests where submission_id=g.submission_id and position>g.position order by position loop
    update public.guests set position=item.position-1 where id=item.id;
   end loop;
   update public.rsvp_submissions set quantity=remaining,contact=(select name from public.guests where submission_id=g.submission_id and position=1) where id=g.submission_id;
  end if;
 else raise exception 'invalid';
 end case;
end $$;
revoke all on function private.edit_guest(uuid,uuid,text,text,text,boolean) from public,anon;
grant execute on function private.edit_guest(uuid,uuid,text,text,text,boolean) to authenticated;
