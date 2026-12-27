import allPhotos from "./photos.json";
import opening from "./opening.json";
import share from "./share.json";

export type Place = {
  name: string;
  address: string;
  district: string;
  city: string;
  state: string;
  coordinates: { lat: number; lng: number } | null;
};

// Informações pendentes permanecem vazias. Não usar a chave Pix como WhatsApp.
export const wedding = {
  slug: "lucilia-e-pedro-henrique",
  couple: "Lucília & Pedro Henrique",
  share,
  startsAt: "2027-04-17T18:30:00-03:00",
  timezone: "America/Sao_Paulo",
  dateLabel: "17 de abril de 2027",
  shortDate: "17.04.2027",
  time: "18h30",
  pix: "64999954519",
  pixQrImage: "",
  whatsapp: "",
  music:
    "/convites/lucilia-e-pedro-henrique/musica-ana-laura-e-joao-victor.mp3",
  opening: {
    ...opening,
    video: `/convites/lucilia-e-pedro-henrique/${opening.video}`,
    poster: `/convites/lucilia-e-pedro-henrique/${opening.poster}`,
    lastFrame: `/convites/lucilia-e-pedro-henrique/${opening.lastFrame}`,
  },
  giftList: "",
  rsvpDeadline: "",
  groupLimit: 20,
  ceremony: {
    name: "Matriz Mãe de Deus",
    address: "Avenida João XXIII, nº 351",
    district: "Mãe de Deus",
    city: "Catalão",
    state: "GO",
    coordinates: null,
  } as Place,
  reception: {
    name: "Casarão Eventos",
    address: "Rua 03, nº 11",
    district: "Jardim Laranjeiras",
    city: "Catalão",
    state: "GO",
    coordinates: null,
  } as Place,
  story: [
    'Nossa história foi escrita com amor, cumplicidade e muitos momentos inesquecíveis. Agora, chegou o dia de dar o passo mais importante das nossas vidas e dizer "sim" para uma caminhada eterna juntos.',
    "Será uma alegria imensa ter você ao nosso lado para celebrar esse momento tão especial e compartilhar conosco o início de um novo capítulo da nossa história.",
  ],
};
export const asset = (file: string) => `/convites/${wedding.slug}/${file}`;
// As outras quatro imagens da pasta são referências dos locais e textos.
export const photos = allPhotos;
export const mapPoint = (p: Place) =>
  p.coordinates
    ? `${p.coordinates.lat},${p.coordinates.lng}`
    : p.city && p.state
      ? `${p.name}, ${p.city} ${p.state}`
      : null;
export function directions(place: Place) {
  const query = mapPoint(place);
  if (!query) return null;
  const params = new URLSearchParams({ api: "1", query });
  return `https://www.google.com/maps/search/?${params}`;
}
export const routeBetween = (from: Place, to: Place) =>
  mapPoint(from) && mapPoint(to)
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(mapPoint(from)!)}&destination=${encodeURIComponent(mapPoint(to)!)}`
    : null;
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
  deadline: wedding.rsvpDeadline || wedding.startsAt,
  per_group: wedding.groupLimit,
  accepting: true,
};
