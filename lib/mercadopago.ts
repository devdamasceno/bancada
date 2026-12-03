import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Mercado Pago (Checkout Pro: um link só de Pix e um só de cartão em até 12x; Assinaturas ficaram só para pedidos antigos do plano mensal). Variáveis na Vercel:
//   MERCADOPAGO_ACCESS_TOKEN   → Suas integrações > aplicação > Credenciais de produção > Access Token
//   MERCADOPAGO_WEBHOOK_SECRET → Suas integrações > aplicação > Webhooks > Assinatura secreta (opcional: camada extra)
const API = "https://api.mercadopago.com";

export const mercadoPagoLigado = () => !!process.env.MERCADOPAGO_ACCESS_TOKEN;

function token() {
  const t = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!t) throw new Error("MERCADOPAGO_ACCESS_TOKEN não configurado");
  return t;
}

export type Preferencia = { id: string; link: string };

/** Cria o link de pagamento do pedido. O id da conversa vai como external_reference para casar com o aviso. */
export async function criarPreferencia(p: {
  conversaId: string;
  numero: string;
  titulo: string;
  valor: number;
  nome?: string;
  email?: string;
  baseUrl: string;
  /** pix: só Pix, à vista. cartao: só cartão de crédito, em até 12x com juros pagos pelo cliente. */
  forma: "pix" | "cartao";
}): Promise<Preferencia> {
  const voltar = `${p.baseUrl}/pedido/${p.conversaId}`;
  const r = await fetch(`${API}/checkout/preferences`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
      // mesmo pedido = mesma preferência, mesmo que o botão seja tocado duas vezes
      "X-Idempotency-Key": `pref-${p.forma}-${p.conversaId}`,
    },
    body: JSON.stringify({
      items: [
        {
          id: p.numero,
          title: p.titulo,
          quantity: 1,
          unit_price: p.valor,
          currency_id: "BRL",
        },
      ],
      payer: { ...(p.nome ? { name: p.nome } : {}), ...(p.email ? { email: p.email } : {}) },
      external_reference: p.conversaId,
      notification_url: `${p.baseUrl}/api/pagamento/webhook`,
      back_urls: { success: voltar, pending: voltar, failure: voltar },
      auto_return: "approved",
      statement_descriptor: "KRIAI",
      payment_methods:
        p.forma === "pix"
          ? { excluded_payment_types: [{ id: "credit_card" }, { id: "debit_card" }, { id: "prepaid_card" }, { id: "ticket" }], installments: 1 }
          : { excluded_payment_types: [{ id: "bank_transfer" }, { id: "ticket" }, { id: "debit_card" }, { id: "prepaid_card" }], installments: 12 },
      metadata: { numero: p.numero, forma: p.forma },
    }),
  });
  if (!r.ok) throw new Error(`Mercado Pago (preferência) respondeu ${r.status}: ${await r.text()}`);
  const d = await r.json();
  return { id: d.id, link: d.init_point };
}

/**
 * Link de pagamento avulso (Checkout Pro), criado no painel para cobrar fora do fluxo do pedido.
 * Parcelamento com juros pagos pelo cliente (padrão do Mercado Pago): quem vende recebe o valor do link,
 * descontada só a tarifa do Mercado Pago. A referência "avulso-…" faz o aviso (webhook) ignorar o pagamento.
 */
export async function criarLinkAvulso(p: { titulo: string; valor: number; parcelas: number; baseUrl: string }): Promise<Preferencia & { referencia: string }> {
  const referencia = `avulso-${Date.now().toString(36)}`;
  const r = await fetch(`${API}/checkout/preferences`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json", "X-Idempotency-Key": referencia },
    body: JSON.stringify({
      items: [{ id: referencia, title: p.titulo, quantity: 1, unit_price: p.valor, currency_id: "BRL" }],
      external_reference: referencia,
      back_urls: { success: p.baseUrl, pending: p.baseUrl, failure: p.baseUrl },
      statement_descriptor: "KRIAI",
      payment_methods: { installments: p.parcelas },
    }),
  });
  if (!r.ok) throw new Error(`Mercado Pago (link) respondeu ${r.status}: ${await r.text()}`);
  const d = await r.json();
  return { id: d.id, link: d.init_point, referencia };
}

