-- Os convites antigos continuam com idade desconhecida.
alter table public.guests add column age integer check (age >= 0);

create function public.record_jamyle_group(
  eid uuid, names text[], tel text, request_key uuid, ages integer[], actor uuid default null
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  receipt uuid;
  group_id uuid;
  saved integer[];
begin
  if cardinality(ages) is distinct from cardinality(names) or
     exists(select 1 from unnest(ages) age where age is null or age < 0)
  then raise exception 'invalid_age'; end if;

  -- record_group bloqueia o evento e aplica as regras de acesso, prazo e lotação.
  receipt := public.record_group(eid,'jamyle',names,tel,request_key,actor);
  select id into strict group_id from public.rsvp_submissions
    where event_id=eid and request_id=request_key;
  select array_agg(age order by position) into saved from public.guests
    where event_id=eid and submission_id=group_id;
  if saved is distinct from ages then
    if cardinality(saved) is distinct from cardinality(ages) or
       exists(select 1 from unnest(saved) a where a is not null)
    then raise exception 'conflict'; end if;
    update public.guests set age=ages[position]
      where event_id=eid and submission_id=group_id;
  end if;
  return receipt;
end $$;
revoke all on function public.record_jamyle_group(uuid,text[],text,uuid,integer[],uuid) from public,anon,authenticated;
grant execute on function public.record_jamyle_group(uuid,text[],text,uuid,integer[],uuid) to service_role;

create function private.edit_jamyle_guest(eid uuid,gid uuid,full_name text,tel text,years integer)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.events where id=eid and slug='jamyle')
  then raise exception 'missing'; end if;
  -- O editor existente verifica a sessão, o vínculo e o registro antes da alteração.
  perform private.edit_guest(eid,gid,'edit',full_name,tel,null);
  update public.guests set age=years where id=gid and event_id=eid and (years is not null or age is null);
  if not found then raise exception 'invalid_age'; end if;
end $$;

create function public.edit_jamyle_guest(eid uuid,gid uuid,full_name text,tel text,years integer)
returns void language sql security invoker set search_path='' as $$
  select private.edit_jamyle_guest(eid,gid,full_name,tel,years)
$$;
revoke all on function private.edit_jamyle_guest(uuid,uuid,text,text,integer),public.edit_jamyle_guest(uuid,uuid,text,text,integer) from public,anon;
grant execute on function private.edit_jamyle_guest(uuid,uuid,text,text,integer),public.edit_jamyle_guest(uuid,uuid,text,text,integer) to authenticated;

update public.events set venue='Salão Casarão de Festas do Alcântara',
  address='Rua César Lates, 28 – Laranjal, São Gonçalo – RJ, CEP 24720-440'
where slug='jamyle';
