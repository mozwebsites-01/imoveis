import { PageHero, SectionHead } from "@/components/site/PageHero";
import { Catalog } from "@/components/property/Catalog";
import { Faq } from "@/components/site/Faq";
import { InquiryForm } from "@/components/forms/PublicForms";
import Link from "next/link";
import type { SearchParams } from "@/lib/search";

export const metadata = { title: "Casas e apartamentos para alugar na Matola e Maputo", description: "Aluguer de imóveis em Maputo e na Matola: casas para alugar, apartamentos mobilados, escritórios e lojas.", alternates: { canonical: "/alugar" } };
export default async function Alugar({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = { ...(await searchParams), tipo: "aluguer" };
  return (
    <>
      <PageHero eyebrow="Alugar" title="O espaço certo para o seu momento." text="Descubra propriedades para viver, trabalhar e desenvolver os seus projectos, de acordo com as suas necessidades e orçamento." image="/images/fotos/casal-casa-nova.jpg">
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/alugar?furnished=1" className="btn-ghost-light">Mobilados</Link><Link href="/alugar?disponibilidade=AVAILABLE" className="btn-ghost-light">Disponíveis agora</Link></div>
      </PageHero>
      <section className="py-20"><div className="container-x"><Catalog sp={sp} path="/alugar" lockTipo /></div></section>
      <section className="bg-paper py-24"><div className="container-x grid gap-14 lg:grid-cols-2">
        <div><SectionHead eyebrow="Condições de aluguer" title="Transparência desde o início." text="Caução, pagamentos antecipados e duração do contrato são definidos individualmente para cada imóvel e apresentados na respectiva página." />
          <ul className="mt-8 space-y-3 text-sm">{["Preços apresentados por mês, em meticais.", "Indicação clara de imóveis mobilados e não mobilados.", "Estado de disponibilidade actualizado pela equipa.", "Pedido de visita online, confirmado pela equipa."].map((x) => <li key={x} className="border-l-2 border-brand pl-4">{x}</li>)}</ul></div>
        <div><SectionHead eyebrow="Perguntas frequentes" title="Dúvidas comuns." />
          <div className="mt-8"><Faq items={[["Que valores são pedidos na entrada?", "Depende do imóvel. As condições de caução e pagamento antecipado constam da página de cada imóvel e são confirmadas pela equipa."], ["Qual a duração mínima do contrato?", "É definida por imóvel. Consulte as condições de aluguer de cada anúncio."], ["Como agendo uma visita?", "Na página do imóvel, escolha a data e o horário pretendidos. A visita fica pendente até confirmação."], ["A plataforma recebe pagamentos?", "Não. A plataforma serve para apresentação, contacto e acompanhamento. Não efectue pagamentos através de terceiros não identificados."]]} /></div></div>
      </div></section>
      <section className="py-24"><div className="container-x grid gap-14 lg:grid-cols-2">
        <SectionHead eyebrow="Pedido de procura" title="Diga-nos o que procura." text="Indique a zona, o orçamento mensal e o tipo de imóvel." />
        <div className="card p-8"><InquiryForm kind="SEARCH_REQUEST" defaultMessage="Procuro imóvel para alugar: " /></div>
      </div></section>
    </>
  );
}
