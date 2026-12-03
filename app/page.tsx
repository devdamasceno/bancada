import Link from "next/link";
import { contexto } from "@/content/atendente";
import { landing as t } from "@/content/landing";
import { seo } from "@/content/seo";
import { formasSite, formatarReais, marca, servicos } from "@/content/site";
import { Campanhas, Fechamento } from "@/components/Campanhas";
import { BarraDeCores, MarcasDeCorte } from "@/components/Grafica";
import { Modelos } from "@/components/Modelos";
import { Topo } from "@/components/Marca";
import { Rodape } from "@/components/Rodape";
import { InstagramIcone, RoboFundo, WhatsAppIcone } from "@/components/Robo";

const real = (v: string) => !!v && !v.includes("[SUBSTITUIR]");

/**
 * Dados estruturados (schema.org) para o Google entender quem é a empresa, o que vende, por quanto,
 * e mostrar as perguntas frequentes direto no resultado da busca.
 */
function dadosEstruturados(duvidas: { pergunta: string; resposta: string }[]) {
  const url = `https://${marca.dominio}`;
  const grafo: Record<string, unknown>[] = [
    {
      "@type": "WebSite",
      "@id": `${url}/#site`,
      url,
      name: marca.nome,
      inLanguage: "pt-BR",
      publisher: { "@id": `${url}/#empresa` },
    },
    {
      "@type": "ProfessionalService",
      "@id": `${url}/#empresa`,
      name: marca.nome,
      url,
      logo: `${url}/icon.svg`,
      image: `${url}/opengraph-image`,
      description: seo.descricao,
      areaServed: { "@type": "Country", name: seo.area },
      priceRange: `${formatarReais(Math.min(...servicos.map((s) => s.aPartirDe)))}+`,
      ...(real(marca.email) ? { email: marca.email } : {}),
      ...(marca.whatsapp
        ? { telephone: `+55${marca.whatsapp.replace(/\D/g, "")}` }
        : {}),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Serviços",
        itemListElement: servicos.map((s) => ({
          "@type": "Offer",
          priceCurrency: "BRL",
          price: s.aPartirDe,
          priceSpecification: {
            "@type": "PriceSpecification",
            minPrice: s.aPartirDe,
            priceCurrency: "BRL",
          },
          itemOffered: {
            "@type": "Service",
            name: s.nome,
            description: s.inclui,
            areaServed: seo.area,
          },
        })),
      },
    },
  ];
  if (duvidas.length)
    grafo.push({
      "@type": "FAQPage",
      mainEntity: duvidas.map((d) => ({
        "@type": "Question",
        name: d.pergunta,
        acceptedAnswer: { "@type": "Answer", text: d.resposta },
      })),
    });
  // escapa "<" para o JSON não fechar a tag <script> por engano
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": grafo,
  }).replace(/</g, "\\u003c");
}

const instagram = `https://instagram.com/${marca.instagram}`;
const whatsapp = `https://wa.me/55${marca.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(t.whatsappMensagem)}`;

function Hero() {
  return (
    <section className="largura" aria-labelledby="titulo">
      <div className="hero">
        <RoboFundo className="hero-robo" />
        <MarcasDeCorte />
        <div className="hero-texto">
          <h1 id="titulo" className="titulo-hero">
            {t.titulo} <mark>{t.tituloMarca}</mark>
          </h1>
          <p className="hero-sub">
            {t.subtitulo} <strong>{t.subtituloDestaque}</strong>
          </p>
          <div className="acoes">
            <Link className="btn" href="/conversa">
              {t.botaoHero}
            </Link>
            <Link className="link" href="/portfolio">
              {t.botaoSecundario}
            </Link>
          </div>
          <p className="nota">{t.nota}</p>
          <p className="hero-siga">
            <a href={instagram} target="_blank" rel="noopener noreferrer">
              <InstagramIcone /> {t.siga.curto} <b>@{marca.instagram}</b>
            </a>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcone /> {marca.whatsapp}
            </a>
          </p>
        </div>

        <div
          className="pecas"
          role="img"
          aria-label="Peças de campanha demonstrativas: um story de confeitaria e o Perfil no Google de uma barbearia, sobre a letra K impressa em ciano, magenta e amarelo"
        >
          <div className="k-grande" aria-hidden="true">
            <span className="k-c">K</span>
            <span className="k-m">K</span>
            <span className="k-y">K</span>
          </div>
          <span className="pecas-rotulo">{t.pecasRotulo}</span>
          <div className="story">
            <div className="story-barras">
              <i />
              <i />
              <i />
            </div>
            <small>Confeitaria do bairro</small>
            <strong>Bolo de pote saindo agora</strong>
            <span className="story-botao">Pedir no WhatsApp</span>
          </div>
          <div className="gcard">
            <b>Barbearia do bairro</b>
            <span>Barbearia, aberta até 20h</span>
            <div className="gcard-botoes">
              <i>WhatsApp</i>
              <i>Rota</i>
              <i>Site</i>
            </div>
          </div>
        </div>
      </div>
      <BarraDeCores />
    </section>
  );
}

