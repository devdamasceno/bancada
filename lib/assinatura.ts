import "server-only";
import { marcarPago, obterEstadoPedido, pedidoPorPreferencia } from "@/lib/db";
import { consultarAssinatura } from "@/lib/mercadopago";

/**
 * Confere uma assinatura do plano mensal direto na API do Mercado Pago e, se ela foi autorizada,
 * marca o pedido dono do plano como pago. Usada pelo aviso (webhook) e pela volta do cliente
 * à página do pedido, o que vier primeiro. `primeiraVez` só é true uma vez, para o site ser gerado uma vez só.
 */
export async function confirmarAssinatura(preapprovalId: string): Promise<{ id: string; primeiraVez: boolean } | null> {
  const a = await consultarAssinatura(preapprovalId);
  if (!a.plano) return null;
  const id = await pedidoPorPreferencia(a.plano);
  if (!id) return null;
  const pedido = await obterEstadoPedido(id);
  if (!pedido) return null;
  if (a.status !== "authorized") {
    if (a.status === "cancelled") console.warn("[assinatura] cancelada", id, a.id);
    return { id, primeiraVez: false };
  }
  if (a.moeda !== "BRL" || pedido.valorCobrado == null || a.valor + 0.009 < pedido.valorCobrado) {
    console.error("[assinatura] valor diferente do cobrado", id, a.valor, pedido.valorCobrado);
    return null;
  }
  return { id, primeiraVez: await marcarPago(id, `assinatura:${a.id}`) };
}
