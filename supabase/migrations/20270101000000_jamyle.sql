begin;

create table public.jamyle_settings (
  event_id uuid primary key references public.events on delete cascade,
  settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings)='object')
);
alter table public.jamyle_settings enable row level security;
revoke all on public.jamyle_settings from public,anon,authenticated;
grant select,update on public.jamyle_settings to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('jamyle','jamyle',true,15728640,array['image/webp','image/jpeg','image/png','audio/mpeg']);
commit;
