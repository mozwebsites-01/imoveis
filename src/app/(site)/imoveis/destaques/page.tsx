import { Catalog } from "@/components/property/Catalog";
import { CatalogShell } from "@/components/site/CatalogShell";
import type { SearchParams } from "@/lib/search";
export const metadata = { title: "Imóveis em destaque", alternates: { canonical: "/imoveis/destaques" } };
export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <CatalogShell title="Imóveis em destaque" crumbs={[["Início", "/"], ["Imóveis", "/imoveis"], ["Destaques"]]}><Catalog sp={await searchParams} base={{ featured: true }} path="/imoveis/destaques" /></CatalogShell>;
}
