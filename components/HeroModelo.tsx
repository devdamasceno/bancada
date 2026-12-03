"use client";

import { useEffect, useState } from "react";
import { modelosHero } from "@/content/landing";

/**
 * Celular da seção principal: mostra o print de um dos modelos da Kriai, sorteado a cada visita.
 * O servidor entrega sempre o primeiro (página estática); no navegador o sorteio troca e a peça aparece.
 */
export function HeroModelo() {
  const [i, setI] = useState<number | null>(null);
  useEffect(() => {
    setI(Math.floor(Math.random() * modelosHero.length));
  }, []);
  const m = modelosHero[i ?? 0];

  return (
    <div
      className={i === null ? "hv" : "hv hv-pronto"}
      role="img"
      aria-label={`Modelo de site ${m.nome} aberto no celular, com a letra K da Kriai ao fundo e uma mensagem de cliente chegando no WhatsApp`}
    >
      <div className="k-grande hv-k" aria-hidden="true">
        <span className="k-c">K</span>
        <span className="k-m">K</span>
        <span className="k-y">K</span>
      </div>

      <div className="hv-celular" aria-hidden="true">
        <div className="hv-notch">
          <span />
        </div>
        <div className="hv-url">
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          {m.dominio}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.print} alt="" width={600} height={1231} fetchPriority="high" decoding="async" />
      </div>

      <div className="hv-zap" aria-hidden="true">
        <span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z" />
          </svg>
          Nova mensagem no WhatsApp
        </span>
        <p>“{m.mensagem}”</p>
      </div>

      <div className="gcard hv-gcard" aria-hidden="true">
        <b>{m.nome}</b>
        <span>No Google · {m.tipo}</span>
        <div className="gcard-botoes">
          <i>WhatsApp</i>
          <i>Rota</i>
          <i>Site</i>
        </div>
      </div>

      <a className="hv-rotulo" href={m.link} target="_blank" rel="noopener">
        <span>Modelo Kriai</span>
        Ver {m.dominio} no ar
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 17 17 7M9 7h8v8" />
        </svg>
      </a>
    </div>
  );
}
