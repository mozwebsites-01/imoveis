import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { searchProperties, toCard, type SearchParams } from "@/lib/search";
import { PropertyCard } from "./PropertyCard";
import { Filters } from "./Filters";
import { Toolbar } from "./Toolbar";
import { Pagination } from "./Pagination";
import { MapView } from "./Maps";
import Link from "next/link";

export async function Catalog({ sp, base = {}, path, lockTipo }: { sp: SearchParams; base?: Prisma.PropertyWhereInput; path: string; lockTipo?: boolean }) {
  const [res, categories, locations] = await Promise.all([
    searchProperties(sp, base),
    db.propertyCategory.findMany({ where: { parentId: null }, orderBy: { order: "asc" }, select: { slug: true, name: true } }),
    db.propertyLocation.findMany({ orderBy: { order: "asc" }, select: { slug: true, name: true, province: true } }),
  ]);
  const cards = res.items.map(toCard);
  const view = sp.vista === "lista" ? "list" : sp.vista === "mapa" ? "map" : "grid";
  return (
    <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <Filters categories={categories} locations={locations} provinces={[...new Set(locations.map((l) => l.province))]} lockTipo={lockTipo} />
      </div>
      <div>
        <Toolbar total={res.total} />
        {cards.length === 0 ? (
          <div className="mt-10 border border-dashed border-line px-6 py-20 text-center">
            <h2 className="text-xl font-semibold">Nenhum imóvel corresponde à sua pesquisa</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">Ajuste os filtros ou deixe-nos um pedido de procura e iremos ajudá-lo a encontrar o imóvel certo.</p>
            <div className="mt-6 flex justify-center gap-3"><Link href={path} className="btn-outline">Limpar filtros</Link><Link href="/comprar#pedido" className="btn-primary">Pedido personalizado</Link></div>
          </div>
        ) : view === "map" ? (
          <div className="mt-6"><MapView items={cards} /></div>
        ) : (
          <div className={view === "list" ? "mt-6 space-y-5" : "mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3"}>
            {cards.map((c, i) => <PropertyCard key={c.id} p={c} layout={view} priority={i < 3} />)}
          </div>
        )}
        {view !== "map" && <Pagination page={res.page} pages={res.pages} sp={sp} base={path} />}
      </div>
    </div>
  );
}
