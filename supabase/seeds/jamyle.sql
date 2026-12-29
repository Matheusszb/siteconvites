begin;
insert into public.events(title,hosts,kind,slug,starts_at,venue,address,whatsapp,deadline,status)
values ('Jamyle • 15 anos','Jamyle','15 anos','jamyle','2027-02-13 19:30:00-03','A definir','A definir','5521964101687','2027-02-13 19:30:00-03','active')
on conflict(slug) do nothing;
insert into public.jamyle_settings(event_id) select id from public.events where slug='jamyle'
on conflict(event_id) do nothing;
commit;
