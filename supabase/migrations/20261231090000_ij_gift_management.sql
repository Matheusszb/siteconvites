-- Only the wedding registry. Existing gift IDs and reporting data stay in place.
alter table public.ij_gifts
  add column price integer check (price > 0),
  add column url text check (length(url) <= 2048 and url ~ '^https?://'),
  add column picture uuid,
  add column artwork text check (length(artwork) <= 350000),
  add column archived boolean not null default false,
  add constraint ij_gift_picture_pair check ((picture is null) = (artwork is null)),
  add constraint ij_archive_available check (not archived or state='disponível'),
  drop constraint ij_gifts_method_check,
  add constraint ij_gifts_method_check check (method in ('Pix','Mercado Livre','Outra loja'));

-- Reusing a removed title must not overwrite an earlier gift.
alter table public.ij_gifts drop constraint ij_gifts_title_key;
create unique index ij_active_gift_title on public.ij_gifts(lower(btrim(title))) where not archived;
update public.ij_gifts as gift set price=item.cents,url=item.link
from (values
  (1, 'Air Fryer Mondial 4L', 27102, 'https://www.mercadolivre.com.br/p/MLB22530387'),
  (2, 'Panela elétrica Mondial Fast Rice', 14261, 'https://www.mercadolivre.com.br/p/MLB15532115'),
  (3, 'Cafeteira Mondial Dolce Arome', 15076, 'https://www.mercadolivre.com.br/p/MLB23161830'),
  (4, 'Pipoqueira elétrica Mondial Popflix', 14161, 'https://www.mercadolivre.com.br/p/MLB13471360'),
  (5, 'Sanduicheira Britânia Crome Inox', 11050, 'https://www.mercadolivre.com.br/p/MLB25875982'),
  (6, 'Micro-ondas Midea 20L', 44900, 'https://www.mercadolivre.com.br/p/MLB53769483'),
  (7, 'Forno elétrico Mondial 52L', 54990, 'https://www.mercadolivre.com.br/p/MLB58331028'),
  (14, 'Cooktop Itatiaia 4 bocas', 29000, 'https://www.mercadolivre.com.br/p/MLB11998125'),
  (15, 'Exaustor Suggar Slim 60cm', 41900, 'https://www.mercadolivre.com.br/p/MLB45157621'),
  (16, 'Lava-louças Midea 8 serviços', 179900, 'https://www.mercadolivre.com.br/p/MLB57719746'),
  (17, 'Aspirador de pó WAP High Speed Max', 13900, 'https://www.mercadolivre.com.br/p/MLB37698352'),
  (23, 'Smart TV Samsung 50 polegadas Crystal UHD 4K U8100F', 279900, 'https://www.mercadolivre.com.br/p/MLB48957025'),
  (8, 'Jogo de panelas Tramontina – 5 peças', 23380, 'https://www.mercadolivre.com.br/p/MLB33321507'),
  (9, 'Frigideira antiaderente Tramontina 24cm', 5999, 'https://www.mercadolivre.com.br/p/MLB27835377'),
  (10, 'Conjunto de pratos Biona – 12 peças', 20795, 'https://www.mercadolivre.com.br/p/MLB41966490'),
  (11, 'Conjunto de talheres Tramontina – 24 peças', 6629, 'https://www.mercadolivre.com.br/p/MLB34638727'),
  (12, 'Conjunto de taças Nadir – 6 peças', 11840, 'https://www.mercadolivre.com.br/p/MLB21994825'),
  (13, 'Jogo de copos Nadir Oca 300ml – 12 peças', 5414, 'https://www.mercadolivre.com.br/p/MLB26217894'),
  (18, 'Jogo de cama de casal Santista – 4 peças', 24990, 'https://produto.mercadolivre.com.br/MLB-1097852608-jogo-de-cama-lencol-casal-4-pecas-santista-100-algodo-_JM'),
  (19, 'Conjunto de toalhas Karsten – 5 peças', 19706, 'https://www.mercadolivre.com.br/p/MLB45635848'),
  (20, 'Cobre-leito Altenburg – 3 peças', 24919, 'https://www.mercadolivre.com.br/kit-colcha-cobre-leito-dupla-face-3-pcs-casal-altenburg/up/MLBU5716245230'),
  (21, 'Edredom de casal Altenburg Dupla Face', 19957, 'https://www.mercadolivre.com.br/p/MLB45964596'),
  (22, 'Cobertor Jolitex Kyor Plus', 21590, 'https://www.mercadolivre.com.br/p/MLB38615904')
) as item(id,title,cents,link)
where gift.id=item.id and gift.title=item.title;

create table public.ij_registry (
  id integer primary key check(id=1),
  pix_url text check (length(pix_url)<=2048 and pix_url like 'https://%'),
  gift_order integer[] not null default '{}'
);
alter table public.ij_registry enable row level security;
revoke all on table public.ij_registry from anon,authenticated,public;
grant select,update on table public.ij_registry to service_role;
insert into public.ij_registry(id,gift_order)
values (1,array[1,2,3,4,5,6,7,14,15,16,17,23,8,9,10,11,12,13,18,19,20,21,22]);
