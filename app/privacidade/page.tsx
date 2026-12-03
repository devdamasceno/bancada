import type { Metadata } from "next";
import Link from "next/link";
import { marca, privacidade, secaoDados } from "@/content/site";
import { BotaoPreferencias } from "@/components/BotaoPreferencias";
import { Topo } from "@/components/Marca";
import { Rodape } from "@/components/Rodape";

export const metadata: Metadata = {
  title: "Política de privacidade e cookies",
  description: `Como ${marca.nome} coleta, usa e guarda seus dados.`,
  alternates: { canonical: "/privacidade" },
  openGraph: {
    title: "Privacidade e cookies",
    description: `Como ${marca.nome} coleta, usa e guarda seus dados.`,
    url: "/privacidade",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
    siteName: "Kriai",
    locale: "pt_BR",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Privacidade e cookies", description: `Como ${marca.nome} coleta, usa e guarda seus dados.` },
};

// [SUBSTITUIR] Revise este texto com um advogado. Faltam o CNPJ (ou CPF) e o endereço do controlador:
// preencha marca.cnpj em content/site.ts.
export default function Privacidade() {
  return (
    <>
      <Topo />
      <main className="politica">
        <p>
          <Link href="/">Voltar ao início</Link>
        </p>
        <h1>Política de privacidade e cookies</h1>
        <p className="rotulo">Versão {privacidade.versao}</p>

        <p>
          Esta política explica quais dados pessoais a {marca.nome} coleta, para quê, com quem compartilha, por quanto
          tempo guarda e como você exerce seus direitos, de acordo com a Lei Geral de Proteção de Dados (LGPD, Lei
          13.709/2018). Ela vale para o site {marca.dominio}, o atendimento, os pedidos e os sites que criamos e
          hospedamos para nossos clientes.
        </p>

        <h2>1. Quem cuida dos seus dados</h2>
        <p>
          O controlador dos dados é a {marca.nome}
          {marca.cnpj ? `, CNPJ ${marca.cnpj}` : ""}, com atendimento online a partir de {marca.cidade}. Para qualquer
          assunto sobre seus dados, inclusive falar com o encarregado (DPO), escreva para {marca.email}.
        </p>

        <h2>2. O que coletamos</h2>
        <ul>
          {secaoDados.guardamos.map((t) => (
            <li key={t}>{t}</li>
          ))}
          <li>
            Se você contratar: dados do pedido, plano escolhido, situação do pagamento e o domínio do site. Os dados do
            cartão ficam só com o Mercado Pago; nós não vemos nem guardamos.
          </li>
          <li>Os textos, fotos e informações que você nos envia para montar o seu site.</li>
        </ul>

        <h2>3. Para que usamos e com qual base legal</h2>
        <ul>
          <li>
            <strong>Atender e preparar o orçamento</strong>: a conversa e a ficha, inclusive quando você não chega a
            enviar o pedido. Base legal: procedimentos preliminares a um contrato, a seu pedido, e legítimo interesse.
          </li>
          <li>
            <strong>Executar o contrato</strong>: criar, publicar, hospedar e ajustar o seu site, cobrar o plano e
            falar com você sobre o pedido. Base legal: execução de contrato.
          </li>
          <li>
            <strong>Cumprir obrigações legais</strong>: guardar registros de pagamento e de contratação. Base legal:
            cumprimento de obrigação legal e exercício regular de direitos.
          </li>
          <li>
            <strong>Ofertas e novidades</strong>: só se você marcar essa opção. Base legal: consentimento, que você pode
            retirar quando quiser.
          </li>
          <li>
            <strong>Melhorar o site</strong>: páginas vistas e origem da visita, só com a sua permissão de análise. Base
            legal: consentimento.
          </li>
          <li>
            <strong>Prospecção de clientes</strong>: usamos dados públicos de perfis de empresas no Google (nome do
            negócio, telefone, endereço e avaliações) para oferecer nossos serviços por WhatsApp. Base legal: legítimo
            interesse. Se não quiser mais receber contato, responda pedindo e removemos seus dados da lista.
          </li>
        </ul>

        <h2>4. Com quem compartilhamos</h2>
        <p>Só com os serviços que fazem o nosso trabalho funcionar, cada um com o mínimo necessário:</p>
        <ul>
          <li>
            <strong>Anthropic</strong> (inteligência artificial Claude): recebe as mensagens do atendimento para gerar
            as respostas e o conteúdo do site.
          </li>
          <li>
            <strong>Supabase</strong>: guarda conversas, pedidos e cadastros, em servidor no Brasil (São Paulo).
          </li>
          <li>
            <strong>Vercel</strong>: hospeda o nosso site e os sites dos clientes.
          </li>
          <li>
            <strong>Mercado Pago</strong>: processa os pagamentos (Pix e cartão).
          </li>
          <li>
            <strong>Resend</strong>: envia os e-mails do pedido e do site no ar.
          </li>
          <li>
            <strong>Google</strong>: fonte dos dados públicos de empresas usados na prospecção.
          </li>
        </ul>
        <p>
          Alguns desses serviços ficam fora do Brasil. Nesses casos, a transferência acontece para executar o
          contrato ou o atendimento que você pediu, com fornecedores que seguem padrões de segurança reconhecidos. Também
          podemos compartilhar dados quando a lei ou uma autoridade exigir.
        </p>

        <h2>5. O que não fazemos</h2>
        <ul>
          {secaoDados.naoGuardamos.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <h2>6. Cookies e armazenamento no navegador</h2>
        <ul>
          <li>
            <strong>kriai_consent</strong>: guarda sua escolha de cookies por 1 ano. Necessário.
          </li>
          <li>
            <strong>kriai_conversa</strong>: código da sua conversa. Enquanto a aba estiver aberta, é necessário. Com
            permissão de personalização, fica guardado para você continuar em outra visita.
          </li>
          <li>
            <strong>kriai_vid</strong>: identificador anônimo deste navegador por 1 ano. Só com permissão de análise.
          </li>
        </ul>
        <BotaoPreferencias rotulo="Mudar preferências de cookies" />

        <h2>7. Por quanto tempo guardamos</h2>
        <ul>
          <li>Conversas e pedidos que não viraram contratação: até 2 anos depois do último contato.</li>
          <li>
            Dados de clientes: enquanto o plano estiver ativo e por mais 5 anos depois do fim, pelo prazo que a lei dá
            para cobranças e reclamações.
          </li>
          <li>Dados de análise: até 12 meses.</li>
          <li>Dados de prospecção: até 2 anos, ou antes, se você pedir para sair da lista.</li>
        </ul>
        <p>Depois desses prazos, os dados são apagados ou tornados anônimos.</p>

        <h2>8. Seus direitos</h2>
        <p>
          Você pode pedir, a qualquer momento: confirmação de que tratamos seus dados, acesso, correção, anonimização ou
          exclusão de dados desnecessários, portabilidade, informação sobre com quem compartilhamos, e retirar o
          consentimento. Escreva para {marca.email}. Respondemos em até 15 dias. Se não ficar satisfeito, você também
          pode procurar a Autoridade Nacional de Proteção de Dados (ANPD).
        </p>

        <h2>9. Segurança</h2>
        <p>
          Usamos conexão criptografada (HTTPS), acesso restrito aos dados e fornecedores com padrões de segurança
          reconhecidos. Se acontecer um incidente que possa trazer risco a você, avisamos e comunicamos a ANPD, como
          a lei manda.
        </p>

        <h2>10. Sites dos nossos clientes</h2>
        <p>
          Nos sites que criamos para clientes, quem decide o que fazer com os contatos recebidos (por exemplo, pelo
          WhatsApp) é o próprio cliente, dono do negócio. A {marca.nome} só hospeda e mantém o site.
        </p>

        <h2>11. Mudanças nesta política</h2>
        <p>
          Podemos atualizar esta política. A versão e a data ficam no topo da página, e mudanças importantes são
          avisadas a quem é cliente. Veja também os <Link href="/termos">Termos de contratação</Link>.
        </p>
      </main>
      <Rodape />
    </>
  );
}
