export const slug = "melinda";
export const folder = `/convites/${slug}/`;
export const art = (name: string) => `${folder}web/${name}.webp`;
export const PORTRAIT_SRC = `${folder}melinda.webp`;
export const STARTS_AT = "2027-01-11T19:00:00-03:00";
// Ponto exato fornecido pelo responsável, sem geocodificar o endereço da arte.
export const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Dream+Magic+Itapema+SC&query_place_id=ChIJcT3TWJqv2JQRfWLwCGECQ-o";

// Arquivo COMPLETO das cenas 1–6. Não acrescentar o clipe isolado da cena 6.
export const VIDEO_SRC: string = `${folder}abertura.mp4`;
// Primeiro quadro extraído do próprio vídeo, sem capa adicional.
export const VIDEO_FIRST_FRAME = `${folder}primeiro-quadro.webp`;
// Somente o contato autorizado desta festa: 55 + DDD + número, sem pontuação.
export const WHATSAPP_RESPONSAVEL: string = "5547988479921";
export const WHATSAPP_MESSAGE =
  "Olá! 💖 Confirmo minha presença na festa de 4 anos da Melinda! 🎀";

export function confirmationUrl(number: string): string | null {
  if (!/^55[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
}

// Conferido em “vide completo.mp4” (36,316 s, 1080 × 1912).
// O botão gravado aparece entre 33 e 33,5 s. Desativar se uma nova
// montagem não contiver essa arte; rever o tempo e as coordenadas ao trocar.
export const VIDEO_HOTSPOT = {
  enabled: true,
  start: 33.3,
  left: 0.15,
  top: 0.86,
  width: 0.7,
  height: 0.08,
};
export const REVEAL_MS = 650;
