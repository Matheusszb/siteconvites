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
    [
      "Dois sacos de cimento 🤣",
      "Para fortalecer ainda mais nossa união.",
      50,
      "1",
    ],
    [
      "Fraldas das crianças",
      "Uma ajudinha para as pequenas despesas da família.",
      35,
      "2",
    ],
    [
      "Lava e seca",
      "Para a patroa não encher o saco com roupa suja.",
      150,
      "3",
    ],
    ["Café dos casados", "Para manter a energia depois da festa.", 20, "4"],
    ["Dois controles remotos", "Para cada um assistir ao que quiser.", 40, "7"],
    [
      "Pizza da lua de mel",
      "Uma noite romântica com bastante queijo.",
      60,
      "6",
    ],
    [
      "Cota da lua de mel",
      "Ajude os noivos a descansar depois de tanta festa.",
      100,
      "8",
    ],
    ["Brinde aos noivos", "Um brinde ao amor e à felicidade.", 45, "9"],
    [
      "Kit paciência para os noivos",
      "Porque amar também é saber respirar fundo.",
      35,
      "paciencia",
    ],
    ["Vale DR sem discussão", "Para resolver tudo na paz e no amor.", 50, "dr"],
    [
      "Tampões de ouvido",
      "Para sobreviver ao ronco do parceiro.",
      25,
      "tampoes",
    ],
    ["GPS para o marido", "Para nunca esquecer o caminho de casa.", 45, "gps"],
    ["Controle da razão", "Porque a esposa sempre tem razão.", 40, "razao"],
    [
      "Primeiro boleto dos casados",
      "A realidade depois da lua de mel.",
      80,
      "boleto",
    ],
    ["Botijão de gás", "Para manter acesa a chama do amor.", 120, "gas"],
    [
      "Kit sobrevivência do marido",
      "Para os dias em que a esposa estiver brava.",
      55,
      "sobrevivencia",
    ],
    [
      "Curso de lavar louça",
      "Para ninguém fugir das responsabilidades.",
      60,
      "louca",
    ],
    [
      "Vale uma noite de sono",
      "Porque dormir bem virou artigo de luxo.",
      40,
      "sono",
    ],
    [
      "Sofá para o marido dormir",
      "Em caso de emergência matrimonial.",
      150,
      "sofa",
    ],
    [
      "Pote de sorvete com feijão",
      "Um clássico de toda família brasileira.",
      30,
      "feijao",
    ],
    [
      "Terapia de casal preventiva",
      "Melhor prevenir do que remediar!",
      100,
      "terapia",
    ],
    [
      "Kit churrasco dos casados",
      "Para garantir a felicidade do domingo.",
      90,
      "churrasco",
    ],
    ["Cofrinho dos boletos", "Até que as dívidas nos separem.", 50, "cofrinho"],
    [
      "Wi-Fi dos recém-casados",
      "Para manter a conexão do relacionamento.",
      75,
      "wifi",
    ],
    [
      "Vale silêncio de 24 horas",
      "Um presente que não tem preço... ou quase.",
      60,
      "silencio",
    ],
    [
      "Air fryer da felicidade",
      "Porque ninguém quer lavar panela.",
      130,
      "air-fryer",
    ],
    [
      "Estoque de miojo",
      "Para quando o dinheiro da lua de mel acabar.",
      35,
      "miojo",
    ],
    [
      "Seguro contra sogra",
      "Uma proteção extra para a vida a dois.",
      100,
      "seguro",
    ],
  ] as const,
};
export const gifts = wedding.gifts.map(([name, description, value, photo]) => ({
  name,
  description,
  value,
  src: folder + "presentes/" + photo + ".webp",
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
