"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin";
import { mudarStatusProspect, prospectar, pularProspect, registrarEnvio, SEGMENTO_AGENCIA_PADRAO, SEGMENTO_QUADRA_PADRAO, STATUS_PROSPECT, tipoValido, type StatusProspect, type TipoProspect } from "@/lib/prospeccao";

export type EstadoBusca = { ok?: string; erro?: string; segmento?: string; local?: string; tipo?: TipoProspect };

export async function buscarLeads(_: EstadoBusca, dados: FormData): Promise<EstadoBusca> {
  await exigirAdmin();
  const tipo = tipoValido(String(dados.get("tipo") ?? ""));
  const agencia = tipo === "agencia";
  const quadra = tipo === "quadra";
  const segmento = String(dados.get("segmento") ?? "").trim() || (agencia ? SEGMENTO_AGENCIA_PADRAO : quadra ? SEGMENTO_QUADRA_PADRAO : "");
  const local = String(dados.get("local") ?? "").trim();
  if (!segmento || !local) return { erro: tipo !== "cliente" ? "Preencha o local." : "Preencha o segmento e o local.", segmento, local, tipo };
  const regra = tipo !== "cliente" ? "funcionando e com telefone" : "sem site e com telefone";
  try {
    const r = await prospectar(segmento, local, 10, tipo);
    revalidatePath("/admin/prospeccao");
    if (!r.novos) {
      return {
        segmento,
        local,
        tipo,
        erro: r.aproveitados
          ? `Li ${r.lidos} empresas. As ${r.aproveitados} que se encaixam (${regra}) já estão na sua lista. Tente um bairro, cidade vizinha ou outro termo.`
          : quadra
            ? `Li ${r.lidos} lugares e nenhum se encaixa (estão fechados ou sem telefone). Tente outra cidade ou outro tipo, como "quadra society".`
            : agencia
            ? `Li ${r.lidos} empresas e nenhuma se encaixa (estão fechadas ou sem telefone). Tente outra cidade ou outro termo, como "agência de publicidade".`
            : `Li ${r.lidos} empresas e nenhuma se encaixa (todas têm site ou estão sem telefone). Tente outro segmento ou local.`,
      };
    }
    return {
      segmento,
      local,
      tipo,
      ok: `${r.novos} ${agencia ? "agências novas salvas" : quadra ? "arenas novas salvas" : "leads novos salvos"}. Li ${r.lidos} empresas, ${r.aproveitados} ${regra}${r.jaSalvos ? `, ${r.jaSalvos} já estavam na lista` : ""}.`,
    };
  } catch (err) {
    return { segmento, local, tipo, erro: err instanceof Error ? err.message : "Não consegui buscar agora." };
  }
}

export async function marcarProspect(dados: FormData) {
  await exigirAdmin();
  const id = String(dados.get("id") ?? "");
  const status = String(dados.get("status") ?? "") as StatusProspect;
  if (!id || !(STATUS_PROSPECT as readonly string[]).includes(status)) return;
  await mudarStatusProspect(id, status);
  revalidatePath("/admin/prospeccao");
}

export async function enviadoNaAbordagem(id: string) {
  await exigirAdmin();
  await registrarEnvio(id);
}

export async function pularNaAbordagem(id: string) {
  await exigirAdmin();
  await pularProspect(id);
}

export async function statusNaAbordagem(id: string, status: StatusProspect, motivo?: string) {
  await exigirAdmin();
  if (!(STATUS_PROSPECT as readonly string[]).includes(status)) return;
  await mudarStatusProspect(id, status, motivo);
}
