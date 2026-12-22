// Listas usadas também no navegador (sem acesso ao banco).
export type TipoProspect = "cliente" | "agencia" | "quadra";

/** Por que o lead foi descartado: fica anotado para saber onde a venda trava. */
export const MOTIVOS_DESCARTE = ["Não respondeu", "Sem interesse", "Achou caro", "Já tem cardápio ou site", "Sem tempo agora", "Contato errado"] as const;

/** Negócio que vende comida para entrega: a oferta é o cardápio que recebe pedido, não o site. */
export function ehDelivery(segmento: string) {
  return /pizz|restaurante|lanch|h?amb[uú]rg|burger|delivery|comida|marmit|quentinha|a[cç]a[ií]|esfih|pastel|sushi|japon|espet|churrasc|hot ?dog|cachorro.quente|tapioc/i.test(segmento);
}

export const SEGMENTOS_QUADRA = [
  "quadra de beach tennis",
  "quadra de futevôlei",
  "quadra de vôlei de praia",
  "arena de areia",
  "quadra society",
  "campo society",
  "quadra de padel",
  "quadra de tênis",
  "quadra poliesportiva",
  "quadra de futsal",
];
