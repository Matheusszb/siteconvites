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
};
export const price = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
export const locationName = wedding.venue + ", " + wedding.address;
export const maps =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(locationName);
export const startsAt = wedding.year + "-" + date + "T" + time + ":00-03:00";
