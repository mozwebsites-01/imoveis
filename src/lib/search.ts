import type { Prisma } from "@prisma/client";
import { db } from "./db";

export type SearchParams = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const num = (v: string | undefined) => (v && !isNaN(Number(v)) ? Number(v) : undefined);
export const PAGE_SIZE = 12;
export const BOOL_FILTERS: Record<string, { label: string; feature?: string; field?: string }> = {
  furnished: { label: "Mobilado", field: "furnished" },
  condominio: { label: "Condomínio", field: "inCondominium" },
  parking: { label: "Estacionamento", feature: "parking" },
  pool: { label: "Piscina", feature: "pool" },
  garden: { label: "Jardim", feature: "garden" },
  balcony: { label: "Varanda", feature: "balcony" },
  security: { label: "Segurança", feature: "security" },
};

export function buildWhere(sp: SearchParams, base: Prisma.PropertyWhereInput = {}): Prisma.PropertyWhereInput {
  const and: Prisma.PropertyWhereInput[] = [{ published: true, status: { notIn: ["DRAFT", "ARCHIVED"] } }, base];
  const t = one(sp.tipo); if (t === "venda") and.push({ transaction: "SALE" }); if (t === "aluguer") and.push({ transaction: "RENT" });
  const cat = one(sp.categoria); if (cat) and.push({ category: { slug: cat } });
  const prov = one(sp.provincia); if (prov) and.push({ location: { province: prov } });
  const loc = one(sp.localizacao); if (loc) and.push({ location: { slug: loc } });
  const bairro = one(sp.bairro); if (bairro) and.push({ neighborhood: { contains: bairro } });
  const q = one(sp.q); if (q) and.push({ OR: [{ title: { contains: q } }, { reference: { contains: q.toUpperCase() } }, { neighborhood: { contains: q } }, { location: { name: { contains: q } } }] });
  const pmin = num(one(sp.precoMin)), pmax = num(one(sp.precoMax));
  if (pmin != null || pmax != null) and.push({ price: { gte: pmin, lte: pmax } });
  const amin = num(one(sp.areaMin)), amax = num(one(sp.areaMax));
  if (amin != null || amax != null) and.push({ area: { gte: amin, lte: amax } });
  const q2 = num(one(sp.quartos)); if (q2) and.push({ bedrooms: { gte: q2 } });
  const wc = num(one(sp.wc)); if (wc) and.push({ bathrooms: { gte: wc } });
  const cond = one(sp.estado); if (cond) and.push({ condition: cond });
  const disp = one(sp.disponibilidade); if (disp) and.push({ status: disp });
  for (const [k, f] of Object.entries(BOOL_FILTERS)) {
    if (one(sp[k]) !== "1") continue;
    if (f.field) and.push({ [f.field]: true });
    if (f.feature) and.push({ features: { some: { key: f.feature } } });
  }
  if (one(sp.destaque) === "1") and.push({ featured: true });
  return { AND: and };
}

export function buildOrder(sp: SearchParams): Prisma.PropertyOrderByWithRelationInput[] {
  switch (one(sp.ordem)) {
    case "preco-asc": return [{ price: "asc" }];
    case "preco-desc": return [{ price: "desc" }];
    case "area": return [{ area: "desc" }];
    case "relevancia": return [{ featured: "desc" }, { createdAt: "desc" }];
    default: return [{ createdAt: "desc" }];
  }
}

export const cardInclude = {
  images: { orderBy: { order: "asc" as const }, take: 1 },
  category: true, location: true,
} satisfies Prisma.PropertyInclude;

export async function searchProperties(sp: SearchParams, base: Prisma.PropertyWhereInput = {}) {
  const page = Math.max(1, num(one(sp.pagina)) || 1);
  const where = buildWhere(sp, base);
  const [items, total] = await Promise.all([
    db.property.findMany({ where, orderBy: buildOrder(sp), include: { ...cardInclude, }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    db.property.count({ where }),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}
export type CardProperty = Awaited<ReturnType<typeof searchProperties>>["items"][number];

/** Serializa para componentes cliente (Decimal -> number). */
export function toCard(p: CardProperty) {
  return {
    id: p.id, slug: p.slug, reference: p.reference, title: p.title, transaction: p.transaction, status: p.status,
    featured: p.featured, isDemo: p.isDemo, price: p.price == null ? null : Number(p.price), priceOnRequest: p.priceOnRequest,
    bedrooms: p.bedrooms, bathrooms: p.bathrooms, area: p.area, image: p.images[0]?.url ?? "/images/properties/placeholder.svg",
    category: p.category.name, location: `${p.neighborhood && p.neighborhood !== p.location.name ? p.neighborhood + ", " : ""}${p.location.name}`,
    lat: p.lat, lng: p.lng, furnished: p.furnished, parking: p.parking,
  };
}
export type Card = ReturnType<typeof toCard>;
