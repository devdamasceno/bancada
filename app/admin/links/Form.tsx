"use client";

import { useActionState } from "react";
import { gerarLink, type EstadoLink } from "./acoes";
import { Copiar } from "../componentes";

export function FormLink() {
  const [estado, acao, pendente] = useActionState<EstadoLink, FormData>(gerarLink, {});
  return (
    <>
      <form action={acao} className="adm-form" style={{ maxWidth: 520 }}>
        <label htmlFor="titulo" className="rotulo">O que está sendo cobrado</label>
        <input id="titulo" name="titulo" defaultValue="Site Kriai · plano anual" maxLength={120} required />
        <label htmlFor="parcela" className="rotulo">Valor de cada parcela (R$)</label>
        <input id="parcela" name="parcela" inputMode="decimal" defaultValue="29,90" required />
        <label htmlFor="parcelas" className="rotulo">Número de parcelas</label>
        <input id="parcelas" name="parcelas" inputMode="numeric" defaultValue="12" required />
        <button className="botao adm-botao-fita" disabled={pendente}>{pendente ? "Gerando…" : "Gerar link de pagamento"}</button>
        {estado.erro && <p className="adm-erro" role="alert">{estado.erro}</p>}
      </form>
      {estado.link && (
        <div className="adm-form" style={{ maxWidth: 520, marginTop: 24 }} role="status">
          <p className="rotulo">{estado.resumo}</p>
          <a href={estado.link} target="_blank" rel="noopener" style={{ wordBreak: "break-all" }}>{estado.link}</a>
          <Copiar texto={estado.link} />
        </div>
      )}
    </>
  );
}
