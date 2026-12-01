import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/Reveal";
import { getSettings } from "@/lib/settings";
export const metadata = { title: "Sobre Nós — Imobiliária na Matola", description: "Empresa moçambicana sediada na Matola, dedicada à compra, venda e aluguer de imóveis.", alternates: { canonical: "/sobre-nos" } };
const VALUES = ["Confiança", "Transparência", "Profissionalismo", "Compromisso", "Integridade", "Inovação", "Proximidade"];
export default async function Sobre() {
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="Sobre Nós" title="Aproximar pessoas, propriedades e oportunidades." image="/images/fotos/entrega-chaves.jpg" />
      <section className="py-24 md:py-32"><div className="container-x grid gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div><p className="eyebrow">Quem somos</p><h2 className="mt-3 text-3xl font-bold md:text-5xl">Uma empresa moçambicana, sediada na Matola.</h2></div>
        <Reveal className="space-y-5 text-lg leading-relaxed text-ink/80">
          <p>Somos uma empresa moçambicana sediada na Matola, província de Maputo, dedicada à compra, venda e aluguer de imóveis.</p>
          <p>Acreditamos que encontrar um imóvel vai muito além de escolher um espaço. Representa uma decisão importante, uma nova oportunidade e o início de uma nova etapa de vida.</p>
          <p>A nossa proposta é aproximar pessoas, propriedades e oportunidades através de uma abordagem orientada pela transparência, profissionalismo e compreensão das necessidades de cada cliente.</p>
        </Reveal>
      </div></section>
      <section className="relative h-[60vh] min-h-[380px]"><Image src="/images/fotos/casal-casa-nova.jpg" alt="Arquitectura residencial (imagem ilustrativa)" fill sizes="100vw" unoptimized className="object-cover" /></section>
      <section className="py-24 md:py-32"><div className="container-x grid gap-px border border-line bg-line md:grid-cols-3">
        {[["Missão", s.mission], ["Visão", s.vision], ["Propósito", s.purpose]].map(([t, d]) => (
          <Reveal key={t} className="bg-white p-10"><p className="eyebrow">{t}</p><p className="mt-5 font-serif text-xl leading-relaxed">{d}</p></Reveal>
        ))}
      </div></section>
      <section className="bg-ink py-24 text-white md:py-32"><div className="container-x">
        <p className="eyebrow text-coral">Valores</p><h2 className="mt-3 text-3xl font-bold md:text-5xl">O que nos orienta.</h2>
        <ul className="mt-14 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, i) => <li key={v} className="bg-ink p-8"><span className="font-display text-sm text-coral">0{i + 1}</span><p className="mt-4 text-2xl font-semibold">{v}</p></li>)}
          <li className="flex items-center bg-brand p-8"><Link href="/contactos" className="text-lg font-semibold">Fale connosco →</Link></li>
        </ul>
      </div></section>
      <section className="py-24"><div className="container-x flex flex-wrap items-center justify-between gap-8">
        <h2 className="max-w-xl text-3xl font-bold">Pronto para dar o próximo passo?</h2>
        <div className="flex gap-3"><Link href="/imoveis" className="btn-primary">Explorar imóveis</Link><Link href="/vender" className="btn-outline">Vender o meu imóvel</Link></div>
      </div></section>
    </>
  );
}
