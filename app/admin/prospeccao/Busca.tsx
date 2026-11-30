"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buscarLeads, type EstadoBusca } from "./acoes";

export function FormBusca({ segmento, local, tipo = "cliente" }: { segmento?: string; local?: string; tipo?: "cliente" | "agencia" }) {
  const [estado, acao, pendente] = useActionState<EstadoBusca, FormData>(buscarLeads, { segmento, local, tipo });
  const agencia = tipo === "agencia";
  const extra: Record<string, string> = agencia ? { tipo: "agencia" } : {};
  const router = useRouter();
  // depois da busca, a lista abaixo passa a mostrar só esse segmento e local
  useEffect(() => {
    if (!estado.segmento || !estado.local || (estado.segmento === segmento && estado.local === local)) return;
    const q = new URLSearchParams({ ...(tipo === "agencia" ? { tipo } : {}), segmento: estado.segmento, local: estado.local });
    router.replace(`/admin/prospeccao?${q}`, { scroll: false });
  }, [estado, segmento, local, router, tipo]);
  return (
    <form action={acao} className="adm-cartao prosp-busca">
      <input type="hidden" name="tipo" value={tipo} />
      <div className="prosp-campos">
        <label>
          {agencia ? "Tipo de agência" : "Segmento"}
          <input
            name="segmento"
            required={!agencia}
            defaultValue={estado.segmento ?? (agencia ? "agência de marketing digital" : "")}
            placeholder={agencia ? "ex.: agência de marketing digital, agência de publicidade" : "ex.: barbearia, confeitaria, clínica de estética"}
            list={agencia ? "prosp-agencias" : "prosp-segmentos"}
          />
        </label>
        <label>
          Local
          <input name="local" required defaultValue={estado.local ?? ""} placeholder="ex.: Juiz de Fora, MG ou bairro São Mateus, Juiz de Fora" />
        </label>
        <button type="submit" className="adm-botao-fita" disabled={pendente}>
          {pendente ? "Buscando…" : agencia ? "Buscar 10 agências" : "Buscar 10 leads"}
        </button>
      </div>
      <datalist id="prosp-segmentos">
        {["barbearia", "salão de beleza", "confeitaria", "restaurante", "delivery", "clínica", "consultório odontológico", "fisioterapia", "oficina mecânica", "pet shop", "loja de roupas", "personal trainer"].map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <datalist id="prosp-agencias">
        {["agência de marketing digital", "agência de publicidade", "agência de social media", "agência de tráfego pago", "assessoria de marketing", "agência de branding"].map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      {agencia ? (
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
            <b>Pontuam mais:</b> celular (WhatsApp), Instagram no perfil, avaliações recentes e perfis novos
          </li>
        </ul>
      )}
      {(segmento || local) && (
        <p className="prosp-dica">
          Mostrando {agencia ? "as agências salvas" : "os leads salvos"} de {[segmento, local].filter(Boolean).join(" em ")}.{" "}
          <Link href={`/admin/prospeccao/abordagem?${new URLSearchParams({ ...extra, ...(segmento ? { segmento } : {}), ...(local ? { local } : {}) })}`}>
            Abordar {agencia ? "estas" : "estes"}
          </Link>{" "}
          · <Link href={agencia ? "/admin/prospeccao?tipo=agencia" : "/admin/prospeccao"}>Ver {agencia ? "todas" : "todos"}</Link>
        </p>
      )}
      {pendente && <p className="prosp-dica">Lendo até 60 empresas no Google… leva uns 10 segundos.</p>}
      {estado.ok && <p className="adm-ok">{estado.ok}</p>}
      {estado.erro && <p className="adm-erro">{estado.erro}</p>}
    </form>
  );
}
