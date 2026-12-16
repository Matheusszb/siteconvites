-- Preserve existing reads and restrict each write operation to administrators.
-- Replaces ALL policies so SELECT no longer evaluates a second policy.
alter policy events_read on public.events using (private.allowed(id) or (select private.admin()));
drop policy events_write on public.events;
create policy events_insert on public.events for insert to authenticated with check ((select private.admin()));
create policy events_update on public.events for update to authenticated using ((select private.admin())) with check ((select private.admin()));
create policy events_delete on public.events for delete to authenticated using ((select private.admin()));

drop policy members_write on public.event_members;
create policy members_insert on public.event_members for insert to authenticated with check ((select private.admin()));
create policy members_update on public.event_members for update to authenticated using ((select private.admin())) with check ((select private.admin()));
create policy members_delete on public.event_members for delete to authenticated using ((select private.admin()));

create index if not exists notification_submission on public.notifications(event_id,submission_id);
