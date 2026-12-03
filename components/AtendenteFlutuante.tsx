"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconeIA } from "@/components/Marca";
import { landing } from "@/content/landing";
import { marca } from "@/content/site";

const numero = marca.whatsapp.replace(/\D/g, "");
const whatsapp = numero.length >= 10 ? `https://wa.me/55${numero}?text=${encodeURIComponent(landing.whatsappMensagem)}` : null;

/**
 * Botão flutuante no canto inferior direito. Ao tocar, a pessoa escolhe: conversar com a Kria (IA) ou chamar no WhatsApp.
 * Some na própria conversa e no painel.
 */
export function AtendenteFlutuante() {
  const rota = usePathname();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (caixa.current && !caixa.current.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  if (rota.startsWith("/conversa") || rota.startsWith("/admin")) return null;

  return (
    <div ref={caixa} className="atendente-caixa">
      {aberto && (
        <div id="atendente-opcoes" className="atendente-opcoes" role="group" aria-label="Como você prefere falar com a gente?">
          <p>Como você prefere falar?</p>
          <Link href="/conversa" className="atendente-opcao" onClick={() => setAberto(false)}>
            <span className="atendente-opcao-icone ia">
              <IconeIA tamanho={20} />
            </span>
            <span>
              <b>Com a Kria, nossa IA</b>
              Monta o seu site e mostra o preço na hora
            </span>
          </Link>
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener" className="atendente-opcao" onClick={() => setAberto(false)}>
              <span className="atendente-opcao-icone zap">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
                  <path d="M12 2.2A9.7 9.7 0 0 0 3.7 17l-1.3 4.8 4.9-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.2.2-.6.2-1 .1-1.2l-.5-.4Z" />
                </svg>
              </span>
              <span>
                <b>No WhatsApp</b>
                Fale com a equipe: {marca.whatsapp}
              </span>
            </a>
          )}
        </div>
      )}
      <button
        type="button"
        className="atendente-flutuante"
        aria-expanded={aberto}
        aria-controls="atendente-opcoes"
        aria-label={aberto ? "Fechar opções de contato" : "Falar com a Kriai: escolher IA ou WhatsApp"}
        onClick={() => setAberto((a) => !a)}
      >
        <span className="atendente-icone">
          {aberto ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          ) : (
            <IconeIA tamanho={24} />
          )}
        </span>
        <span className="atendente-texto" aria-hidden="true">
          <b>Fale com a gente</b>
        </span>
      </button>
    </div>
  );
}
