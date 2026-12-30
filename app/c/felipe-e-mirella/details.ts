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
      "Patrocínio oficial da lua de mel",
      "Com direito a agradecimento no primeiro pôr do sol.",
      300,
      "8",
    ],
    [
      "Vale um mês sem boletos",
      "Trinta dias sem medo de abrir o correio.",
      350,
      "folga",
    ],
    [
      "Estoque de fraldas das crianças",
      "Para trocar as fraldas sem trocar o bom humor.",
      400,
      "2",
    ],
    [
      "Curso para o marido aprender a ouvir",
      "A prova final é repetir o que ela acabou de dizer.",
      320,
      "tampoes",
    ],
    [
      "Seguro contra visitas inesperadas da sogra",
      "Inclui cinco minutos para arrumar a sala.",
      450,
      "seguro",
    ],
    [
      "Sofá presidencial para o marido dormir",
      "Conforto de primeira classe em caso de DR.",
      500,
      "sofa",
    ],
    [
      "Cota para a lava e seca",
      "A roupa sai seca e a discussão nem começa.",
      600,
      "3",
    ],
    [
      "Terapia de casal vitalícia",
      "Para ter um juiz neutro até nas bodas de ouro.",
      750,
      "terapia",
    ],
    [
      "Kit sobrevivência do primeiro ano de casamento",
      "Chocolate, flores e um pedido de desculpas de reserva.",
      350,
      "sobrevivencia",
    ],
    [
      "Licença para o marido jogar videogame",
      "Só mais uma partida, ele promete.",
      300,
      "videogame",
    ],
    [
      "Estoque de cerveja do noivo",
      "Para brindar até quando o time perder.",
      400,
      "cerveja",
    ],
    [
      "Fundo emergencial para os desejos da esposa",
      "Para aquela comprinha que não pode esperar.",
      500,
      "bolsa",
    ],
    [
      "Robô aspirador para evitar DR",
      "Alguém nessa casa vai gostar de varrer.",
      650,
      "robo",
    ],
    [
      "Churrasqueira da paz matrimonial",
      "Toda discussão termina em pão de alho.",
      550,
      "churrasco",
    ],
    [
      "Cota para o financiamento da casa",
      "Um tijolinho a menos na conta dos noivos.",
      1000,
      "casa",
    ],
    [
      "Vale um ano de paciência",
      "São 365 dias contando até dez.",
      350,
      "paciencia",
    ],
    [
      "Jantar romântico sem lavar a louça",
      "À luz de velas e bem longe da pia.",
      300,
      "jantar",
    ],
    [
      "Ar-condicionado para esfriar as discussões",
      "Basta apertar um botão quando o clima esquentar.",
      800,
      "ar-condicionado",
    ],
    [
      "Televisão exclusiva para o marido",
      "O controle remoto vem com posse definitiva.",
      700,
      "tv",
    ],
    [
      "Ajuda para o cartão de crédito da noiva",
      "Para a fatura caber em uma só página.",
      500,
      "cartao",
    ],
    ["Férias da sogra", "Com carinho, passagem de ida e volta.", 600, "ferias"],
    [
      "Estoque de comida para os recém-casados",
      "Para o amor durar mais que a última compra do mês.",
      450,
      "compras",
    ],
    [
      "Cota para o próximo herdeiro",
      "O fundo dos futuros pezinhos da família.",
      550,
      "herdeiro",
    ],
    [
      "Previdência privada da paciência",
      "Para render bons suspiros até a aposentadoria.",
      900,
      "previdencia",
    ],
    [
      "Manual de instruções da esposa",
      "Edição atualizada toda vez que ele acha que entendeu.",
      350,
      "manual",
    ],
    [
      "Vale um final de semana sem crianças",
      "Dois dias sem ouvir “já chegamos?”.",
      600,
      "descanso",
    ],
    [
      "Patrocínio para os próximos boletos",
      "Para dizer sim até à conta de luz.",
      800,
      "boleto",
    ],
    [
      "Presente de quem ama muito os noivos",
      "Um abraço apertado em forma de presente.",
      1500,
      "amor",
    ],
    [
      "Presente do convidado milionário",
      "A gente sempre soube que tinha um milionário na lista.",
      2000,
      "milionario",
    ],
    [
      "Pix de quem quer ser o padrinho favorito",
      "A disputa pelo troféu de favorito está aberta!",
      3000,
      "padrinho",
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
