// Linguagem visual da marca: elementos de prova de gráfica (marcas de corte e barra de cores).

export function MarcasDeCorte() {
  return (
    <>
      <span className="corte corte-se" aria-hidden="true" />
      <span className="corte corte-sd" aria-hidden="true" />
      <span className="corte corte-ie" aria-hidden="true" />
      <span className="corte corte-id" aria-hidden="true" />
    </>
  );
}

const PROCESSO = ["#00A3E0", "#D4006F", "#FFE100", "#141414", "#7FD1EF", "#E97FB7", "#FFF080", "#8A8A8A"];

export function BarraDeCores({ cores = PROCESSO, fina = false }: { cores?: string[]; fina?: boolean }) {
  return (
    <div className={fina ? "barra-cores barra-cores-fina" : "barra-cores"} aria-hidden="true">
      {cores.map((c, i) => (
        <i key={i} style={{ background: c }} />
      ))}
    </div>
  );
}

/** Cabeçalho padrão de seção: título à esquerda, texto de apoio à direita. */
export function CabecaSecao({
  id,
  titulo,
  texto,
  nivel = "h2",
}: {
  id: string;
  titulo: string;
  texto: string;
  nivel?: "h1" | "h2";
}) {
  const Titulo = nivel;
  return (
    <div className="cabeca-secao">
      <Titulo id={id} className="titulo-xl">
        {titulo}
      </Titulo>
      <p>{texto}</p>
    </div>
  );
}

/** Divisor entre seções: marca de registro de gráfica (mira) com as três cores da marca. */
export function Divisor({ escuro = false }: { escuro?: boolean }) {
  return (
    <div className={escuro ? "divisor divisor-escuro largura" : "divisor largura"} aria-hidden="true">
      <span className="divisor-linha" />
      <span className="divisor-mira">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="11" stroke="currentColor" strokeWidth="1.5" />
          <path d="M20 2v36M2 20h36" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <i className="c" />
        <i className="m" />
        <i className="y" />
      </span>
      <span className="divisor-linha" />
    </div>
  );
}
