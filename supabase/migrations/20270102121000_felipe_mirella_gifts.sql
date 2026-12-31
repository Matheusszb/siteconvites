begin;
-- One ordered catalog for this invitation. A single update publishes all positions atomically.
create table public.fm_gift_lists (
  event_id uuid primary key references public.events(id) on delete cascade,
  revision uuid not null default gen_random_uuid(),
  items jsonb not null check (jsonb_typeof(items)='array' and jsonb_array_length(items) <= 200)
);
alter table public.fm_gift_lists enable row level security;
revoke all on public.fm_gift_lists from public, anon, authenticated, service_role;
grant select on public.fm_gift_lists to service_role, authenticated;
grant update (items) on public.fm_gift_lists to authenticated;

create function private.fm_catalog_check() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare item jsonb;
begin
  if not exists(select 1 from public.events where id=new.event_id and slug='felipe-e-mirella')
      or jsonb_array_length(new.items) > 200 then
    raise exception 'Lista inválida';
  end if;
  for item in select value from jsonb_array_elements(new.items) loop
    if (jsonb_typeof(item) = 'object'
      and jsonb_typeof(item->'name')='string' and length(btrim(item->>'name')) between 1 and 100
      and jsonb_typeof(item->'description')='string' and length(btrim(item->>'description')) between 1 and 240
      and jsonb_typeof(item->'value')='number' and (item->>'value')::numeric between 0.01 and 999999.99
      and (item->>'value')::numeric=round((item->>'value')::numeric,2)
      and jsonb_typeof(item->'visible')='boolean'
      and jsonb_typeof(item->'id')='string' and (item->>'id') ~ '^[a-z0-9-]{1,80}$'
      and (item->'icon'='null'::jsonb or item->>'icon' in ('sofa','boleto','piscina','churrasqueira'))
      and (item->'photo'='null'::jsonb or item->>'photo' ~ '^(originais/[a-z0-9-]{1,64}|[a-f0-9-]{36}/[a-f0-9-]{36})[.]webp$')
      and (item - array['id','name','description','value','visible','icon','photo'])='{}'::jsonb
    ) is not true then raise exception 'Presente inválido'; end if;
  end loop;
  if (select count(distinct v->>'id') from jsonb_array_elements(new.items) v) <> jsonb_array_length(new.items) then
    raise exception 'Presente duplicado';
  end if;
  new.revision := gen_random_uuid();
  return new;
end $$;
revoke all on function private.fm_catalog_check() from public, anon, authenticated;
create trigger fm_catalog_check before insert or update on public.fm_gift_lists
  for each row execute function private.fm_catalog_check();

-- Membership, platform role and active profile are checked by the existing private.allowed().
create function private.fm_manager() returns boolean
language sql stable security invoker set search_path='' as $$
  select exists(select 1 from public.events e where e.slug='felipe-e-mirella' and private.allowed(e.id))
$$;
revoke all on function private.fm_manager() from public,anon;
grant execute on function private.fm_manager() to authenticated;
create policy fm_manager_read on public.fm_gift_lists for select to authenticated
 using (event_id=(select id from public.events where slug='felipe-e-mirella') and private.allowed(event_id));
create policy fm_manager_write on public.fm_gift_lists for update to authenticated
 using (event_id=(select id from public.events where slug='felipe-e-mirella') and private.allowed(event_id))
 with check (event_id=(select id from public.events where slug='felipe-e-mirella') and private.allowed(event_id));

insert into storage.buckets (id,name,public,allowed_mime_types,file_size_limit)
values ('felipe-e-mirella-presentes','felipe-e-mirella-presentes',true,array['image/webp'],1048576);

-- The public bucket only serves known image URLs. No browser may list, replace or erase originals.
create policy fm_photo_insert on storage.objects for insert to authenticated
with check (
  bucket_id='felipe-e-mirella-presentes' and (select private.fm_manager())
  and split_part(name,'/',1)=(select auth.uid())::text
  and name ~ '^[a-f0-9-]{36}/[a-f0-9-]{36}[.]webp$'
);

