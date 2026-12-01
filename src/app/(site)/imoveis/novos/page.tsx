import { Catalog } from "@/components/property/Catalog";
import { CatalogShell } from "@/components/site/CatalogShell";
import { daysFromNow } from "@/lib/utils";
import type { SearchParams } from "@/lib/search";
export const metadata = { title: "Novos imóveis", alternates: { canonical: "/imoveis/novos" } };
export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const since = daysFromNow(-30);
  return <CatalogShell title="Novos imóveis" text="Anúncios publicados nos últimos 30 dias." crumbs={[["Início", "/"], ["Imóveis", "/imoveis"], ["Novos"]]}><Catalog sp={await searchParams} base={{ createdAt: { gte: since } }} path="/imoveis/novos" /></CatalogShell>;
}
