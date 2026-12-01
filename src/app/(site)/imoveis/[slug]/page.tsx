import type { Metadata } from "next";
import { notFound } from "next/navigation";
import * as Icons from "lucide-react";
import { BedDouble, Bath, Maximize, Car, MapPin, Ruler, Home, Info } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { cardInclude, toCard } from "@/lib/search";
import { formatNumber, formatPrice } from "@/lib/utils";
import { CONDITION, PROPERTY_STATUS } from "@/lib/constants";
import { Gallery } from "@/components/property/Gallery";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyMap } from "@/components/property/Maps";
import { ContactBox } from "@/components/property/ContactBox";
import { RecentlyViewed, TrackView } from "@/components/property/RecentlyViewed";

type P = { params: Promise<{ slug: string }> };
const get = (slug: string) => db.property.findFirst({
  where: { slug, published: true, status: { not: "DRAFT" } },
  include: { images: { orderBy: { order: "asc" } }, category: true, location: true, features: true },
});

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await get((await params).slug);
  if (!p) return {};
  const desc = p.description.replace(/\s+/g, " ").slice(0, 160);
  return {
    title: `${p.title} — ${formatPrice(p.price, p.transaction, p.priceOnRequest)}`, description: desc,
    alternates: { canonical: `/imoveis/${p.slug}` },
    openGraph: { title: p.title, description: desc, images: p.images[0] && !p.images[0].url.endsWith(".svg") ? [p.images[0].url] : undefined },
    robots: p.isDemo ? { index: false, follow: true } : undefined, // anúncios demonstrativos não são indexados
  };
}