-- Initial catalog for the existing couple, without touching other event data.
insert into public.fm_gift_lists(event_id,items)
select e.id, $presentes$[
{"id":"sofa","name":"Cota do Sofá (Teste de Pulo)","description":"Três crianças, seis pezinhos e uma missão: descobrir quantos pulos o sofá aguenta.","value":1500,"photo":null,"icon":"sofa","visible":true},
{"id":"boleto","name":"Cota do Boleto da Mansão","description":"A casa é dos sonhos. O boleto faz questão de nos acordar todo mês.","value":700,"photo":null,"icon":"boleto","visible":true},
{"id":"piscina","name":"Cota da Piscina","description":"Para os três virarem peixinhos e a gente virar salva-vidas de plantão.","value":1200,"photo":null,"icon":"piscina","visible":true},
{"id":"churrasqueira","name":"Cota da Churrasqueira","description":"Dois assam a carne, cinco opinam sobre o ponto e todo mundo sai de barriga cheia.","value":1000,"photo":null,"icon":"churrasqueira","visible":true},
{"id":"original-8","name":"Patrocínio oficial da lua de mel","description":"Com direito a agradecimento no primeiro pôr do sol.","value":300,"photo":"originais/8.webp","icon":null,"visible":true},
{"id":"original-folga","name":"Vale um mês sem boletos","description":"Trinta dias sem medo de abrir o correio.","value":350,"photo":"originais/folga.webp","icon":null,"visible":true},
{"id":"original-2","name":"Estoque de fraldas das crianças","description":"Para trocar as fraldas sem trocar o bom humor.","value":400,"photo":"originais/2.webp","icon":null,"visible":true},
{"id":"original-tampoes","name":"Curso para o marido aprender a ouvir","description":"A prova final é repetir o que ela acabou de dizer.","value":320,"photo":"originais/tampoes.webp","icon":null,"visible":true},
{"id":"original-seguro","name":"Seguro contra visitas inesperadas da sogra","description":"Inclui cinco minutos para arrumar a sala.","value":450,"photo":"originais/seguro.webp","icon":null,"visible":true},
{"id":"original-sofa","name":"Sofá presidencial para o marido dormir","description":"Conforto de primeira classe em caso de DR.","value":500,"photo":"originais/sofa.webp","icon":null,"visible":true},
{"id":"original-3","name":"Cota para a lava e seca","description":"A roupa sai seca e a discussão nem começa.","value":600,"photo":"originais/3.webp","icon":null,"visible":true},
{"id":"original-terapia","name":"Terapia de casal vitalícia","description":"Para ter um juiz neutro até nas bodas de ouro.","value":750,"photo":"originais/terapia.webp","icon":null,"visible":true},
{"id":"original-sobrevivencia","name":"Kit sobrevivência do primeiro ano de casamento","description":"Chocolate, flores e um pedido de desculpas de reserva.","value":350,"photo":"originais/sobrevivencia.webp","icon":null,"visible":true},
{"id":"original-videogame","name":"Licença para o marido jogar videogame","description":"Só mais uma partida, ele promete.","value":300,"photo":"originais/videogame.webp","icon":null,"visible":true},
{"id":"original-cerveja","name":"Estoque de cerveja do noivo","description":"Para brindar até quando o time perder.","value":400,"photo":"originais/cerveja.webp","icon":null,"visible":true},
{"id":"original-bolsa","name":"Fundo emergencial para os desejos da esposa","description":"Para aquela comprinha que não pode esperar.","value":500,"photo":"originais/bolsa.webp","icon":null,"visible":true},
{"id":"original-robo","name":"Robô aspirador para evitar DR","description":"Alguém nessa casa vai gostar de varrer.","value":650,"photo":"originais/robo.webp","icon":null,"visible":true},
{"id":"original-churrasco","name":"Churrasqueira da paz matrimonial","description":"Toda discussão termina em pão de alho.","value":550,"photo":"originais/churrasco.webp","icon":null,"visible":true},
{"id":"original-casa","name":"Cota para o financiamento da casa","description":"Um tijolinho a menos na conta dos noivos.","value":1000,"photo":"originais/casa.webp","icon":null,"visible":true},
{"id":"original-paciencia","name":"Vale um ano de paciência","description":"São 365 dias contando até dez.","value":350,"photo":"originais/paciencia.webp","icon":null,"visible":true},
{"id":"original-jantar","name":"Jantar romântico sem lavar a louça","description":"À luz de velas e bem longe da pia.","value":300,"photo":"originais/jantar.webp","icon":null,"visible":true},
{"id":"original-ar-condicionado","name":"Ar-condicionado para esfriar as discussões","description":"Basta apertar um botão quando o clima esquentar.","value":800,"photo":"originais/ar-condicionado.webp","icon":null,"visible":true},
{"id":"original-tv","name":"Televisão exclusiva para o marido","description":"O controle remoto vem com posse definitiva.","value":700,"photo":"originais/tv.webp","icon":null,"visible":true},
{"id":"original-cartao","name":"Ajuda para o cartão de crédito da noiva","description":"Para a fatura caber em uma só página.","value":500,"photo":"originais/cartao.webp","icon":null,"visible":true},
{"id":"original-ferias","name":"Férias da sogra","description":"Com carinho, passagem de ida e volta.","value":600,"photo":"originais/ferias.webp","icon":null,"visible":true},
{"id":"original-compras","name":"Estoque de comida para os recém-casados","description":"Para o amor durar mais que a última compra do mês.","value":450,"photo":"originais/compras.webp","icon":null,"visible":true},
{"id":"original-herdeiro","name":"Cota para o próximo herdeiro","description":"O fundo dos futuros pezinhos da família.","value":550,"photo":"originais/herdeiro.webp","icon":null,"visible":true},
{"id":"original-previdencia","name":"Previdência privada da paciência","description":"Para render bons suspiros até a aposentadoria.","value":900,"photo":"originais/previdencia.webp","icon":null,"visible":true},
{"id":"original-manual","name":"Manual de instruções da esposa","description":"Edição atualizada toda vez que ele acha que entendeu.","value":350,"photo":"originais/manual.webp","icon":null,"visible":true},
{"id":"original-descanso","name":"Vale um final de semana sem crianças","description":"Dois dias sem ouvir “já chegamos?”.","value":600,"photo":"originais/descanso.webp","icon":null,"visible":true},
{"id":"original-boleto","name":"Patrocínio para os próximos boletos","description":"Para dizer sim até à conta de luz.","value":800,"photo":"originais/boleto.webp","icon":null,"visible":true},
{"id":"original-amor","name":"Presente de quem ama muito os noivos","description":"Um abraço apertado em forma de presente.","value":1500,"photo":"originais/amor.webp","icon":null,"visible":true},
{"id":"original-milionario","name":"Presente do convidado milionário","description":"A gente sempre soube que tinha um milionário na lista.","value":2000,"photo":"originais/milionario.webp","icon":null,"visible":true},
{"id":"original-padrinho","name":"Pix de quem quer ser o padrinho favorito","description":"A disputa pelo troféu de favorito está aberta!","value":3000,"photo":"originais/padrinho.webp","icon":null,"visible":true}
]$presentes$::jsonb from public.events e where e.slug='felipe-e-mirella'
on conflict(event_id) do nothing;
commit;
