// Dados e recursos deste convite. Campos vazios não aparecem na página.
export const event = {
  slug: "aniversariomoises",
  name: "Moisés Alves",
  age: 22,
  date: "2027-02-13",
  dateLabel: "13 de fevereiro de 2027",
  venue: "Associação – Bairro Penha",
  time: "19h", // Horário confirmado no painel. Aceita "19h" ou "19h30".
  deadline: "2027-01-12T09:09:00-03:00", // Valor cadastrado no painel; a página pública usa o banco.
  address: "",
  mapsUrl: "", // Link https:// do Google Maps; o endereço também pode gerar a rota.
  whatsapp: "5535998553654",
  music: "/convites/aniversariomoises/musica.mp3",
  groupLimit: 20,
};
export const media = (file: string) => `/convites/${event.slug}/${file}`;
export const art = (name: string) => media(name + ".webp");