/**
 * Plano de assinatura mensal do pedido (preapproval_plan). Um plano por pedido: o id do plano fica salvo
 * no pedido e é por ele que a assinatura feita no checkout volta para o pedido certo.
 * O checkout do plano pede o e-mail e o cartão do cliente no próprio Mercado Pago.
 */
export async function criarAssinatura(p: {
  conversaId: string;
  numero: string;
  titulo: string;
  valorMensal: number;
  baseUrl: string;
}): Promise<Preferencia> {
  const r = await fetch(`${API}/preapproval_plan`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": `plano-${p.conversaId}`,
    },
    body: JSON.stringify({
      reason: p.titulo,
      auto_recurring: { frequency: 1, frequency_type: "months", transaction_amount: p.valorMensal, currency_id: "BRL" },
      back_url: `${p.baseUrl}/pedido/${p.conversaId}`,
    }),
  });
  if (!r.ok) throw new Error(`Mercado Pago (assinatura) respondeu ${r.status}: ${await r.text()}`);
  const d = await r.json();
  return { id: d.id, link: d.init_point };
}

export type AssinaturaMP = {
  id: string;
  status: string; // pending, authorized, paused, cancelled
  plano: string | null;
  valor: number;
  moeda: string;
};

/** Consulta a assinatura (preapproval) direto na API: é a fonte da verdade, o aviso só diz "mudou". */
export async function consultarAssinatura(id: string): Promise<AssinaturaMP> {
  const r = await fetch(`${API}/preapproval/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token()}` },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Mercado Pago (assinatura ${id}) respondeu ${r.status}`);
  const d = await r.json();
  return {
    id: String(d.id),
    status: d.status,
    plano: d.preapproval_plan_id ?? null,
    valor: Number(d.auto_recurring?.transaction_amount ?? 0),
    moeda: d.auto_recurring?.currency_id ?? "BRL",
  };
}

export type PagamentoMP = {
  id: string;
  status: string; // approved, pending, in_process, rejected, refunded, cancelled, charged_back...
  referencia: string | null;
  valor: number;
  moeda: string;
};

/** Consulta o pagamento direto na API. O aviso do webhook só diz "algo mudou"; a verdade vem daqui. */
export async function consultarPagamento(id: string): Promise<PagamentoMP> {
  const r = await fetch(`${API}/v1/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token()}` },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Mercado Pago (pagamento ${id}) respondeu ${r.status}`);
  const d = await r.json();
  return {
    id: String(d.id),
    status: d.status,
    referencia: d.external_reference ?? null,
    valor: Number(d.transaction_amount),
    moeda: d.currency_id,
  };
}

/**
 * Confere a assinatura do aviso (header x-signature: "ts=...,v1=...").
 * Manifesto: id:<data.id>;request-id:<x-request-id>;ts:<ts>;  HMAC-SHA256 com a assinatura secreta.
 */
export function assinaturaValida(xSignature: string | null, xRequestId: string | null, dataId: string) {
  const segredo = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  // Sem a assinatura secreta configurada, o aviso ainda é seguro: ele só serve de gatilho,
  // e o pagamento é sempre consultado na API do Mercado Pago (com o nosso token) antes de valer.
  if (!segredo) return true;
  if (!xSignature) return false;
  const partes = Object.fromEntries(
    xSignature.split(",").map((p) => {
      const [k, ...v] = p.trim().split("=");
      return [k, v.join("=")];
    }),
  );
  const ts = partes.ts;
  const v1 = partes.v1;
  if (!ts || !v1) return false;
  const id = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId;
  let manifesto = `id:${id};`;
  if (xRequestId) manifesto += `request-id:${xRequestId};`;
  manifesto += `ts:${ts};`;
  const esperado = createHmac("sha256", segredo).update(manifesto).digest("hex");
  const a = Buffer.from(esperado);
  const b = Buffer.from(v1);
  return a.length === b.length && timingSafeEqual(a, b);
}
