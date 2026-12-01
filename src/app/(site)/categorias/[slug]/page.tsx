import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Catalog } from "@/components/property/Catalog";
import { CatalogShell } from "@/components/site/CatalogShell";
import type { SearchParams } from "@/lib/search";
type P = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };
export async function generateMetadata({ params }: P) {
  const c = await db.propertyCategory.findUnique({ where: { slug: (await params).slug } });
  return c ? { title: `${c.name} à venda e para alugar na Matola e Maputo`, alternates: { canonical: `/categorias/${c.slug}` } } : {};
}
export default async function Page({ params, searchParams }: P) {
  const c = await db.propertyCategory.findUnique({ where: { slug: (await params).slug } });
  if (!c) notFound();
  return <CatalogShell title={c.name} crumbs={[["Início", "/"], ["Imóveis", "/imoveis"], [c.name]]}><Catalog sp={await searchParams} base={{ categoryId: c.id }} path={`/categorias/${c.slug}`} /></CatalogShell>;
}