export default async function PropertyPage({ params }: P) {
  const p = await get((await params).slug);
  if (!p) notFound();
  const [s, similar] = await Promise.all([
    getSettings(),
    db.property.findMany({ where: { id: { not: p.id }, published: true, status: { notIn: ["DRAFT", "ARCHIVED"] }, transaction: p.transaction, OR: [{ categoryId: p.categoryId }, { locationId: p.locationId }] }, include: cardInclude, take: 3, orderBy: { featured: "desc" } }),
  ]);
  const price = formatPrice(p.price, p.transaction, p.priceOnRequest);
  const facts: [React.ElementType, string, string | number | null | undefined][] = [
    [Maximize, "Área total", p.area && `${formatNumber(p.area)} m²`], [Ruler, "Área de construção", p.builtArea && `${formatNumber(p.builtArea)} m²`],
    [BedDouble, "Quartos", p.bedrooms || null], [BedDouble, "Suites", p.suites || null], [Bath, "Casas de banho", p.bathrooms || null],
    [Car, "Garagem", p.garage || null], [Car, "Estacionamento", p.parking ? `${p.parking} lugar(es)` : null],
    [Home, "Estado de conservação", p.condition && CONDITION[p.condition]], [Home, "Mobilado", p.furnished ? "Sim" : "Não"],
  ];
  const ld = { "@context": "https://schema.org", "@type": "RealEstateListing", name: p.title, url: `${process.env.NEXT_PUBLIC_SITE_URL}/imoveis/${p.slug}`, description: p.description.slice(0, 300),
    ...(p.price && !p.priceOnRequest ? { offers: { "@type": "Offer", price: Number(p.price), priceCurrency: "MZN", availability: p.status === "AVAILABLE" ? "https://schema.org/InStock" : "https://schema.org/LimitedAvailability" } } : {}),
    address: { "@type": "PostalAddress", addressLocality: p.location.city, addressRegion: p.location.province, addressCountry: "MZ" } };

  return (
    <div className="pb-24 pt-28">
      <TrackView id={p.id} />
      <div className="container-x">
        <Breadcrumbs items={[["Início", "/"], ["Imóveis", "/imoveis"], [p.category.name, `/categorias/${p.category.slug}`], [p.reference]]} />
        {p.isDemo && <p className="mt-4 flex items-center gap-2 border-l-2 border-warn bg-warn/10 px-4 py-3 text-sm"><Info className="size-4 text-warn" />Anúncio demonstrativo: imóvel fictício e imagens ilustrativas, apenas para teste da plataforma.</p>}
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="chip bg-ink text-white">{p.transaction === "SALE" ? "Venda" : "Aluguer"}</span>
              <span className={`chip ${p.status === "AVAILABLE" ? "bg-ok/10 text-ok" : "bg-warn/10 text-warn"}`}>{PROPERTY_STATUS[p.status]}</span>
              {p.featured && <span className="chip bg-brand text-white">Destaque</span>}
            </div>
            <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight md:text-[44px]">{p.title}</h1>
            <p className="mt-3 flex items-center gap-2 text-muted"><MapPin className="size-4" />{p.neighborhood && p.neighborhood !== p.location.city ? `${p.neighborhood}, ` : ""}{p.location.city}, {p.location.province}<span className="whitespace-nowrap font-mono text-xs">· {p.reference}</span></p>
          </div>
          <p className="font-display text-3xl font-bold md:text-4xl">{price}</p>
        </div>
        <div className="mt-8"><Gallery images={p.images} title={p.title} /></div>

        <div className="mt-14 grid gap-14 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            <ul className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3">
              {facts.filter(([, , v]) => v != null && v !== "").map(([I, l, v]) => (
                <li key={l} className="bg-white p-5"><I className="size-5 stroke-[1.4] text-brand" /><p className="mt-3 text-xs text-muted">{l}</p><p className="mt-0.5 font-semibold">{v}</p></li>
              ))}
            </ul>
            <section className="mt-14"><h2 className="text-2xl font-semibold">Descrição</h2>
              <div className="mt-4 whitespace-pre-line leading-relaxed text-ink/80">{p.description}</div></section>
            {p.features.length > 0 && (
              <section className="mt-14"><h2 className="text-2xl font-semibold">Comodidades</h2>
                <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {p.features.map((f) => { const I = (Icons as unknown as Record<string, React.ElementType>)[f.icon] ?? Icons.Check; return <li key={f.id} className="flex items-center gap-3 text-sm"><I className="size-5 stroke-[1.4] text-brand" />{f.name}</li>; })}
                </ul></section>
            )}
            {p.transaction === "RENT" && (p.depositMonths || p.advanceMonths || p.minContract) && (
              <section className="mt-14"><h2 className="text-2xl font-semibold">Condições de aluguer</h2>
                <dl className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-3">
                  {p.depositMonths != null && <div className="bg-white p-5"><dt className="text-xs text-muted">Caução</dt><dd className="font-semibold">{p.depositMonths} mês(es)</dd></div>}
                  {p.advanceMonths != null && <div className="bg-white p-5"><dt className="text-xs text-muted">Pagamento antecipado</dt><dd className="font-semibold">{p.advanceMonths} mês(es)</dd></div>}
                  {p.minContract != null && <div className="bg-white p-5"><dt className="text-xs text-muted">Duração mínima</dt><dd className="font-semibold">{p.minContract} meses</dd></div>}
                </dl><p className="mt-3 text-xs text-muted">Condições indicativas, sujeitas a confirmação.</p></section>
            )}
            {(p.videoUrl || p.tourUrl || p.floorPlan) && (
              <section className="mt-14 flex flex-wrap gap-3"><h2 className="w-full text-2xl font-semibold">Multimédia</h2>
                {p.videoUrl && <a href={p.videoUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">Ver vídeo</a>}
                {p.tourUrl && <a href={p.tourUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">Visita virtual</a>}
                {p.floorPlan && <a href={p.floorPlan} target="_blank" rel="noopener noreferrer" className="btn-outline">Planta do imóvel</a>}
              </section>
            )}
            {p.lat != null && p.lng != null && (
              <section className="mt-14"><h2 className="text-2xl font-semibold">Localização</h2>
                <p className="mt-2 text-sm text-muted">{p.exactLocation ? "Localização exacta autorizada pelo proprietário." : "Localização aproximada. A morada exacta é partilhada após contacto."}</p>
                <div className="mt-5"><PropertyMap lat={p.lat} lng={p.lng} exact={p.exactLocation} /></div></section>
            )}
          </div>
          <ContactBox p={{ id: p.id, title: p.title, reference: p.reference, slug: p.slug, price, transaction: p.transaction }}
            whatsapp={s.whatsapp} phone={s.phone} hours={s.visitHours.split(",")} days={s.visitDays.split(",").map(Number)} />
        </div>

        {similar.length > 0 && (
          <section className="mt-24"><h2 className="text-2xl font-semibold md:text-3xl">Imóveis semelhantes</h2>
            <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{similar.map((x) => <PropertyCard key={x.id} p={toCard(x)} />)}</div></section>
        )}
        <RecentlyViewed exclude={p.id} />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}
