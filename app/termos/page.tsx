import type { Metadata } from "next";
import Link from "next/link";
import { marca, planosSite, termos } from "@/content/site";
import { Topo } from "@/components/Marca";
import { Rodape } from "@/components/Rodape";

const descricao = `Regras da contratação de sites da ${marca.nome}: planos, pagamento, fidelidade, cancelamento, ajustes, domínio e responsabilidades.`;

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

const mensal = planosSite.find((p) => p.id === "mensal")!;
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
          ou assinar um plano, você confirma que leu e concorda com eles. Outros serviços (vídeo, logo, Google, edição e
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
            <strong>Mensal: {mensal.preco}.</strong> Assinatura cobrada todo mês no cartão de crédito, pelo Mercado
            Pago, com fidelidade de 12 meses contados da primeira cobrança.
          </li>
          <li>
            <strong>Anual: {anual.preco}.</strong> Pago de uma vez no Pix ou no cartão em até 3x, pelo Mercado Pago.
            Vale por 12 meses. Para continuar, a renovação é paga pelo valor vigente; avisamos por e-mail 15 dias antes
            do vencimento.
          </li>
          <li>
            <strong>Pagamento único: {unico.preco}.</strong> Pago de uma vez no Pix ou no cartão em até 3x, pelo
            Mercado Pago. Inclui a criação do site e 12 meses de hospedagem e ajustes. Depois disso, você escolhe entre
            manter o site com a gente no plano mensal ou anual vigente, ou receber os arquivos do site para hospedar
            onde quiser, sem custo.
          </li>
          <li>O site começa a ser feito depois que o pagamento ou a assinatura é aprovado pelo Mercado Pago.</li>
          <li>Os valores podem mudar para novas contratações. Durante a fidelidade ou o período já pago, o seu valor não muda.</li>
        </ul>

        <h2>3. Direito de arrependimento</h2>
        <p>
          Você pode desistir em até 7 dias corridos a partir da contratação, sem custo e sem precisar explicar o motivo,
          como garante o Código de Defesa do Consumidor (art. 49). Basta escrever para {marca.email} ou chamar no
          WhatsApp {marca.whatsapp}. Devolvemos o valor pago pelo mesmo meio de pagamento, e o site sai do ar.
        </p>

        <h2>4. Cancelamento e fidelidade do plano mensal</h2>
        <ul>
          <li>Depois dos 12 meses de fidelidade, o plano segue mês a mês e você cancela quando quiser, sem multa.</li>
          <li>
            Se cancelar antes de completar 12 meses (fora do prazo de arrependimento), é cobrada uma multa de 30% do
            valor das mensalidades que faltam para completar a fidelidade. Exemplo: cancelando no 4º mês, faltam 8
            mensalidades de {mensal.preco.replace("/mês", "")}, e a multa é de 30% delas.
          </li>
          <li>Cancelar a assinatura direto no Mercado Pago também conta como pedido de cancelamento.</li>
          <li>Com o plano cancelado, o site sai do ar no fim do período já pago.</li>
          <li>Os planos anual e único não têm devolução proporcional depois do prazo de arrependimento.</li>
        </ul>

        <h2>5. Atraso no pagamento</h2>
        <p>
          Se uma mensalidade não for paga, avisamos por e-mail ou WhatsApp. Com 15 dias de atraso, o site pode ser
          suspenso até a regularização. Com 60 dias de atraso, o plano é cancelado, com a multa do item 4 se ainda
          estiver na fidelidade. O mesmo vale para a renovação do plano anual não paga.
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
