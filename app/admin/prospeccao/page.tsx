import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { exigirAdmin } from "@/lib/admin";
import { usandoArquivoLocal } from "@/lib/db";
import { listarProspects, mensagemAbordagem, respostasDelivery, tipoValido, type Prospect } from "@/lib/prospeccao";
import { ehDelivery } from "@/lib/prospeccao-tipos";
import { FormBusca } from "./Busca";
import { ListaLeads, type LeadTela } from "./Lista";

export const metadata: Metadata = { title: "Prospecção" };

type Busca = Promise<{ segmento?: string; local?: string; status?: string; tipo?: string }>;

export default function Prospeccao({ searchParams }: { searchParams: Busca }) {
  return (
    <main className="adm-conteudo">
      <div className="adm-cabeca">
        <h1>Prospecção no Google</h1>
        <span className="prosp-atalho">
          <Link href="/admin" className="rotulo">
            ← Contatos do site
          </Link>
        </span>
      </div>
      <Suspense fallback={<p className="rotulo">Carregando…</p>}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function linkZap(p: Prospect, texto: string) {
  const d = (p.telefone ?? "").replace(/\D/g, "").replace(/^55/, "");
  if (!p.celular || d.length < 10) return null;
  return `https://wa.me/55${d}?text=${encodeURIComponent(texto)}`;
}
const zap = (p: Prospect, etapa: "primeira" | "acompanhamento") => linkZap(p, mensagemAbordagem(p, etapa));

function paraTela(p: Prospect & { tentativas?: number | null; contatado_em?: string | null }): LeadTela {
  return {
    id: p.place_id,
    nome: p.nome,
    segmento: p.segmento,
    local: p.local,
    endereco: p.endereco,
    telefone: p.telefone,
    celular: p.celular,
    instagram: p.instagram,
    site: p.site,
    maps: p.maps_url,
    nota: p.nota_google,
    avaliacoes: p.avaliacoes,
    ultimaAvaliacao: p.ultima_atividade,
    pontuacao: p.pontuacao,
    motivos: p.motivos ?? [],
    status: p.status,
    tentativas: p.tentativas ?? 0,
    contatadoEm: p.contatado_em ?? null,
    criadoEm: p.criado_em,
    zapPrimeira: zap(p, "primeira"),
    zapRetorno: zap(p, "acompanhamento"),
    motivo: p.observacao,
    respostas:
      p.tipo === "cliente" && ehDelivery(p.segmento)
        ? respostasDelivery(p.segmento).flatMap((r) => {
            const link = linkZap(p, r.texto);
            return link ? [{ rotulo: r.rotulo, link }] : [];
          })
        : [],
  };
}

async function Conteudo({ searchParams }: { searchParams: Busca }) {
  await exigirAdmin();
  if (usandoArquivoLocal()) return <p>Configure o Supabase para usar a prospecção.</p>;
  const sp = await searchParams;
  const tipo = tipoValido(sp.tipo);
  // a lista vem inteira e os filtros rodam no navegador, sem recarregar a página
  const lista = (await listarProspects({ tipo })).map(paraTela);
  return (
    <>
      <div className="prosp-abas-linha">
        <nav className="prosp-abas" aria-label="O que prospectar">
          <Link href="/admin/prospeccao" aria-current={tipo === "cliente" ? "page" : undefined}>
            Clientes <small>negócios sem site</small>
          </Link>
          <Link href="/admin/prospeccao?tipo=agencia" aria-current={tipo === "agencia" ? "page" : undefined}>
            Agências <small>parceria white label</small>
          </Link>
          <Link href="/admin/prospeccao?tipo=quadra" aria-current={tipo === "quadra" ? "page" : undefined}>
            Jogo Marcado <small>arenas e quadras</small>
          </Link>
        </nav>
        <Link href={tipo === "cliente" ? "/admin/prospeccao/abordagem" : `/admin/prospeccao/abordagem?tipo=${tipo}`} className="adm-botao-fita adm-pequeno">
          Abordar {tipo === "agencia" ? "agências" : tipo === "quadra" ? "arenas" : "clientes"}
        </Link>
      </div>
      <FormBusca key={tipo} tipo={tipo} segmento={sp.segmento} local={sp.local} />
      <ListaLeads key={`${tipo}|${sp.segmento ?? ""}|${sp.local ?? ""}|${lista.length}`} leads={lista} segmentoInicial={sp.segmento} localInicial={sp.local} />
    </>
  );
}
