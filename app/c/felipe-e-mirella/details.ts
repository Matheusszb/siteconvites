export const slug = "felipe-e-mirella";
export const folder = "/images/" + slug + "/";
const date = "04-03";
const time = "16:30";
export const wedding = {
  couple: "Felipe & Mirella",
  day: new Date("2000-" + date + "T12:00:00Z").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    timeZone: "America/Sao_Paulo",
  }),
  time: time.replace(":", "h"),
  year: 2027,
  quote: "Entre tantos caminhos, escolhemos caminhar juntos.",
  venue: "Garden Fest Arujá",
  address:
    "Estrada Esméria Maria Rodrigues, 1000, Parque Rodrigo Barreto, Arujá – SP, CEP 07417-185, Brasil.",
  music: "musica.mp3",
  venuePhoto: "local.webp",
  gifts: [
    ["Dois sacos de cimento 🤣", "Para fortalecer ainda mais nossa união.", 50],
    [
      "Fraldas das crianças",
      "Uma ajudinha para as pequenas despesas da família.",
      35,
    ],
    ["Lava e seca", "Para a patroa não encher o saco com roupa suja.", 150],
    ["Café dos casados", "Para manter a energia depois da festa.", 20],
    ["Dois controles remotos", "Para cada um assistir ao que quiser.", 40],
    ["Pizza da lua de mel", "Uma noite romântica com bastante queijo.", 60],
    [
      "Cota da lua de mel",
      "Ajude os noivos a descansar depois de tanta festa.",
      100,
    ],
    ["Brinde aos noivos", "Um brinde ao amor e à felicidade.", 45],
  ] as const,
};
const photos = [1, 2, 3, 4, 7, 6, 8, 9];
export const gifts = wedding.gifts.map(([name, description, value], i) => ({
  name,
  description,
  value,
  src: folder + "presentes/" + photos[i] + ".webp",
}));
export const price = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
export const locationName = wedding.venue + ", " + wedding.address;
export const maps =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(locationName);
export const startsAt = wedding.year + "-" + date + "T" + time + ":00-03:00";
