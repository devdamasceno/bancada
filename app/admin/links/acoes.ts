"use server";

import { headers } from "next/headers";
import { exigirAdmin } from "@/lib/admin";
import { criarLinkAvulso, mercadoPagoLigado } from "@/lib/mercadopago";

export type EstadoLink = { erro?: string; link?: string; resumo?: string };

const numero = (v: FormDataEntryValue | null) => Number(String(v ?? "").replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));

export async function gerarLink(_: EstadoLink, dados: FormData): Promise<EstadoLink> {
  await exigirAdmin();
  if (!mercadoPagoLigado()) return { erro: "Mercado Pago não está configurado na Vercel." };
  const titulo = String(dados.get("titulo") ?? "").trim().slice(0, 120);
  const parcela = numero(dados.get("parcela"));
  const parcelas = Math.round(numero(dados.get("parcelas")));
  if (titulo.length < 3) return { erro: "Escreva o que está sendo cobrado." };
  if (!(parcela >= 1)) return { erro: "Informe o valor da parcela, por exemplo 29,90." };
  if (!(parcelas >= 1 && parcelas <= 12)) return { erro: "As parcelas vão de 1 a 12." };
  const valor = Math.round(parcela * parcelas * 100) / 100;
  const h = await headers();
  const base = process.env.SITE_URL?.replace(/\/$/, "") || `https://${h.get("host")}`;
  try {
    const r = await criarLinkAvulso({ titulo, valor, parcelas, baseUrl: base });
    const reais = valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    return { link: r.link, resumo: `${titulo} · total ${reais} · até ${parcelas}x no cartão (juros do parcelamento por conta do cliente)` };
  } catch (e) {
    console.error("[link avulso]", e);
    return { erro: "O Mercado Pago não criou o link. Tente de novo em instantes." };
  }
}
