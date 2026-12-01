import type { Metadata } from "next";
import { Catalog } from "@/components/property/Catalog";
import { CatalogShell } from "@/components/site/CatalogShell";
import type { SearchParams } from "@/lib/search";

export const metadata: Metadata = { title: "Imóveis à venda e para alugar na Matola e em Maputo", description: "Pesquise casas, apartamentos, terrenos, escritórios e espaços comerciais na Matola e em Maputo.", alternates: { canonical: "/imoveis" } };

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const title = sp.tipo === "venda" ? "Imóveis à venda" : sp.tipo === "aluguer" ? "Imóveis para alugar" : sp.destaque ? "Imóveis em destaque" : "Todos os imóveis";
  return <CatalogShell title={title} crumbs={[["Início", "/"], ["Imóveis"]]}><Catalog sp={sp} path="/imoveis" /></CatalogShell>;
}
