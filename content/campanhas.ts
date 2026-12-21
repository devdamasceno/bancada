// Campanhas reais da Kriai, exibidas em "Em cartaz" (página inicial e /portfolio).
// Itens com [SUBSTITUIR] precisam de dado real antes de publicar.

export type Campanha = {
  id: string;
  titulo: string;
  cliente: string;
  objetivo: string;
  pecas: string;
  /** Endereço da página no ar. null esconde o link. */
  link: string | null;
  rotuloLink: string;
  miniatura: "joao-bala" | "personal";
  /** Captura real da página. Quando existe, substitui a miniatura desenhada. */
  imagem?: { src: string; alt: string; largura: number; altura: number };
  /** Cores da marca do cliente, mostradas na barra de cores da prova. */
  cores: string[];
  /** true mostra o aviso de miniatura ilustrativa. */
  ilustrativa?: boolean;
  /** Caso em destaque: ocupa a largura toda, com selo, chamada e pilares. */
  destaque?: {
    selo: string;
    chamada: string;
    pilares: { titulo: string; texto: string }[];
  };
};

export const campanhas: Campanha[] = [
  {
    id: "jogo-marcado",
    titulo: "Jogo Marcado",
    cliente: "Jogo Marcado, plataforma para clubes e quadras de society, areia, padel e tênis",
    objetivo: "Encher a agenda das quadras e juntar gente para jogar, com o clube acompanhando cada jogador.",
    pecas: "Plataforma web completa: site de vendas, app do jogador, painel do clube, planos e pagamento pelo Mercado Pago.",
    link: "https://www.jogomarcado.com.br",
    rotuloLink: "Conhecer o Jogo Marcado",
    miniatura: "personal",
    imagem: {
      src: "/campanhas/jogo-marcado.jpg",
      alt: "Página do Jogo Marcado: título Reserve a quadra. Chame a galera., ao lado da foto aérea de uma quadra de society e outra de areia",
      largura: 1440,
      altura: 900,
    },
    cores: ["#90D103", "#0E1D2D", "#F6F8FB", "#FFFFFF"],
    destaque: {
      selo: "Destaque · plataforma criada pela Kriai",
      chamada: "Reservar quadra, fechar o time e cuidar de quem joga, tudo no mesmo lugar.",
      pilares: [
        {
          titulo: "Jogo aberto",
          texto: "Faltou gente? O jogador abre o jogo e outros pedem para entrar. Quem joga conhece gente nova.",
        },
        {
          titulo: "Agendamento",
          texto: "Só aparece horário livre, com o preço. O jogador entra pelo link ou QR code do clube e reserva pelo celular.",
        },
        {
          titulo: "CRM do clube",
          texto: "O dono vê cada jogador, quanto joga e quem sumiu, e chama de volta pelo WhatsApp.",
        },
      ],
    },
  },
  {
    id: "rafa-duarte",
    titulo: "Rafa Duarte",
    cliente: "Rafa Duarte, personal trainer em Juiz de Fora e online",
    objetivo: "Transformar seguidor do Instagram em aluno com avaliação marcada.",
    pecas: "Landing page com método, modalidades, planos e agendamento que chega pronto no WhatsApp.",
    link: "https://personal.kriai.online",
    rotuloLink: "Ver a página do Rafa",
    miniatura: "personal",
    imagem: {
      src: "/campanhas/rafa-duarte.jpg",
      alt: "Página do personal Rafa Duarte: título Treino sério, resultado de verdade, ao lado da foto dele de braços cruzados",
      largura: 1440,
      altura: 900,
    },
    cores: ["#FF4D1A", "#0B0B0B", "#262626", "#F2F2F2"],
  },
];
