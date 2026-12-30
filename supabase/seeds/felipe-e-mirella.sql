-- Se desejar, informe o WhatsApp com 55 + DDD.
-- Usa as tabelas, funções e políticas de supabase/migrations.
do $$
declare
  ano integer := 2027;
  contato text := null;
  inicio timestamptz;
  convite uuid;
begin
  inicio := make_timestamptz(ano,4,3,16,30,0,'America/Sao_Paulo');
  insert into public.events(title,hosts,kind,slug,starts_at,venue,address,whatsapp,deadline,status,per_group,accepting)
  values('Felipe & Mirella','Felipe & Mirella','Casamento','felipe-e-mirella',
    inicio,'Garden Fest Arujá','Estrada Esméria Maria Rodrigues, 1000, Parque Rodrigo Barreto, Arujá – SP, CEP 07417-185, Brasil.',
    contato,inicio,'draft',20,false)
  on conflict(slug) do nothing returning id into convite;
  if convite is not null then
    update public.invitation_models set visible=false where id=convite;
  end if;
end $$;
