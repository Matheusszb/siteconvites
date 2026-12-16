-- Permanent public samples intentionally have no foreign key to events.
-- Event deletion must never cascade into this catalogue.
create table public.invitation_models (
 id uuid primary key,
 slug text not null check(length(slug)<=90 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 hosts text not null check(length(trim(hosts)) between 2 and 240),
 kind text not null check(length(trim(kind)) between 2 and 80),
 visible boolean not null default true,
 created_at timestamptz not null,
 updated_at timestamptz not null default now()
);
alter table public.invitation_models enable row level security;
revoke all on public.invitation_models from public,anon,authenticated;
grant select,update,delete on public.invitation_models to service_role;

create function private.capture_invitation_model()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.invitation_models(id,slug,hosts,kind,created_at,updated_at)
 values(new.id,new.slug,new.hosts,new.kind,new.created_at,now())
 on conflict(id) do update set
  slug=excluded.slug,hosts=excluded.hosts,kind=excluded.kind,updated_at=excluded.updated_at;
 -- An intentional removal by Codex (visible=false) survives subsequent event saves.
 return new;
end $$;
revoke all on function private.capture_invitation_model() from public,anon,authenticated;
create trigger capture_invitation_model after insert or update on public.events
for each row execute function private.capture_invitation_model();

insert into public.invitation_models(id,slug,hosts,kind,created_at,updated_at)
select id,slug,hosts,kind,created_at,updated_at from public.events;
