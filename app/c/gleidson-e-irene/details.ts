import codes from "./pix.json";
import music from "./music.json";
const names = ["Gleidson", "Irene"] as const;

export const wedding = {
  slug: "gleidson-e-irene",
  names,
  couple: names.join(" & "),
  startsAt: "2026-12-29T16:00:00-03:00",
  timezone: "America/Fortaleza",
  dateLabel: "29 de dezembro de 2026",
  shortDate: "29 · 12 · 2026",
  whatsapp: "5586995678819",
  groupLimit: 20,
  invitation:
    "Com a bênção de Deus e o carinho de nossas famílias, convidamos você para celebrar nosso casamento.",
  ceremony: {
    title: "Cerimônia Civil",
    time: "16h",
    venue: "6º Ofício de Registro Civil",
    address:
      "Av. 19 de Outubro, Quadra 38, Casa 01 — Parque Piauí, Teresina–PI",
  },
  dinner: {
    title: "Vamos celebrar juntos!",
    time: "19h30",
    venue: "A Dega do Boi Churrascaria",
    address: "Av. Jockey Clube, 2042 — Teresina–PI",
    price: "R$ 39,90",
    description:
      "Após a cerimônia, teremos um momento especial de confraternização com um delicioso rodízio de carnes e massas, acompanhado de música ambiente ao piano.",
    note: "Teremos um espaço reservado para compartilhar esse momento de alegria com vocês.",
  },
  music: `/convites/gleidson-e-irene/${music.file}`,
  opening: {
    video: "/convites/gleidson-e-irene/abertura-envelope.mp4",
    lastFrame: "/convites/gleidson-e-irene/envelope-ultimo-quadro.webp",
    width: 1080,
    height: 1916,
  },
  recipient: "GLEIDSON RIBEIRO LOPES",
} as const;

export const asset = (name: string) => `/convites/${wedding.slug}/${name}`;
export const maps = (venue: string, address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue}, ${address}`)}`;

export const gifts = [
  { id: "bronze", title: "Bronze", amount: "R$ 75,00", code: codes.bronze },
  { id: "prata", title: "Prata", amount: "R$ 100,00", code: codes.prata },
  { id: "ouro", title: "Ouro", amount: "R$ 125,00", code: codes.ouro },
] as const;
export type Gift = (typeof gifts)[number];

export type InvitationData = {
  id: string;
  starts_at: string;
  deadline: string;
  per_group: number;
  accepting: boolean;
  expires_at?: string | null;
};
export const previewData: InvitationData = {
  id: "",
  starts_at: wedding.startsAt,
  deadline: wedding.startsAt,
  per_group: wedding.groupLimit,
  accepting: true,
};
