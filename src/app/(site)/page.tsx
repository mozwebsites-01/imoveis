import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowDown, Home, KeyRound, HandCoins, ShieldCheck, Eye, Briefcase, Users, Sparkles, MapPinned, Check } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { cardInclude, toCard } from "@/lib/search";
import { HeroSearch } from "@/components/property/HeroSearch";
import { FeaturedTabs } from "@/components/property/FeaturedTabs";
import { Reveal } from "@/components/Reveal";
import { HeroTitle } from "@/components/site/HeroTitle";
import { SectionHead } from "@/components/site/PageHero";

export const revalidate = 300;
const LIVE = { published: true, status: { notIn: ["DRAFT", "ARCHIVED"] } };

export default async function HomePage() {
  const [s, categories, locations, featured, testimonials, catCounts, locCounts] = await Promise.all([
    getSettings(),
    db.propertyCategory.findMany({ where: { parentId: null }, orderBy: { order: "asc" } }),
    db.propertyLocation.findMany({ where: { featured: true }, orderBy: { order: "asc" } }),
    db.property.findMany({ where: { ...LIVE, featured: true }, include: cardInclude, orderBy: { createdAt: "desc" }, take: 9 }),
    db.testimonial.findMany({ where: { approved: true }, take: 6 }),
    db.property.groupBy({ by: ["categoryId"], where: LIVE, _count: true }),
    db.property.groupBy({ by: ["locationId"], where: LIVE, _count: true }),
  ]);
  const cc = Object.fromEntries(catCounts.map((c) => [c.categoryId, c._count]));
  const lc = Object.fromEntries(locCounts.map((c) => [c.locationId, c._count]));

  return (
    <>
      {/* A. Hero */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-white">
        <Image src={s.heroImage} alt="Arquitectura residencial contemporânea (imagem ilustrativa)" fill priority sizes="100vw" unoptimized={s.heroImage.endsWith(".svg")} className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/35 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-black/50" />
        <div className="container-x flex flex-1 flex-col justify-center pb-48 pt-36 lg:pb-56">
          <HeroTitle eyebrow={s.heroEyebrow} title={s.heroTitle} text={s.heroText} />
        </div>
        <a href="#pesquisa" className="absolute bottom-[240px] right-8 hidden flex-col items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-white/70 lg:flex" aria-label="Descer">
          <span className="[writing-mode:vertical-rl]">Scroll</span><ArrowDown className="size-4 animate-bounce" />
        </a>
      </section>

      {/* B. Pesquisa avançada sobreposta */}
      <section id="pesquisa" className="relative z-10 -mt-40 lg:-mt-44">
        <div className="container-x"><HeroSearch categories={categories} locations={locations} /></div>
      </section>

      {/* C. Serviços */}
      <section className="py-24 md:py-32">
        <div className="container-x">
          <SectionHead eyebrow="O que fazemos" title="Soluções para cada etapa do seu percurso imobiliário." />
          <div className="mt-14 grid gap-px border border-line bg-line md:grid-cols-3">
            {[[Home, "Comprar", "Encontre o imóvel certo para viver, trabalhar ou investir.", "/comprar"],
              [KeyRound, "Alugar", "Descubra espaços adequados ao seu estilo de vida e às suas necessidades.", "/alugar"],
              [HandCoins, "Vender", "Apresente-nos a sua propriedade e explore novas oportunidades imobiliárias.", "/vender"]].map(([I, t, d, h], i) => {
              const Icon = I as typeof Home;
              return (
                <Reveal key={t as string} delay={i * 0.08} className="bg-white">
                  <Link href={h as string} className="group flex h-full flex-col p-10 transition-colors hover:bg-paper">
                    <Icon className="size-8 stroke-[1.25] text-brand" />
                    <h3 className="mt-8 text-2xl font-semibold">{t as string}</h3>
                    <p className="mt-3 text-muted">{d as string}</p>
                    <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold">Saber mais <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. Sobre */}
      <section className="bg-paper py-24 md:py-32">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Sobre nós</p>
            <h2 className="mt-3 text-3xl font-bold uppercase leading-tight md:text-[42px]">Mais do que imóveis. Novas possibilidades.</h2>
            <p className="mt-6 leading-relaxed text-ink/75">{s.aboutText}</p>
            <p className="mt-4 leading-relaxed text-ink/75">A nossa abordagem valoriza a confiança, a transparência e a proximidade com o cliente.</p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {["Profissionalismo", "Transparência", "Conhecimento do contexto local", "Atendimento personalizado"].map((x) => (
                <li key={x} className="flex items-center gap-3 text-sm font-medium"><span className="grid size-6 place-items-center bg-blush/50 text-brand"><Check className="size-3.5" /></span>{x}</li>
              ))}
            </ul>
            <Link href="/sobre-nos" className="btn-primary mt-10">Conheça a nossa empresa</Link>
          </Reveal>
          <Reveal delay={0.1} className="relative aspect-[4/5] lg:aspect-[5/6]">
            <Image src="/images/fotos/entrega-chaves.jpg" alt="Arquitectura contemporânea (imagem ilustrativa)" fill sizes="(max-width:1024px) 100vw, 50vw" unoptimized className="object-cover" />
            <p className="absolute -bottom-6 -left-6 hidden bg-brand px-8 py-6 font-serif text-xl italic text-white md:block">{s.slogan}</p>
          </Reveal>
        </div>
      </section>

      {/* E. Destaques */}
      {featured.length > 0 && (
        <section className="py-24 md:py-32">
          <div className="container-x">
            <FeaturedTabs items={featured.map(toCard)} />
          </div>
        </section>
      )}

      {/* F. Categorias */}
      <section className="bg-paper py-24 md:py-32">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead eyebrow="Explore por categoria" title="O espaço certo para cada objectivo." />
            <Link href="/imoveis" className="btn-outline">Ver todos os imóveis</Link>
          </div>
          <div className="mt-14 grid grid-cols-2 gap-3 md:grid-cols-4">
            {categories.map((c, i) => (
              <Reveal key={c.id} delay={(i % 4) * 0.05}>
                <Link href={`/categorias/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-ink">
                  <Image src={c.image || "/images/properties/placeholder.svg"} alt="" fill sizes="(max-width:768px) 50vw, 25vw" unoptimized className="object-cover opacity-85 transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <h3 className="text-lg font-semibold md:text-xl">{c.name}</h3>
                    <p className="mt-1 text-xs text-white/70">{cc[c.id] ?? 0} {(cc[c.id] ?? 0) === 1 ? "imóvel" : "imóveis"}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* G. Localizações */}
      <section className="py-24 md:py-32">
        <div className="container-x">
          <SectionHead eyebrow="Explore por localização" title="Da Matola a Maputo, as zonas onde trabalhamos." text="Contagens baseadas nos anúncios publicados na plataforma." />
          <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {locations.map((l, i) => (
              <Link key={l.id} href={`/localizacoes/${l.slug}`} className={`group relative overflow-hidden bg-ink ${i === 0 ? "aspect-square sm:col-span-2 sm:row-span-2 sm:aspect-auto" : "aspect-[4/3]"}`}>
                <Image src={l.image || "/images/properties/placeholder.svg"} alt="" fill sizes="(max-width:768px) 100vw, 33vw" unoptimized className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5 text-white">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">{l.city}</p>
                  <h3 className={i === 0 ? "text-3xl font-semibold" : "text-lg font-semibold"}>{l.name}</h3>
                  <p className="mt-1 text-xs text-white/75">{lc[l.id] ?? 0} {(lc[l.id] ?? 0) === 1 ? "imóvel publicado" : "imóveis publicados"}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* H. Porquê */}
      <section className="bg-ink py-24 text-white md:py-32">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="eyebrow text-coral">Porquê escolher-nos?</p>
              <h2 className="mt-3 text-3xl font-bold leading-tight md:text-[42px]">Uma relação construída sobre confiança.</h2>
            </div>
            <div className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
              {[[ShieldCheck, "Confiança", "Relações duradouras assentes em compromisso e respeito."], [Eye, "Transparência", "Informação clara em cada etapa do processo."],
                [Briefcase, "Profissionalismo", "Rigor e organização em todos os acompanhamentos."], [Users, "Atendimento de proximidade", "Disponíveis para ouvir e esclarecer."],
                [Sparkles, "Soluções personalizadas", "Cada cliente tem objectivos e necessidades próprias."], [MapPinned, "Conhecimento do contexto local", "Conhecemos a Matola, Maputo e a sua dinâmica."]].map(([I, t, d]) => {
                const Icon = I as typeof Eye;
                return <div key={t as string} className="bg-ink p-8"><Icon className="size-7 stroke-[1.25] text-coral" /><h3 className="mt-6 text-lg font-semibold">{t as string}</h3><p className="mt-2 text-sm text-white/60">{d as string}</p></div>;
              })}
            </div>
          </div>
        </div>
      </section>

      {/* I. Como funciona */}
      <section className="py-24 md:py-32">
        <div className="container-x">
          <SectionHead eyebrow="Como funciona?" title="Quatro passos até ao seu próximo imóvel." center />
          <ol className="mt-16 grid gap-10 md:grid-cols-4">
            {[["Encontre o imóvel", "Pesquise por zona, tipo e orçamento, e guarde os seus favoritos."], ["Entre em contacto", "Peça informações por formulário, telefone ou WhatsApp."],
              ["Agende uma visita", "Escolha a data e o horário pretendidos. Confirmamos consigo."], ["Avance com a negociação", "Acompanhamos as etapas seguintes com transparência."]].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08}>
                <li className="border-t-2 border-ink pt-6">
                  <span className="font-display text-5xl font-extrabold text-blush">0{i + 1}</span>
                  <h3 className="mt-4 text-xl font-semibold">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* J. Submissão */}
      <section className="relative isolate overflow-hidden bg-brand py-24 text-white md:py-32">
        <Image src="/images/fotos/casal-casa-nova.jpg" alt="" fill sizes="100vw" unoptimized className="-z-10 object-cover opacity-15 mix-blend-multiply" />
        <div className="container-x grid items-end gap-10 lg:grid-cols-[2fr_1fr]">
          <div>
            <h2 className="text-3xl font-bold uppercase leading-tight md:text-5xl">Tem um imóvel para vender ou alugar?</h2>
            <p className="mt-5 max-w-xl text-white/85">Apresente-nos a sua propriedade e descubra novas oportunidades no mercado imobiliário.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/submeter-imovel" className="btn bg-white text-ink hover:bg-ink hover:text-white">Submeter imóvel</Link>
            <Link href="/contactos?assunto=vender" className="btn-ghost-light">Falar com a nossa equipa</Link>
          </div>
        </div>
      </section>


      {/* L. Testemunhos: oculto enquanto não existirem testemunhos reais aprovados */}
      {testimonials.length > 0 && (
        <section className="bg-paper py-24">
          <div className="container-x">
            <SectionHead eyebrow="Testemunhos" title="O que dizem os nossos clientes." center />
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => <figure key={t.id} className="card p-8"><blockquote className="font-serif text-lg italic">“{t.body}”</blockquote><figcaption className="mt-6 text-sm font-semibold">{t.name}</figcaption></figure>)}
            </div>
          </div>
        </section>
      )}
      <OrgJsonLd name={s.companyName} phone={s.phone} email={s.email} />
    </>
  );
}

function OrgJsonLd({ name, phone, email }: { name: string; phone: string; email: string }) {
  const ld = { "@context": "https://schema.org", "@type": "RealEstateAgent", name, url: process.env.NEXT_PUBLIC_SITE_URL,
    address: { "@type": "PostalAddress", addressLocality: "Matola", addressRegion: "Maputo", addressCountry: "MZ" },
    ...(phone ? { telephone: phone } : {}), ...(email ? { email } : {}), areaServed: ["Matola", "Maputo"] };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />;
}
