"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buscarLeads, type EstadoBusca } from "./acoes";
import { SEGMENTOS_QUADRA, type TipoProspect } from "@/lib/prospeccao-tipos";

export function FormBusca({ segmento, local, tipo = "cliente" }: { segmento?: string; local?: string; tipo?: TipoProspect }) {
  const [estado, acao, pendente] = useActionState<EstadoBusca, FormData>(buscarLeads, { segmento, local, tipo });
  const agencia = tipo === "agencia";
  const quadra = tipo === "quadra";
  const extra: Record<string, string> = tipo !== "cliente" ? { tipo } : {};
  const router = useRouter();
  // depois da busca, a lista abaixo passa a mostrar só esse segmento e local
  useEffect(() => {
    if (!estado.segmento || !estado.local || (estado.segmento === segmento && estado.local === local)) return;
    const q = new URLSearchParams({ ...(tipo !== "cliente" ? { tipo } : {}), segmento: estado.segmento, local: estado.local });
    router.replace(`/admin/prospeccao?${q}`, { scroll: false });
  }, [estado, segmento, local, router, tipo]);
  return (
    <form action={acao} className="adm-cartao prosp-busca">
      <input type="hidden" name="tipo" value={tipo} />
      <div className="prosp-campos">
        <label>
          {agencia ? "Tipo de agência" : quadra ? "Tipo de quadra" : "Segmento"}
          <input
            name="segmento"
            required={tipo === "cliente"}
            defaultValue={estado.segmento ?? (agencia ? "agência de marketing digital" : quadra ? "quadra de beach tennis" : "")}
            placeholder={
              agencia
                ? "ex.: agência de marketing digital, agência de publicidade"
                : quadra
                  ? "ex.: quadra de beach tennis, quadra society, padel"
                  : "ex.: pizzaria, hamburgueria, marmitaria"
            }
            list={agencia ? "prosp-agencias" : quadra ? "prosp-quadras" : "prosp-segmentos"}
          />
        </label>
        <label>
          Local
          <input name="local" required defaultValue={estado.local ?? ""} placeholder="ex.: Juiz de Fora, MG ou bairro São Mateus, Juiz de Fora" />
        </label>
        <button type="submit" className="adm-botao-fita" disabled={pendente}>
          {pendente ? "Buscando…" : agencia ? "Buscar 10 agências" : quadra ? "Buscar 10 arenas" : "Buscar 10 leads"}
        </button>
      </div>
      <datalist id="prosp-segmentos">
        {["pizzaria", "hamburgueria", "marmitaria", "lanchonete", "açaí", "esfiharia", "restaurante", "delivery", "barbearia", "salão de beleza", "confeitaria", "clínica", "consultório odontológico", "fisioterapia", "oficina mecânica", "pet shop", "loja de roupas", "personal trainer"].map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <datalist id="prosp-quadras">
        {SEGMENTOS_QUADRA.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <datalist id="prosp-agencias">
        {["agência de marketing digital", "agência de publicidade", "agência de social media", "agência de tráfego pago", "assessoria de marketing", "agência de branding"].map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      {quadra ? (
        <ul className="prosp-regras">
          <li>
            <b>Objetivo:</b> vender o Jogo Marcado (reserva online de quadras + jogo aberto), com 3 dias grátis
          </li>
          <li>
            <b>Obrigatório:</b> funcionando e com telefone · <b>Pontuam mais:</b> celular (WhatsApp), sem reserva online, avaliações recentes e
            movimento · <b>Pontuam menos:</b> quem já usa um sistema de reserva
          </li>
        </ul>
      ) : agencia ? (
        <ul className="prosp-regras">
          <li>
            <b>Objetivo:</b> parceria white label. A agência vende, a Kriai desenvolve com a marca dela
          </li>
          <li>
            <b>Obrigatório:</b> funcionando e com telefone · <b>Pontuam mais:</b> celular (WhatsApp), site próprio, avaliações recentes e agências pequenas ou médias
          </li>
        </ul>
      ) : (
        <ul className="prosp-regras">
          <li>
            <b>Obrigatório:</b> sem site próprio e com telefone
          </li>
          <li>
            <b>Pontuam mais:</b> celular (WhatsApp), Instagram no perfil, avaliações recentes, perfis novos e quem manda o cliente para o iFood
          </li>
          <li>
            <b>Delivery:</b> a primeira mensagem pergunta se o preço no iFood é o mesmo do WhatsApp. Quando responderem, use as falas prontas no cartão do lead
          </li>
        </ul>
      )}
      {(segmento || local) && (
        <p className="prosp-dica">
          Mostrando {agencia ? "as agências salvas" : quadra ? "as arenas salvas" : "os leads salvos"} de {[segmento, local].filter(Boolean).join(" em ")}.{" "}
          <Link href={`/admin/prospeccao/abordagem?${new URLSearchParams({ ...extra, ...(segmento ? { segmento } : {}), ...(local ? { local } : {}) })}`}>
            Abordar {agencia || quadra ? "estas" : "estes"}
          </Link>{" "}
          · <Link href={tipo === "cliente" ? "/admin/prospeccao" : `/admin/prospeccao?tipo=${tipo}`}>Ver {agencia || quadra ? "todas" : "todos"}</Link>
        </p>
      )}
      {pendente && <p className="prosp-dica">Lendo até 60 empresas no Google… leva uns 10 segundos.</p>}
      {estado.ok && <p className="adm-ok">{estado.ok}</p>}
      {estado.erro && <p className="adm-erro">{estado.erro}</p>}
    </form>
  );
}
