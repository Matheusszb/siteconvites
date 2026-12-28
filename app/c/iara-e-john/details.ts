export const slug = "iara-e-john";
export const path = "/c/" + slug;
export const media = "/convites/" + slug + "/";
export const date = "2027-05-01T20:30:00-03:00";
export const categories = [
  "Eletrodomésticos e eletrônicos",
  "Utensílios de cozinha",
  "Cama e banho",
];
export const methods = ["Pix", "Mercado Livre", "Outra loja"] as const;
export type Method = (typeof methods)[number];

export type Gift = {
  id: number;
  title: string;
  category: number;
  state: "disponível" | "reservado" | "presenteado";
  guest?: string;
  method?: Method | null;
  price?: number;
  url?: string;
  picture?: string | null;
};
// Os IDs acompanham o cadastro original, inclusive nas reservas antigas.
// Valores em centavos, na ordem do catálogo dos noivos.
export const gifts: Gift[] = [
  {
    id: 1,
    title: "Air Fryer Mondial 4L",
    price: 27102,
    url: "https://www.mercadolivre.com.br/p/MLB22530387",
    category: 0,
  },
  {
    id: 2,
    title: "Panela elétrica Mondial Fast Rice",
    price: 14261,
    url: "https://www.mercadolivre.com.br/p/MLB15532115",
    category: 0,
  },
  {
    id: 3,
    title: "Cafeteira Mondial Dolce Arome",
    price: 15076,
    url: "https://www.mercadolivre.com.br/p/MLB23161830",
    category: 0,
  },
  {
    id: 4,
    title: "Pipoqueira elétrica Mondial Popflix",
    price: 14161,
    url: "https://www.mercadolivre.com.br/p/MLB13471360",
    category: 0,
  },
  {
    id: 5,
    title: "Sanduicheira Britânia Crome Inox",
    price: 11050,
    url: "https://www.mercadolivre.com.br/p/MLB25875982",
    category: 0,
  },
  {
    id: 6,
    title: "Micro-ondas Midea 20L",
    price: 44900,
    url: "https://www.mercadolivre.com.br/p/MLB53769483",
    category: 0,
  },
  {
    id: 7,
    title: "Forno elétrico Mondial 52L",
    price: 54990,
    url: "https://www.mercadolivre.com.br/p/MLB58331028",
    category: 0,
  },
  {
    id: 14,
    title: "Cooktop Itatiaia 4 bocas",
    price: 29000,
    url: "https://www.mercadolivre.com.br/p/MLB11998125",
    category: 0,
  },
  {
    id: 15,
    title: "Exaustor Suggar Slim 60cm",
    price: 41900,
    url: "https://www.mercadolivre.com.br/p/MLB45157621",
    category: 0,
  },
  {
    id: 16,
    title: "Lava-louças Midea 8 serviços",
    price: 179900,
    url: "https://www.mercadolivre.com.br/p/MLB57719746",
    category: 0,
  },
  {
    id: 17,
    title: "Aspirador de pó WAP High Speed Max",
    price: 13900,
    url: "https://www.mercadolivre.com.br/p/MLB37698352",
    category: 0,
  },
  {
    id: 23,
    title: "Smart TV Samsung 50 polegadas Crystal UHD 4K U8100F",
    price: 279900,
    url: "https://www.mercadolivre.com.br/p/MLB48957025",
    category: 0,
  },
  {
    id: 8,
    title: "Jogo de panelas Tramontina – 5 peças",
    price: 23380,
    url: "https://www.mercadolivre.com.br/p/MLB33321507",
    category: 1,
  },
  {
    id: 9,
    title: "Frigideira antiaderente Tramontina 24cm",
    price: 5999,
    url: "https://www.mercadolivre.com.br/p/MLB27835377",
    category: 1,
  },
  {
    id: 10,
    title: "Conjunto de pratos Biona – 12 peças",
    price: 20795,
    url: "https://www.mercadolivre.com.br/p/MLB41966490",
    category: 1,
  },
  {
    id: 11,
    title: "Conjunto de talheres Tramontina – 24 peças",
    price: 6629,
    url: "https://www.mercadolivre.com.br/p/MLB34638727",
    category: 1,
  },
  {
    id: 12,
    title: "Conjunto de taças Nadir – 6 peças",
    price: 11840,
    url: "https://www.mercadolivre.com.br/p/MLB21994825",
    category: 1,
  },
  {
    id: 13,
    title: "Jogo de copos Nadir Oca 300ml – 12 peças",
    price: 5414,
    url: "https://www.mercadolivre.com.br/p/MLB26217894",
    category: 1,
  },
  {
    id: 18,
    title: "Jogo de cama de casal Santista – 4 peças",
    price: 24990,
    url: "https://produto.mercadolivre.com.br/MLB-1097852608-jogo-de-cama-lencol-casal-4-pecas-santista-100-algodo-_JM",
    category: 2,
  },
  {
    id: 19,
    title: "Conjunto de toalhas Karsten – 5 peças",
    price: 19706,
    url: "https://www.mercadolivre.com.br/p/MLB45635848",
    category: 2,
  },
  {
    id: 20,
    title: "Cobre-leito Altenburg – 3 peças",
    price: 24919,
    url: "https://www.mercadolivre.com.br/kit-colcha-cobre-leito-dupla-face-3-pcs-casal-altenburg/up/MLBU5716245230",
    category: 2,
  },
  {
    id: 21,
    title: "Edredom de casal Altenburg Dupla Face",
    price: 19957,
    url: "https://www.mercadolivre.com.br/p/MLB45964596",
    category: 2,
  },
  {
    id: 22,
    title: "Cobertor Jolitex Kyor Plus",
    price: 21590,
    url: "https://www.mercadolivre.com.br/p/MLB38615904",
    category: 2,
  },
].map((item) => ({ ...item, state: "disponível" as const }));
export const formatPrice = (price: number) =>
  (price / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export type Photo = { id: string; guest: string };
export type Answer = {
  id: string;
  names: string[];
  phone: string;
  attendance: boolean;
};
export type Settings = {
  id: string;
  limit: number;
  open: boolean;
  preview?: boolean;
};
export const whatsapp = "5537998021250";
export const pix = "11183757697";
export const payment =
  "https://nubank.com.br/cobrar/cffvq/6b2d8ed4-739f-4415-b877-593286a7b159";

export const storeMethod = (url?: string): Method => {
  const host = url && new URL(url).hostname;
  return host && /(^|\.)mercadolivre\.com(\.br)?$|(^|\.)meli\.la$/i.test(host)
    ? "Mercado Livre"
    : "Outra loja";
};
export function giftImage(g: Gift) {
  if (g.picture) return path + "/api?giftImage=" + g.id + "&v=" + g.picture;
  if (gifts.some((item) => item.id === g.id))
    return media + "presentes/" + g.id + ".webp";
}
