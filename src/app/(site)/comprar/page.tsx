import Link from "next/link";
import { PageHero, SectionHead } from "@/components/site/PageHero";
import { Catalog } from "@/components/property/Catalog";
import { Faq } from "@/components/site/Faq";
import { InquiryForm } from "@/components/forms/PublicForms";
import { db } from "@/lib/db";
import type { SearchParams } from "@/lib/search";

export const metadata = { title: "Comprar casa na Matola e em Maputo", description: "Casas à venda na Matola, apartamentos em Maputo, terrenos e espaços comerciais. Explore imóveis à venda em Moçambique.", alternates: { canonical: "/comprar" } };
export default async function Comprar({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = { ...(await searchParams), tipo: "venda" };
  const cats = await db.propertyCategory.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <PageHero eyebrow="Comprar" title="Encontre o espaço para a sua próxima história." text="Explore oportunidades imobiliárias adequadas aos seus objectivos, seja para habitação, actividade comercial ou investimento." />
      <section className="py-20"><div className="container-x">
        <div className="mb-10 flex flex-wrap gap-2">{cats.map((c) => <Link key={c.id} href={`/comprar?categoria=${c.slug}`} className="border border-line px-4 py-2 text-sm hover:border-ink">{c.name}</Link>)}</div>
        <Catalog sp={sp} path="/comprar" lockTipo />
      </div></section>
      <section className="bg-paper py-24"><div className="container-x grid gap-14 lg:grid-cols-2">
        <div><SectionHead eyebrow="Guia de compra" title="Comprar com confiança." />
          <ol className="mt-8 space-y-6">{[["Defina objectivos e orçamento", "Clarifique o tipo de imóvel, a zona e o valor que pretende investir."], ["Pesquise e compare", "Use os filtros, os favoritos e o comparador para avaliar alternativas."], ["Visite e esclareça", "Agende visitas e peça toda a informação relevante sobre o imóvel."], ["Verifique a documentação", "Confirme a situação documental com o apoio de profissionais qualificados."], ["Negocie e formalize", "Acompanhamos a negociação com transparência até à formalização."]].map(([t, d], i) => (
            <li key={t} className="flex gap-5"><span className="font-display text-2xl font-extrabold text-brand">0{i + 1}</span><div><h3 className="font-semibold">{t}</h3><p className="text-sm text-muted">{d}</p></div></li>))}</ol></div>
        <div><SectionHead eyebrow="Perguntas frequentes" title="Dúvidas comuns." />
          <div className="mt-8"><Faq items={[["Preciso de criar conta?", "Não. Os pedidos de informação, visitas e propostas são enviados directamente, sem registo."], ["Os preços são negociáveis?", "Cada imóvel tem condições próprias. Contacte-nos para conhecer as condições do imóvel que lhe interessa."], ["Posso apresentar uma proposta?", "Sim. Na página de cada imóvel à venda pode enviar uma proposta, que será analisada sem compromisso de aceitação."], ["E se não encontrar o que procuro?", "Envie um pedido personalizado de procura e a nossa equipa contacta-o com opções adequadas."]]} /></div></div>
      </div></section>
      <section id="pedido" className="py-24"><div className="container-x grid gap-14 lg:grid-cols-2">
        <SectionHead eyebrow="Pedido personalizado" title="Não encontrou o imóvel certo?" text="Diga-nos o que procura. Iremos contactá-lo quando surgirem opções adequadas." />
        <div className="card p-8"><InquiryForm kind="SEARCH_REQUEST" /></div>
      </div></section>
    </>
  );
}
