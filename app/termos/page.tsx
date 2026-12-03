import type { Metadata } from "next";
import Link from "next/link";
import { formatarReais, marca, planosSite, termos } from "@/content/site";
import { Topo } from "@/components/Marca";
import { Rodape } from "@/components/Rodape";

const descricao = `Regras da contratação de sites da ${marca.nome}: planos, pagamento à vista ou parcelado, renovação, cancelamento, ajustes, domínio e responsabilidades.`;

export const metadata: Metadata = {
  title: "Termos de contratação",
  description: descricao,
  alternates: { canonical: "/termos" },
  openGraph: {
    title: "Termos de contratação",
    description: descricao,
    url: "/termos",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
    siteName: "Kriai",
    locale: "pt_BR",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Termos de contratação", description: descricao },
};

const anual = planosSite.find((p) => p.id === "anual")!;
const unico = planosSite.find((p) => p.id === "unico")!;

// [SUBSTITUIR] Revise este texto com um advogado. Faltam o CNPJ (ou CPF) e o endereço do responsável,
// exigidos pelo Decreto 7.962/2013 para quem vende pela internet: preencha marca.cnpj em content/site.ts.
export default function Termos() {
  return (
    <>
      <Topo />
      <main className="politica">
        <p>
          <Link href="/">Voltar ao início</Link>
        </p>
        <h1>Termos de contratação</h1>
        <p className="rotulo">Versão {termos.versao}</p>

        <p>
          Estes termos valem para a contratação do site de 1 página da {marca.nome}
          {marca.cnpj ? `, CNPJ ${marca.cnpj}` : ""}, com atendimento 100% online a partir de {marca.cidade}. Ao pagar
          um plano, você confirma que leu e concorda com eles. Outros serviços (vídeo, logo, Google, edição e
          sites maiores) seguem a proposta enviada pela equipe.
        </p>

        <h2>1. O que está incluído</h2>
        <ul>
          <li>Site de 1 página com botão de WhatsApp, formulário e versão para celular, feito a partir do que você combinou no atendimento.</li>
          <li>Hospedagem do site enquanto o plano estiver em dia, com endereço provisório no formato seunegocio.kriai.online.</li>
          <li>
            Ajustes do seu jeito: cor, imagens e textos dentro da estrutura combinada. Atendemos até 4 pedidos de ajuste
            por mês, cada um com quantas mudanças você quiser, em até 2 dias úteis. Páginas novas, loja virtual,
            agendamento online ou mudança de estrutura recebem orçamento à parte.
          </li>
        </ul>

        <h2>2. Planos e pagamento</h2>
        <ul>
          <li>
            <strong>Anual: {formatarReais(anual.valor)} no Pix, à vista, ou 12x de {formatarReais(anual.parcela)} no cartão de crédito
            (total {formatarReais(anual.totalCartao)}).</strong> Vale por 12 meses a partir da aprovação do pagamento. Para continuar, a
            renovação é paga pelo valor vigente; avisamos por e-mail 15 dias antes do vencimento.
          </li>
          <li>
            <strong>Pagamento único: {formatarReais(unico.valor)} no Pix, à vista, ou 12x de {formatarReais(unico.parcela)} no cartão de
            crédito (total {formatarReais(unico.totalCartao)}).</strong> Inclui a criação do site e 12 meses de hospedagem e ajustes.
            Depois disso, você escolhe entre manter o site com a gente no plano anual vigente ou receber os arquivos do site
            para hospedar onde quiser, sem custo.
          </li>
          <li>
            Os pagamentos são feitos pelo Mercado Pago. No Pix, o valor é à vista. No cartão, o parcelamento em até 12x tem
            juros, pagos por você, e o Mercado Pago mostra o valor de cada parcela, a taxa de juros e o total antes de você
            confirmar. Os valores em 12x acima já incluem esses juros e podem variar alguns centavos conforme a tabela do
            Mercado Pago no dia; vale sempre o que aparecer no checkout. Parcelando em menos vezes, o total fica menor.
          </li>
          <li>
            O valor do plano é cobrado de uma vez: no cartão, as parcelas são lançadas na fatura do seu cartão pela
            administradora, e não por nós. Não há mensalidade nem fidelidade.
          </li>
          <li>O site começa a ser feito depois que o pagamento é aprovado pelo Mercado Pago.</li>
          <li>Os valores podem mudar para novas contratações. Durante o período já pago, o seu valor não muda.</li>
          <li>
            Quem contratou o antigo plano mensal continua com as regras da versão dos termos aceita na contratação até o
            fim da fidelidade, e pode migrar para o plano anual quando quiser.
          </li>
        </ul>

        <h2>3. Direito de arrependimento</h2>
        <p>
          Você pode desistir em até 7 dias corridos a partir da contratação, sem custo e sem precisar explicar o motivo,
          como garante o Código de Defesa do Consumidor (art. 49). Basta escrever para {marca.email} ou chamar no
          WhatsApp {marca.whatsapp}. Devolvemos o valor pago pelo mesmo meio de pagamento, e o site sai do ar.
        </p>

        <h2>4. Cancelamento e renovação</h2>
        <ul>
          <li>
            Depois do prazo de arrependimento, o valor do período já pago não é devolvido proporcionalmente, porque o site
            foi criado e a hospedagem do período foi reservada para você. O site continua no ar até o fim do período pago.
          </li>
          <li>
            Você pode pedir para não renovar o plano anual a qualquer momento, por e-mail ou WhatsApp. Sem renovação, o site
            sai do ar no fim do período pago, e você pode pedir os arquivos do site antes disso.
          </li>
          <li>
            Se você contestar a compra com a administradora do cartão (chargeback) fora do prazo de arrependimento, o site
            pode ser suspenso até a situação ser resolvida.
          </li>
        </ul>

        <h2>5. Renovação não paga</h2>
        <p>
          Se a renovação do plano anual não for paga até o vencimento, avisamos por e-mail ou WhatsApp. Com 15 dias de
          atraso, o site pode ser suspenso até o pagamento. Com 60 dias, o plano é encerrado e o site sai do ar, sem
          nenhuma cobrança adicional.
        </p>

        <h2>6. Domínio</h2>
        <p>
          O domínio próprio (ex.: seunegocio.com.br) é registrado e pago por você, no seu CPF ou CNPJ, no Registro.br
          ou onde preferir, e fica sempre no seu nome. A {marca.nome} só aponta o site para ele, seguindo os dados que
          você passar. A renovação do domínio é responsabilidade sua.
        </p>

        <h2>7. Conteúdo e responsabilidades</h2>
        <ul>
          <li>
            Você é responsável pelas informações do seu negócio (preços, horários, endereço, serviços) e garante que tem
            o direito de usar os textos, fotos, logos e marcas que enviar.
          </li>
          <li>
            Imagens e textos criados por nós para o site podem ser usados por você enquanto o site existir, inclusive
            depois, se receber os arquivos.
          </li>
          <li>
            Não publicamos conteúdo ilegal, enganoso, ofensivo ou que viole direitos de terceiros. Se isso acontecer,
            podemos tirar o site do ar e cancelar o plano.
          </li>
          <li>
            O site é hospedado em provedores de nuvem de terceiros. Trabalhamos para que fique no ar o tempo todo, mas
            não garantimos funcionamento sem nenhuma interrupção.
          </li>
          <li>
            Não prometemos resultados de vendas, de clientes ou de posição no Google. Entregamos o site combinado e a
            manutenção descrita aqui.
          </li>
          <li>
            Fora os casos previstos em lei, a responsabilidade da {marca.nome} fica limitada ao valor pago por você nos
            últimos 12 meses.
          </li>
        </ul>

        <h2>8. Seus dados</h2>
        <p>
          Tratamos seus dados como explicado na <Link href="/privacidade">política de privacidade</Link>. Os pagamentos
          são feitos no Mercado Pago: não vemos nem guardamos os dados do seu cartão.
        </p>

        <h2>9. Mudanças nestes termos</h2>
        <p>
          Podemos atualizar estes termos. Mudanças que afetem o seu plano são avisadas por e-mail com 30 dias de
          antecedência, e você pode cancelar sem multa se não concordar. A versão que vale para você é a vigente na data
          da sua contratação.
        </p>

        <h2>10. Contato e foro</h2>
        <p>
          Dúvidas, ajustes e cancelamento: {marca.email} ou WhatsApp {marca.whatsapp}. Se você contratou como consumidor,
          o foro é o da sua cidade. Para empresas, fica eleito o foro de {marca.cidade}.
        </p>
      </main>
      <Rodape />
    </>
  );
}
