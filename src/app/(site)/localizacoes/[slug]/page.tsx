import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Catalog } from "@/components/property/Catalog";
import { CatalogShell } from "@/components/site/CatalogShell";
import type { SearchParams } from "@/lib/search";
type P = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };
export async function generateMetadata({ params }: P) {
  const l = await db.propertyLocation.findUnique({ where: { slug: (await params).slug } });
  return l ? { title: `Imóveis em ${l.name}`, description: `Casas, apartamentos e terrenos em ${l.name}, ${l.province}.`, alternates: { canonical: `/localizacoes/${l.slug}` } } : {};
}
export default async function Page({ params, searchParams }: P) {
  const l = await db.propertyLocation.findUnique({ where: { slug: (await params).slug } });
  if (!l) notFound();
  return <CatalogShell title={`Imóveis em ${l.name}`} text={`${l.city}, ${l.province}`} crumbs={[["Início", "/"], ["Imóveis", "/imoveis"], [l.name]]}><Catalog sp={await searchParams} base={{ locationId: l.id }} path={`/localizacoes/${l.slug}`} /></CatalogShell>;
}