function Precos() {
  return (
    <section className="secao largura" id="precos" aria-labelledby="t-precos">
      <div className="dividido">
        <div className="dividido-lado">
          <h2 id="t-precos" className="titulo-xl">
            {t.precos.titulo}
          </h2>
          <p className="apoio">{t.precos.texto}</p>
        </div>
        <div className="precos-caixa">
          <ul className="precos" aria-label={`Preços de entrada dos serviços da ${marca.nome}`}>
            {servicos.map((s) => (
              <li key={s.id} className={s.id === "site" ? "preco preco-site" : "preco"}>
                <div className="preco-topo">
                  <h3 className="preco-nome">{s.nome}</h3>
                  <p className="preco-valor">
                    <em>a partir de</em>
                    <span>
                      {formatarReais(s.aPartirDe)}
                      {s.unidade && <small> {s.unidade}</small>}
                    </span>
                  </p>
                </div>
                <p className="preco-inclui">{s.id === "site" ? s.inclui.split(" Planos:")[0] : s.inclui}</p>
                <p className="preco-prazo">{s.prazo === "mensal" ? "Todo mês" : `Pronto ${s.prazo.startsWith("no ") ? s.prazo : `em ${s.prazo}`}`}</p>
                {s.id === "site" && (
                  <ul className="planos-site" aria-label="Planos do site">
                    {formasSite.map((pl) => (
                      <li key={pl.id} className={pl.destaque ? "destaque" : ""}>
                        <span className="plano-nome">{pl.nome}</span>
                        <b>{pl.preco}</b>
                        <small>{pl.detalhe}</small>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="bom-saber">
            <p className="bom-saber-titulo">{t.precos.rodapeTitulo}</p>
            <ul>
              {t.precos.rodape.map((r) => (
                <li key={r.titulo}>
                  <span className="bom-saber-icone" aria-hidden="true">
                    <IconeBomSaber nome={r.icone} />
                  </span>
                  <span>
                    <b>{r.titulo}</b>
                    {r.texto}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function IconeBomSaber({ nome }: { nome: string }) {
  const p = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (nome) {
    case "pix":
      return (<svg {...p}><path d="M12 3 21 12 12 21 3 12z" /><path d="M8.5 12h7M12 8.5v7" /></svg>);
    case "cartao":
      return (<svg {...p}><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M2.5 10h19M6.5 15h4" /></svg>);
    case "ajuste":
      return (<svg {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>);
    case "foguete":
      return (<svg {...p}><path d="M5 19c1-3 3-5 6-6M14 4c3 0 6 3 6 6l-6 6-6-6 6-6z" /><circle cx="15" cy="9" r="1.5" /></svg>);
    default:
      return (<svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" /></svg>);
  }
}

function ComoFunciona({ duvidas }: { duvidas: { pergunta: string; resposta: string }[] }) {
  return (
    <section className="secao largura" aria-labelledby="t-como">
      <div className="dividido">
        <div className="dividido-lado">
          <h2 id="t-como" className="titulo-xl">
            {t.comoFunciona.titulo}
          </h2>
        </div>
        <ol className="passos">
          {t.comoFunciona.passos.map((p) => (
            <li key={p.titulo}>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="dividido">
        <div className="dividido-lado" />
        <p className="nota">{t.comoFunciona.nota}</p>
      </div>
      {duvidas.length > 0 && (
        <div className="dividido duvidas-bloco">
          <div className="dividido-lado">
            <h2 id="t-duvidas" className="titulo-lg">
              {t.duvidas.titulo}
            </h2>
          </div>
          <div className="duvidas">
            {duvidas.map((d) => (
              <details key={d.pergunta}>
                <summary>{d.pergunta}</summary>
                <p>{d.resposta}</p>
              </details>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function Siga() {
  return (
    <section className="secao largura" aria-labelledby="t-siga">
      <div className="siga">
        <RoboFundo className="siga-robo" />
        <div>
          <h2 id="t-siga" className="titulo-xl">
            {t.siga.titulo}
          </h2>
          <p className="apoio">{t.siga.texto}</p>
        </div>
        <div className="siga-acoes">
          <a className="btn" href={instagram} target="_blank" rel="noopener noreferrer">
            <InstagramIcone /> {t.siga.instagram}
          </a>
          <a className="btn btn-whats" href={whatsapp} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcone /> {t.siga.whatsapp}
          </a>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const duvidas = contexto.perguntasFrequentes.filter((p) => real(p.resposta));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: dadosEstruturados(duvidas) }} />
      <Topo />
      <main id="conteudo">
        <Hero />
        <Precos />
        <Campanhas />
        <Modelos />
        <ComoFunciona duvidas={duvidas} />
        <Siga />
        <Fechamento />
      </main>
      <Rodape />
    </>
  );
}
