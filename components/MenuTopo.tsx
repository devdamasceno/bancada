"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = { rotulo: string; href: string };

/** Menu do celular: botão hambúrguer que abre os links do site e o contato no WhatsApp. */
export function MenuTopo({ itens, whatsapp, rotuloWhatsapp }: { itens: Item[]; whatsapp: string | null; rotuloWhatsapp: string }) {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    const largura = () => window.innerWidth > 1100 && setAberto(false);
    window.addEventListener("keydown", tecla);
    window.addEventListener("resize", largura);
    return () => {
      window.removeEventListener("keydown", tecla);
      window.removeEventListener("resize", largura);
    };
  }, [aberto]);

  return (
    <div className="menu-topo">
      <button
        type="button"
        className="menu-botao"
        aria-expanded={aberto}
        aria-controls="menu-celular"
        aria-label={aberto ? "Fechar menu" : "Abrir menu"}
        onClick={() => setAberto((a) => !a)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {aberto ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <nav id="menu-celular" className="menu-painel" hidden={!aberto} aria-label="Menu">
        <ul>
          {itens.map((i) => (
            <li key={i.href}>
              <Link href={i.href} onClick={() => setAberto(false)}>
                {i.rotulo}
              </Link>
            </li>
          ))}
        </ul>
        {whatsapp && (
          <a className="btn btn-claro menu-whats" href={whatsapp} target="_blank" rel="noopener" onClick={() => setAberto(false)}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
              <path d="M12 2.2A9.7 9.7 0 0 0 3.7 17l-1.3 4.8 4.9-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.2.2-.6.2-1 .1-1.2l-.5-.4Z" />
            </svg>
            {rotuloWhatsapp}
          </a>
        )}
      </nav>
    </div>
  );
}
