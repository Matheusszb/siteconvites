begin;
insert into public.events(title,hosts,kind,slug,starts_at,venue,address,whatsapp,deadline,status)
values ('Jamyle • 15 anos','Jamyle','15 anos','jamyle','2027-02-13 19:30:00-03','Salão Casarão de Festas do Alcântara','Rua César Lates, 28 – Laranjal, São Gonçalo – RJ, CEP 24720-440','5521964101687','2027-02-13 19:30:00-03','active')
on conflict(slug) do nothing;
insert into public.jamyle_settings(event_id) select id from public.events where slug='jamyle'
on conflict(event_id) do nothing;
commit;
