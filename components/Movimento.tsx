"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Movimento do site: as seções entram suavemente ao rolar, e os links de âncora (menu e cabeçalho)
 * rolam animados até a seção, que pisca de leve ao chegar. Respeita quem pediu menos movimento.
 */
export function Movimento() {
  const rota = usePathname();

  useEffect(() => {
    const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const raiz = document.documentElement;

    // entrada das seções ao rolar
    let io: IntersectionObserver | null = null;
    if (!calmo && "IntersectionObserver" in window) {
      raiz.classList.add("mov-on");
      const alvos = document.querySelectorAll<HTMLElement>(
        "main .secao > *, main .secao-curta > *, main .divisor, .cabeca-secao > *, .precos > li, .modelos > *, .passos > li, .bom-saber li",
      );
      io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("mov-vis");
              io?.unobserve(e.target);
            }
          }),
        { rootMargin: "0px 0px -40px 0px", threshold: 0.05 },
      );
      alvos.forEach((el) => {
        if (el.closest(".hero")) return;
        const irmaos = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
        el.style.setProperty("--mov-d", `${Math.min(irmaos, 5) * 70}ms`);
        el.classList.add("mov");
        io!.observe(el);
      });
    }

    // âncoras: rolagem animada + destaque da seção de chegada
    const destino = (hash: string) => {
      const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (!el) return false;
      el.scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: "start" });
      if (!calmo) {
        el.classList.remove("mov-chegou");
        void el.offsetWidth;
        el.classList.add("mov-chegou");
        window.setTimeout(() => el.classList.remove("mov-chegou"), 1400);
      }
      return true;
    };
    const clique = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      if (destino(url.hash)) {
        e.preventDefault();
        history.pushState(null, "", url.hash);
      }
    };
    document.addEventListener("click", clique);
    // chegou de outra página já com #secao
    if (location.hash) window.setTimeout(() => destino(location.hash), 120);

    return () => {
      document.removeEventListener("click", clique);
      io?.disconnect();
    };
  }, [rota]);

  return null;
}
