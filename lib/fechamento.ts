import "server-only";
import { consentimento, planoDoSite, servicos } from "@/content/site";
import { confirmarPedido, obterConversa, obterEstadoPedido, salvarCobranca, slugEmUso, usandoArquivoLocal } from "@/lib/db";
import { criarSlug, normalizarDominio, verificarDominio } from "@/lib/dominio";
import { pagamentoAutomatico, prontaParaEnviar, type Ficha } from "@/lib/ficha";
import { criarPreferencia, mercadoPagoLigado } from "@/lib/mercadopago";

export type Fechamento = {
  numero: string;
  /** Link só de Pix (valor à vista). */
  link: string | null;
  /** Link só de cartão em até 12x (juros do parcelamento pagos pelo cliente). */
  linkCartao: string | null;
  acompanhar: string | null;
  valor: number | null;
  parcela?: number | null;
};

/**
 * Fecha o pedido: confirma (status "enviado") e, se for só o site de 1 página, cria os links do Mercado Pago
 * (um de Pix e um de cartão). Pode ser chamado de novo sem duplicar nada: devolve o mesmo número e os mesmos links.
 */
export async function fecharPedido(id: string, base: string, aceitaNovidades = false): Promise<Fechamento | null> {
  const salvo = await obterConversa(id);
  if (!salvo || !prontaParaEnviar(salvo.conversa.ficha)) return null;
  const numero =
    salvo.conversa.status === "enviado" ? salvo.conversa.numero : await confirmarPedido(id, aceitaNovidades, consentimento.versao);
  if (!numero) return null;

  if (!pagamentoAutomatico(salvo.conversa.ficha) || !mercadoPagoLigado() || usandoArquivoLocal()) {
    return { numero, link: null, linkCartao: null, acompanhar: null, valor: null };
  }
  const plano = planoDoSite(salvo.conversa.ficha.plano);
  const estado = await obterEstadoPedido(id);
  if (estado?.mpLink) {
    return { numero, link: estado.mpLink, linkCartao: estado.mpLinkCartao, acompanhar: `${base}/pedido/${id}`, valor: estado.valorCobrado, parcela: plano.parcela };
  }

  const links = await prepararCobranca(id, numero, salvo.conversa.ficha, base);
  return { numero, ...links, acompanhar: `${base}/pedido/${id}`, valor: plano.valor, parcela: plano.parcela };
}

async function prepararCobranca(id: string, numero: string, ficha: Ficha, base: string) {
  const site = servicos.find((s) => s.id === "site")!;
  const dominio = normalizarDominio(ficha.dominio);
  const verificado = dominio ? await verificarDominio(dominio) : null;

  // endereço provisório: nome do domínio, senão o nome do negócio; com sufixo se já estiver em uso
  const raiz = criarSlug(dominio ? dominio.split(".")[0] : ficha.negocio || ficha.nome || numero);
  let slug = raiz;
  for (let i = 2; await slugEmUso(slug); i++) slug = `${raiz}-${i}`;

  const plano = planoDoSite(ficha.plano);
  const titulo = `${site.nome} de 1 página · Kriai · plano ${plano.nome.toLowerCase()} · pedido nº ${numero}`;
  const comum = { conversaId: id, numero, titulo, nome: ficha.nome, email: ficha.email, baseUrl: base };
  const [pix, cartao] = await Promise.all([
    criarPreferencia({ ...comum, valor: plano.valor, forma: "pix" }),
    criarPreferencia({ ...comum, valor: plano.cartao, forma: "cartao" }),
  ]);
  await salvarCobranca(id, {
    // o valor do Pix é o mínimo aceito: o cartão cobra mais (valor-base maior + juros)
    valor: plano.valor,
    preferencia: pix.id,
    link: pix.link,
    linkCartao: cartao.link,
    dominio,
    // ocupado pode ser o próprio cliente, que já tem o domínio
    dominioStatus: verificado?.status ?? null,
    slug,
  });
  return { link: pix.link, linkCartao: cartao.link };
}
