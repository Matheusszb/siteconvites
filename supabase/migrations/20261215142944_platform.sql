create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 name text not null check(length(trim(name)) between 2 and 120),
 email text not null unique,
 phone text check(phone ~ '^[1-9][0-9]{9,10}$'),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.platform_roles (
 user_id uuid primary key references public.profiles on delete cascade,
 role text not null default 'admin' check(role='admin')
);
create table public.events (
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(trim(title)) between 2 and 140),
 hosts text not null check(length(trim(hosts)) between 2 and 240),
 kind text not null check(length(trim(kind)) between 2 and 80),
 slug text not null unique check(length(slug)<=90 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 starts_at timestamptz not null,
 venue text not null check(length(trim(venue)) between 2 and 180),
 address text not null check(length(trim(address)) between 2 and 350),
 whatsapp text check(whatsapp ~ '^55[1-9][0-9]{9,10}$'),
 deadline timestamptz not null check(deadline<=starts_at),
 per_group int not null default 20 check(per_group between 1 and 200),
 capacity int check(capacity>0),
 status text not null default 'draft' check(status in ('draft','active','disabled','archived')),
 accepting boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index events_date on public.events(starts_at);
create table public.event_members (
 event_id uuid references public.events on delete cascade,
 user_id uuid references public.profiles on delete cascade,
 primary key(event_id,user_id)
);
create index member_lookup on public.event_members(user_id,event_id);
create table public.rsvp_submissions (
 id uuid primary key default gen_random_uuid(),
 event_id uuid not null references public.events on delete cascade,
 contact text not null check(length(trim(contact)) between 2 and 120),
 phone text not null check(phone ~ '^[1-9][0-9]{9,10}$'),
 quantity int not null check(quantity between 1 and 200),
 status text not null default 'confirmed' check(status in ('confirmed','cancelled')),
 code uuid not null default gen_random_uuid() unique,
 request_id uuid not null,
 created_at timestamptz not null default now(),
 unique(event_id,request_id),unique(event_id,id)
);
create index submissions_recent on public.rsvp_submissions(event_id,created_at desc);
create table public.guests (
 id uuid primary key default gen_random_uuid(),
 event_id uuid not null references public.events on delete cascade,
 submission_id uuid not null,
 position int not null check(position>=1),
 name text not null check(length(trim(name)) between 2 and 120),
 status text not null default 'confirmed' check(status in ('confirmed','cancelled')),
 attended boolean not null default false,
 created_at timestamptz not null default now(),
 foreign key(event_id,submission_id) references public.rsvp_submissions(event_id,id) on delete cascade,
 unique(submission_id,position)
);
create index guest_event on public.guests(event_id,submission_id);
create table public.notifications (
 id uuid primary key default gen_random_uuid(),
 event_id uuid not null references public.events on delete cascade,
 submission_id uuid not null unique,
 created_at timestamptz not null default now(),
 foreign key(event_id,submission_id) references public.rsvp_submissions(event_id,id) on delete cascade
);
create index notification_event on public.notifications(event_id,created_at desc);

create function private.admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.platform_roles r join public.profiles p on r.user_id=p.id where p.active and p.id=auth.uid())
$$;
create function private.allowed(e uuid) returns boolean language sql stable security definer set search_path='' as $$
 select private.admin() or exists(select 1 from public.event_members m join public.profiles p on p.id=m.user_id where p.active and m.user_id=auth.uid() and m.event_id=e)
$$;
revoke all on function private.admin(), private.allowed(uuid) from public,anon;
grant execute on function private.admin(), private.allowed(uuid) to authenticated;

do $$
declare t text;
begin
 foreach t in array array['profiles','platform_roles','events','event_members','rsvp_submissions','guests','notifications'] loop
 execute format('alter table public.%I enable row level security', t);
 execute format('revoke all on public.%I from public, anon, authenticated', t);
 execute format('grant select on public.%I to authenticated',t);
 execute format('grant select,insert,update,delete on public.%I to service_role',t);
 end loop;
end $$;
create policy profiles_read on public.profiles for select to authenticated using(id=(select auth.uid()) or (select private.admin()));
create policy roles_read on public.platform_roles for select to authenticated using((select private.admin()));
create policy events_read on public.events for select to authenticated using(private.allowed(id));
create policy members_read on public.event_members for select to authenticated using((select private.admin()) or (user_id=(select auth.uid()) and private.allowed(event_id)));
create policy submissions_read on public.rsvp_submissions for select to authenticated using(private.allowed(event_id));
create policy guests_read on public.guests for select to authenticated using(private.allowed(event_id));
create policy notifications_read on public.notifications for select to authenticated using(private.allowed(event_id));

-- Only platform administrators may change registrations and memberships.
grant insert,update,delete on public.events,public.event_members to authenticated;
create policy events_write on public.events for all to authenticated using((select private.admin())) with check((select private.admin()));
create policy members_write on public.event_members for all to authenticated using((select private.admin())) with check((select private.admin()));

create function private.event_update() returns trigger language plpgsql set search_path='' as $$
begin
 new.updated_at=now();
 if new.capacity is not null and new.capacity < (select coalesce(sum(quantity),0) from public.rsvp_submissions where event_id=new.id and status='confirmed') then raise exception 'capacity'; end if;
 return new;
end $$;
create trigger event_update before update on public.events for each row execute function private.event_update();

create function public.save_event(data jsonb, members uuid[]) returns uuid language plpgsql security invoker set search_path='' as $$
declare e public.events;
begin
 if not private.admin() then raise exception 'denied'; end if;
 e=jsonb_populate_record(null::public.events,data);
 if e.id is null then
 insert into public.events(title,hosts,kind,slug,starts_at,venue,address,whatsapp,deadline,per_group,capacity,status,accepting)
 values(e.title,e.hosts,e.kind,e.slug,e.starts_at,e.venue,e.address,e.whatsapp,e.deadline,e.per_group,e.capacity,e.status,e.accepting) returning id into e.id;
 else
 update public.events set title=e.title,hosts=e.hosts,kind=e.kind,slug=e.slug,starts_at=e.starts_at,venue=e.venue,address=e.address,whatsapp=e.whatsapp,deadline=e.deadline,per_group=e.per_group,capacity=e.capacity,status=e.status,accepting=e.accepting where id=e.id and updated_at=e.updated_at;
 if not found then raise exception 'stale'; end if;
 end if;
 delete from public.event_members where event_id=e.id;
 insert into public.event_members select e.id, unnest(members);
 return e.id;
end $$;
revoke all on function public.save_event(jsonb,uuid[]) from public,anon;
grant execute on function public.save_event(jsonb,uuid[]) to authenticated;

insert into public.events(title,hosts,kind,slug,starts_at,venue,address,deadline)
values('Valéria & Thiago','Valéria & Thiago','Casamento','valeria-e-thiago','2027-01-16 11:30-03','Restaurante Bodegon','Estrada da Boiada, 2260 – Aquários, Vinhedo – SP','2027-01-06 23:59:59-03');