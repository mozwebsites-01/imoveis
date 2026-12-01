import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const statics = ["", "/comprar", "/alugar", "/vender", "/imoveis", "/sobre-nos", "/contactos", "/submeter-imovel"].map((p) => ({ url: base + p, changeFrequency: "weekly" as const }));
  // anúncios demonstrativos não entram no sitemap
  const [props, cats, locs] = await Promise.all([
    db.property.findMany({ where: { published: true, isDemo: false, status: { notIn: ["DRAFT", "ARCHIVED"] } }, select: { slug: true, updatedAt: true } }),
    db.propertyCategory.findMany({ select: { slug: true } }), db.propertyLocation.findMany({ select: { slug: true } }),
  ]);
  return [...statics, ...props.map((p) => ({ url: `${base}/imoveis/${p.slug}`, lastModified: p.updatedAt })),
    ...cats.map((c) => ({ url: `${base}/categorias/${c.slug}` })), ...locs.map((l) => ({ url: `${base}/localizacoes/${l.slug}` }))];
}
