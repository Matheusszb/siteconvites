export const slug = "iara-e-john";
export const path = "/c/" + slug;
export const media = "/convites/" + slug + "/";
export const date = "2027-05-01T20:30:00-03:00";
export const categories = [
  "Eletrodomésticos",
  "Utensílios domésticos",
  "Enxoval",
];
export const products = [
  "Air fryer",
  "Panela elétrica",
  "Cafeteira elétrica",
  "Pipoqueira elétrica",
  "Sanduicheira",
  "Micro-ondas",
  "Forno",
  "Conjunto de panelas",
  "Frigideira antiaderente",
  "Conjunto de pratos",
  "Conjunto de talheres",
  "Conjunto de taças",
  "Conjunto de copos",
  "Fogão cooktop",
  "Exaustor",
  "Lava-louças",
  "Aspirador de pó",
  "Enxoval de cama de casal",
  "Conjunto de toalhas",
  "Cobre-leito",
  "Edredom",
  "Cobertor",
];
export type Gift = {
  id: number;
  title: string;
  category: number;
  state: "disponível" | "reservado" | "presenteado";
  guest?: string;
};
export const gifts: Gift[] = products.map((title, i) => ({
  id: i + 1,
  title,
  category: i < 7 ? 0 : i < 13 ? 1 : i < 17 ? 0 : 2,
  state: "disponível",
}));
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
