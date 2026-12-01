import { PrismaClient } from "@prisma/client";
import { F, CAT_FOTO, locFoto, propFoto } from "./fotos-map";
const db = new PrismaClient();
(async () => {
  for (const c of await db.propertyCategory.findMany()) if (CAT_FOTO[c.slug]) await db.propertyCategory.update({ where: { id: c.id }, data: { image: F(CAT_FOTO[c.slug]) } });
  for (const l of await db.propertyLocation.findMany({ orderBy: { order: "asc" } })) await db.propertyLocation.update({ where: { id: l.id }, data: { image: locFoto(l.order) } });
  const imgs = await db.propertyImage.findMany({ where: { url: { startsWith: "/images/properties/p" } } });
  for (const im of imgs) { const n = Number(im.url.match(/p(\d+)\.svg/)?.[1]); if (n) await db.propertyImage.update({ where: { id: im.id }, data: { url: propFoto(n) } }); }
  const s = await db.siteSetting.findMany({ where: { value: { contains: "hero.svg" } } }).catch(() => []);
  for (const r of s) await db.siteSetting.update({ where: { key: r.key }, data: { value: r.value.replaceAll("/images/hero/hero.svg", F("moradia-moderna")) } });
  console.log("imagens", imgs.length, "settings", s.length);
})().finally(() => db.$disconnect());
