import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { exigirAdmin } from "@/lib/admin";
import { FormLink } from "./Form";

export const metadata: Metadata = { title: "Link de pagamento" };

export default function Links() {
  return (
    <main className="adm-conteudo">
      <div className="adm-cabeca">
        <h1>Link de pagamento</h1>
        <span className="prosp-atalho">
          <Link href="/admin" className="rotulo">← Contatos do site</Link>
        </span>
      </div>
      <p className="rotulo" style={{ maxWidth: 620, marginBottom: 20 }}>
        Gera um link do Mercado Pago para cobrar no cartão em até 12x, no Pix ou no boleto. Os juros do parcelamento ficam com o cliente; você recebe o total do link, menos a tarifa do Mercado Pago.
      </p>
      <Suspense fallback={<p className="rotulo">Carregando…</p>}>
        <Protegido />
      </Suspense>
    </main>
  );
}

async function Protegido() {
  await exigirAdmin();
  return <FormLink />;
}
