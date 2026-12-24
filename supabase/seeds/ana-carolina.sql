-- Cadastro inicial idempotente. Sem publicar, abrir confirmações ou alterar registros existentes.
-- O campo deadline é obrigatório no sistema: inicia com o instante do evento,
-- mas não representa um prazo escolhido. O responsável deve defini-lo no painel.
do $$
declare invitation uuid;
begin
  insert into public.events(title,hosts,kind,slug,starts_at,venue,address,whatsapp,deadline,status,per_group,accepting)
  values('Ana Carolina · 15 anos','Ana Carolina','15 anos','ana-carolina',
    '2027-04-24 21:00:00-03','Av. de Santa Cruz, 5656','Bangu — Rio de Janeiro/RJ',
    '5521997697320','2027-04-24 21:00:00-03','draft',20,false)
  on conflict(slug) do nothing returning id into invitation;
  if invitation is not null then
    update public.invitation_models set visible=false where id=invitation;
  end if;
end $$;
