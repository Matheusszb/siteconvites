export const giftGroups = [
  {
    name: "Cozinha",
    items: [
      ["Jogo de panelas", 350],
      ["Air fryer", 400],
      ["Liquidificador", 180],
      ["Cafeteira elétrica", 170],
      ["Sanduicheira", 100],
      ["Jogo de pratos", 220],
      ["Jogo de talheres", 150],
      ["Jogo de copos", 80],
      ["Jogo de xícaras", 90],
      ["Panela de pressão", 160],
      ["Escorredor de louças", 90],
      ["Kit de utensílios de cozinha", 100],
      ["Fogão", 1680],
    ],
  },
  {
    name: "Quarto e banheiro",
    items: [
      ["Jogo de cama casal", 180],
      ["Edredom casal", 200],
      ["Kit de travesseiros", 120],
      ["Manta para cama", 100],
      ["Colcha de casal", 170],
      ["Kit de cobertores", 250],
      ["Kit de tapetes para banheiro", 70],
      ["Kit de acessórios para banheiro", 90],
      ["Roupões de casal", 220],
      ["Cesto de roupa", 90],
      ["Jogo de toalhas", 150],
    ],
  },
  {
    name: "Decoração e casa",
    items: [
      ["Jogo de vasos decorativos", 110],
      ["Kit de almofadas", 120],
      ["Abajur", 100],
      ["Relógio de parede", 80],
      ["Tapete para sala", 280],
      ["Luminária decorativa", 130],
      ["Ferro de passar", 130],
      ["Tábua de passar", 120],
      ["Varal de chão", 100],
      ["Aspirador de pó", 300],
      ["Kit de organização", 90],
      ["Cesto organizador", 60],
      ["Máquina de lavar roupa", 1850],
    ],
  },
  {
    name: "Experiências do casal",
    items: [
      ["Jantar romântico dos noivos", 250],
      ["Noite especial de lua de mel", 400],
      ["Café da manhã dos recém-casados", 100],
      ["Passeio romântico", 200],
      ["Ajuda para a viagem de lua de mel", 500],
      ["Experiência especial do casal", 300],
    ],
  },
  {
    name: "Cotas divertidas",
    items: [
      ["Vaquinha para o primeiro boleto de casados", 150],
      ["Pizza para quando ninguém quiser cozinhar", 80],
      ["Cota para manter a geladeira abastecida", 200],
      ["Estoque de chocolate para evitar discussões", 50],
      ["Panela para o Pedro mostrar seus talentos culinários", 130],
      ["Jogo de lençóis para a noiva roubar o cobertor", 140],
      ["Patrocínio oficial do nosso cantinho", 300],
    ],
  },
] as const;

export const gifts = giftGroups.flatMap((group, groupIndex) =>
  group.items.map(([name, value], index) => ({
    id: `presente-${groupIndex + 1}-${index + 1}`,
    name,
    value,
    category: group.name,
  })),
);
export const giftChoices = {
  later: "Vou escolher depois",
  none: "Não vou presentear",
  planned: "Vou presentear",
  given: "Já presenteei",
} as const;
export type GiftChoice = keyof typeof giftChoices;
export const giftMoney = (value: number) =>
  `R$ ${value.toLocaleString("pt-BR")}`;
export function giftDescription(choice: GiftChoice | "", id: string) {
  if (!choice) return "";
  const gift = gifts.find((item) => item.id === id);
  return `Presente informado pelo convidado: ${giftChoices[choice]}${
    (choice === "planned" || choice === "given") && gift
      ? ` — ${gift.name} (${giftMoney(gift.value)})`
      : ""
  }.`;
}
export function luciliaNote(answer: {
  message: string;
  giftChoice: GiftChoice | "";
  giftId: string;
}) {
  return [
    answer.message.trim(),
    giftDescription(answer.giftChoice, answer.giftId),
  ]
    .filter(Boolean)
    .join("\n\n");
}
