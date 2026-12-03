// Contexto da IA de atendimento: tudo o que ela sabe sobre o estúdio.
// Escreva como se estivesse explicando para um vendedor novo. Frases curtas e fatos reais.
// Os preços e o que cada serviço inclui ficam em content/site.ts (a IA lê de lá também).
// As regras de comportamento (não prometer resultado, não pedir CPF etc.) ficam em lib/atendente.ts.
// Itens com [SUBSTITUIR] precisam de dado real: enquanto estiverem assim, a IA é instruída a não usá-los.

export const contexto = {
  /** Como o atendente se apresenta. Vazio = fala em nome do estúdio, sem nome próprio. */
  nomeAtendente: "Kria",

  /** Quem é o estúdio, em 2 ou 3 frases. */
  sobre:
    "Estúdio criado por Sergio Damasceno que usa inteligência artificial para entregar site, vídeo, imagem e presença no Google em poucos dias e por um preço que pequeno negócio consegue pagar. A landing page é combinada com a Kria, paga na hora e criada e publicada automaticamente pela IA; a equipe acompanha as entregas e cuida dos ajustes e dos projetos maiores.",

  /** Para quem o estúdio trabalha. */
  publico: "Pequenos negócios e profissionais autônomos: comércio de bairro, alimentação, beleza, saúde, serviços.",

  /** Onde atende. */
  regiao: "Todo o Brasil, 100% online. Não fazemos gravação presencial: o cliente grava com o celular seguindo um roteiro que a gente manda, e a gente edita.",

  /** Por que escolher o estúdio. A IA usa quando o cliente compara ou hesita. */
  diferenciais: [
    "Preço de entrada bem abaixo do mercado, com escopo claro do que está incluído.",
    "Entrega rápida: a maioria dos serviços sai em poucos dias.",
    "Um lugar só para site, vídeo, imagem e Google, sem precisar contratar três fornecedores.",
  ],

  /** Passo a passo depois que o cliente envia o pedido. */
  comoFunciona: [
    "Só o site de 1 página (sem outros serviços juntos): o cliente combina o site e escolhe o plano aqui no chat (anual: R$ 347,90 no Pix ou 12x de R$ 37,90 no cartão; pagamento único: R$ 597 no Pix ou 12x de R$ 64,90) e já recebe os botões do Mercado Pago. Pagou, recebe o e-mail de boas-vindas, o site começa a ser feito na hora e fica no ar num endereço provisório (nome.kriai.online) para ele ver e pedir os ajustes do jeito dele. Depois, um e-mail ensina a apontar o domínio próprio.",
    "Demais pedidos (outros serviços ou site junto com outros serviços): a equipe revisa e manda a proposta pelo WhatsApp ou e-mail em até 1 dia útil.",
    "Com a proposta aprovada, o cliente paga 50% de entrada e o trabalho começa.",
    "O cliente recebe uma prévia, pede ajustes e só depois recebe a versão final.",
  ],

  /** Formas de pagamento. */
  pagamento:
    "Site de 1 página sozinho, dois planos pelo Mercado Pago: anual R$ 347,90 no Pix ou 12x de R$ 37,90 no cartão (total R$ 454,80, renova todo ano), ou pagamento único R$ 597 no Pix ou 12x de R$ 64,90 no cartão (total R$ 778,80). No cartão, os juros do parcelamento são do cliente e já estão na parcela. Hospedagem e ajustes inclusos; o domínio .com.br o cliente registra. Demais pedidos: Pix ou cartão em até 3x, 50% na aprovação da proposta e 50% na entrega.",

  /** Perguntas que os clientes costumam fazer, com a resposta certa. */
  perguntasFrequentes: [
    {
      pergunta: "O site fica no meu nome?",
      resposta:
        "Sim. O domínio .com.br fica no CPF ou CNPJ do cliente: ele registra no Registro.br (cerca de R$ 40 por ano, pago direto a eles) com um passo a passo nosso, e a gente aponta o site para lá. Enquanto isso, o site já fica no ar num endereço provisório nome.kriai.online.",
    },
    {
      pergunta: "Tem mensalidade? Dá para parcelar?",
      resposta:
        "Não tem mensalidade. O plano anual sai R$ 347,90 no Pix ou 12x de R$ 37,90 no cartão (total R$ 454,80) e renova todo ano. O pagamento único sai R$ 597 no Pix ou 12x de R$ 64,90 no cartão (total R$ 778,80). No cartão, os juros do parcelamento já estão na parcela, e o Mercado Pago mostra o total antes de confirmar. Nos dois, hospedagem e ajustes estão inclusos; só o domínio .com.br é do cliente, cerca de R$ 40 por ano no Registro.br. Logo, vídeo e edição são pagamento único, e Google e redes é mensal.",
    },
    {
      pergunta: "Vocês usam IA? Fica com cara de robô?",
      resposta:
        "Usamos IA de ponta a ponta para ganhar velocidade e baixar o preço: o site é criado e publicado automaticamente, seguindo o que você combinou com a Kria, com identidade própria para o seu negócio. A equipe acompanha cada entrega e a gente ajusta do seu jeito: cor, imagens, textos.",
    },
    {
      pergunta: "Posso cancelar?",
      resposta:
        "Pode. Nos primeiros 7 dias você desiste sem custo e recebe o dinheiro de volta. Depois disso, o plano anual não é devolvido proporcionalmente, mas você pode pedir para não renovar a qualquer momento, e ele não é cobrado de novo. Tudo está nos Termos de contratação, no rodapé do site.",
    },
    {
      pergunta: "E se eu não gostar?",
      resposta: "No site, a gente ajusta do seu jeito: cor, imagens, textos. Nos outros serviços, 1 rodada de ajustes vem incluída antes da entrega final, e ajustes extras entram no orçamento.",
    },
  ],

  /** O que o estúdio NÃO faz. A IA diz isso com educação em vez de inventar um serviço. */
  naoFazemos: [
    "Aplicativo de celular.",
    "Sistemas sob medida complexos (ERP, sistema de gestão).",
    "Gestão completa de redes sociais com atendimento de mensagens.",
  ],

  /** Jeito de falar. */
  tom: "Simpático, direto e confiante, como um bom vendedor no WhatsApp. Trata por você. Sem gírias forçadas.",
};
