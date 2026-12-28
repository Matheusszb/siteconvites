-- Only the registry of this wedding. Keep the original IDs, guest names and status.
alter table public.ij_gifts add column if not exists method text
  check (method in ('Pix', 'Mercado Livre'));

update public.ij_gifts as gift
set title = catalog.title, category = catalog.category
from (values
  ('Air fryer', 'Air Fryer Mondial 4L', 0),
  ('Panela elétrica', 'Panela elétrica Mondial Fast Rice', 0),
  ('Cafeteira elétrica', 'Cafeteira Mondial Dolce Arome', 0),
  ('Pipoqueira elétrica', 'Pipoqueira elétrica Mondial Popflix', 0),
  ('Sanduicheira', 'Sanduicheira Britânia Crome Inox', 0),
  ('Micro-ondas', 'Micro-ondas Midea 20L', 0),
  ('Forno', 'Forno elétrico Mondial 52L', 0),
  ('Fogão cooktop', 'Cooktop Itatiaia 4 bocas', 0),
  ('Exaustor', 'Exaustor Suggar Slim 60cm', 0),
  ('Lava-louças', 'Lava-louças Midea 8 serviços', 0),
  ('Aspirador de pó', 'Aspirador de pó WAP High Speed Max', 0),
  ('Conjunto de panelas', 'Jogo de panelas Tramontina – 5 peças', 1),
  ('Frigideira antiaderente', 'Frigideira antiaderente Tramontina 24cm', 1),
  ('Conjunto de pratos', 'Conjunto de pratos Biona – 12 peças', 1),
  ('Conjunto de talheres', 'Conjunto de talheres Tramontina – 24 peças', 1),
  ('Conjunto de taças', 'Conjunto de taças Nadir – 6 peças', 1),
  ('Conjunto de copos', 'Jogo de copos Nadir Oca 300ml – 12 peças', 1),
  ('Enxoval de cama de casal', 'Jogo de cama de casal Santista – 4 peças', 2),
  ('Conjunto de toalhas', 'Conjunto de toalhas Karsten – 5 peças', 2),
  ('Cobre-leito', 'Cobre-leito Altenburg – 3 peças', 2),
  ('Edredom', 'Edredom de casal Altenburg Dupla Face', 2),
  ('Cobertor', 'Cobertor Jolitex Kyor Plus', 2)
) as catalog(previous, title, category)
where gift.title = catalog.previous;

insert into public.ij_gifts (title,category)
values ('Smart TV Samsung 50 polegadas Crystal UHD 4K U8100F',0)
on conflict (title) do nothing;
