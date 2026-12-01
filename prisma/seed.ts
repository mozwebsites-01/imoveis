import { PrismaClient } from "@prisma/client";
import { F, CAT_FOTO, locFoto, propFoto } from "../scripts/fotos-map";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
const db = new PrismaClient();

const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const PERMS: Record<string, string[]> = {
  ADMIN: ["properties.manage", "properties.assigned", "crm.manage", "crm.assigned", "content.manage", "visits.manage", "owners.manage", "settings.manage", "dashboard.view", "media.manage", "categories.manage"],
  AGENT: ["properties.assigned", "crm.assigned", "visits.manage", "dashboard.view"],
  EDITOR: ["content.manage", "media.manage", "dashboard.view"],
};
const CATEGORIES = [["Moradias","moradias"],["Apartamentos","apartamentos"],["Terrenos","terrenos"],["Escritórios","escritorios"],["Lojas","lojas"],["Armazéns","armazens"],["Condomínios","condominios"],["Empreendimentos","empreendimentos"]];
const LOCATIONS: [string, string, string, number, number][] = [
  ["Matola","Maputo Província","Matola",-25.962,32.459],["Matola Rio","Maputo Província","Boane",-26.05,32.42],
  ["Fomento","Maputo Província","Matola",-25.955,32.47],["Liberdade","Maputo Província","Matola",-25.93,32.48],
  ["Machava","Maputo Província","Matola",-25.915,32.5],["Tchumene","Maputo Província","Matola",-25.92,32.4],
  ["Cidade de Maputo","Maputo Cidade","Maputo",-25.9692,32.5732],["Costa do Sol","Maputo Cidade","Maputo",-25.91,32.62],
  ["Sommerschield","Maputo Cidade","Maputo",-25.955,32.595],["Triunfo","Maputo Cidade","Maputo",-25.93,32.62],["Polana","Maputo Cidade","Maputo",-25.965,32.6],
];
const FEATURES = [["pool","Piscina","Waves"],["garden","Jardim","Trees"],["ac","Ar condicionado","AirVent"],["security","Segurança","ShieldCheck"],["balcony","Varanda","Fence"],["elevator","Elevador","ArrowUpDown"],["furnished","Mobilado","Sofa"],["parking","Estacionamento","Car"],["kitchen","Cozinha equipada","CookingPot"],["generator","Gerador","Zap"],["water","Reservatório de água","Droplets"],["gate","Portão eléctrico","DoorOpen"]];

// [título, categoria, localização, transacção, preço, quartos, wc, área, bairro]
const DEMO: [string,string,string,"SALE"|"RENT",number|null,number,number,number,string?][] = [
  ["Moradia Contemporânea T4","moradias","Matola","SALE",8500000,4,3,320],
  ["Apartamento Urban Residence T3","apartamentos","Cidade de Maputo","SALE",6200000,3,2,145],
  ["Moradia Familiar T3","moradias","Fomento","SALE",5400000,3,2,240],
  ["Residência Garden T5","moradias","Tchumene","SALE",12000000,5,4,520],
  ["Apartamento Horizon T2","apartamentos","Matola","RENT",35000,2,1,95],
  ["Escritório Business Centre","escritorios","Cidade de Maputo","RENT",120000,0,2,180],
  ["Terreno Residencial","terrenos","Matola Rio","SALE",1800000,0,0,900],
  ["Armazém Industrial","armazens","Machava","RENT",250000,0,2,1500],
  ["Espaço Comercial","lojas","Matola","RENT",60000,0,1,110],
  ["Moradia Premium T4","moradias","Costa do Sol","SALE",null,4,4,450],
  ["Apartamento Atlântico T3","apartamentos","Polana","RENT",85000,3,2,160],
  ["Moradia Jardim T3","moradias","Liberdade","RENT",45000,3,2,260],
  ["Apartamento Studio Central","apartamentos","Cidade de Maputo","RENT",28000,1,1,55],
  ["Condomínio Palmeiras T3","condominios","Matola","SALE",7300000,3,3,210],
  ["Moradia Vista Mar T5","moradias","Triunfo","SALE",21000000,5,5,600],
  ["Terreno Comercial","terrenos","Machava","SALE",3500000,0,0,2000],
  ["Loja de Rua","lojas","Sommerschield","RENT",95000,0,1,90],
  ["Escritório Executivo","escritorios","Sommerschield","RENT",150000,0,2,220],
  ["Empreendimento Residencial Aurora","empreendimentos","Matola","SALE",4900000,2,2,110],
  ["Apartamento Família T3","apartamentos","Fomento","SALE",4300000,3,2,130],
  ["Moradia Térrea T2","moradias","Machava","SALE",2900000,2,1,180],
  ["Moradia Moderna T3 Mobilada","moradias","Matola","RENT",70000,3,3,280],
  ["Armazém Logístico","armazens","Matola","SALE",28000000,0,2,3200],
  ["Condomínio Fechado T4","condominios","Tchumene","RENT",110000,4,3,300],
  ["Terreno com Vista","terrenos","Costa do Sol","SALE",9500000,0,0,1200],
  ["Apartamento Duplex T4","apartamentos","Polana","SALE",16500000,4,3,260],
  ["Espaço Comercial Esquina","lojas","Liberdade","SALE",5200000,0,1,150],
  ["Escritório Open Space","escritorios","Matola","RENT",55000,0,1,120],
  ["Moradia Colonial T4","moradias","Sommerschield","SALE",null,4,3,400],
  ["Apartamento Jovem T1","apartamentos","Matola","RENT",22000,1,1,60],
  ["Empreendimento Horizonte Sul","empreendimentos","Matola Rio","SALE",3800000,2,2,95],
  ["Moradia com Piscina T4","moradias","Matola Rio","SALE",9800000,4,3,380],
  ["Condomínio Lagoa T2","condominios","Costa do Sol","RENT",65000,2,2,120],
  ["Terreno Agrícola","terrenos","Tchumene","SALE",1200000,0,0,5000],
  ["Armazém Compacto","armazens","Liberdade","RENT",90000,0,1,600],
  ["Apartamento Vista Baía T2","apartamentos","Triunfo","RENT",75000,2,2,110],
  ["Moradia Geminada T3","moradias","Machava","RENT",30000,3,2,200],
  ["Loja em Centro Comercial","lojas","Cidade de Maputo","RENT",130000,0,1,80],
  ["Empreendimento Jardins da Matola","empreendimentos","Matola","SALE",6100000,3,2,140],
  ["Escritório Boutique","escritorios","Polana","SALE",11000000,0,2,190],
];

async function main() {
  if (process.env.NODE_ENV === "production" && process.env.SEED_DEMO !== "1") {
    console.log("Produção: seed de demonstração ignorado (defina SEED_DEMO=1 para forçar).");
  }
  // Funções e permissões
  const allPerms = [...new Set(Object.values(PERMS).flat())];
  for (const key of allPerms) await db.permission.upsert({ where: { key }, update: {}, create: { key } });
  const roleNames: Record<string,string> = { SUPERADMIN: "Superadministrador", ADMIN: "Administrador", AGENT: "Consultor imobiliário", EDITOR: "Editor de conteúdos" };
  for (const [key, name] of Object.entries(roleNames)) {
    const perms = key === "SUPERADMIN" ? allPerms : PERMS[key];
    await db.role.upsert({ where: { key }, update: { permissions: { set: perms.map((k) => ({ key: k })) } }, create: { key, name, permissions: { connect: perms.map((k) => ({ key: k })) } } });
  }
  const email = process.env.SEED_ADMIN_EMAIL || "admin@imoveis.local";
  if (!(await db.user.findUnique({ where: { email } }))) {
    const pw = process.env.SEED_ADMIN_PASSWORD || randomBytes(9).toString("base64url");
    const role = await db.role.findUniqueOrThrow({ where: { key: "SUPERADMIN" } });
    const u = await db.user.create({ data: { name: "Administrador", email, passwordHash: await bcrypt.hash(pw, 12), roleId: role.id } });
    await db.agent.create({ data: { userId: u.id } });
    console.log(`\nSuperadministrador criado: ${email}\nPalavra-passe inicial: ${pw}\n(altere-a após o primeiro acesso)\n`);
  }
  for (const [i, [name, s]] of CATEGORIES.entries()) await db.propertyCategory.upsert({ where: { slug: s }, update: {}, create: { name, slug: s, order: i, image: CAT_FOTO[s] ? F(CAT_FOTO[s]) : `/images/categories/${s}.svg` } });
  for (const [i, [name, province, city]] of LOCATIONS.entries()) {
    const s = name === "Cidade de Maputo" ? "maputo" : slug(name);
    await db.propertyLocation.upsert({ where: { slug: s }, update: {}, create: { name, slug: s, province, city, order: i, image: locFoto(i) } });
  }
  for (const [key, name, icon] of FEATURES) await db.propertyFeature.upsert({ where: { key }, update: {}, create: { key, name, icon } });

  if (process.env.NODE_ENV === "production" && process.env.SEED_DEMO !== "1") return;

  // Imóveis demonstrativos (isDemo = true)
  if ((await db.property.count({ where: { isDemo: true } })) === 0) {
    const last = await db.property.count();
    const feats = await db.propertyFeature.findMany();
    for (const [i, [title, cat, loc, tr, price, bd, wc, area]] of DEMO.entries()) {
      const category = await db.propertyCategory.findUniqueOrThrow({ where: { slug: cat } });
      const location = await db.propertyLocation.findFirstOrThrow({ where: { name: loc } });
      const L = LOCATIONS.find((l) => l[0] === loc)!;
      const n = last + i + 1, reference = `IMO-${String(n).padStart(6, "0")}`;
      const residential = bd > 0;
      const pick = feats.filter((_, k) => (i + k) % 3 === 0 || (!residential && ["parking","security","generator"].includes(feats[k].key)));
      const imgs = [0, 1, 2, 3].map((k) => propFoto(((i + k * 5) % 12) + 1));
      await db.property.create({ data: {
        reference, slug: `${slug(title)}-${slug(loc)}-${reference.toLowerCase()}`, isDemo: true,
        title: `${title} — ${loc}`, transaction: tr, status: i % 11 === 7 ? "RESERVED" : "AVAILABLE", published: true, featured: i % 4 === 0,
        description: `ANÚNCIO DEMONSTRATIVO — imóvel fictício criado para testar a plataforma. Não corresponde a uma propriedade real disponível.\n\n${title} com ${residential ? `${bd} quartos, ` : ""}${wc} casa(s) de banho e ${area} m², ${tr === "SALE" ? "disponível para venda" : "disponível para arrendamento"} na zona de ${loc}. Espaços bem distribuídos, boa luz natural e acessos práticos. As informações apresentadas são ilustrativas.`,
        price: price ?? undefined, priceOnRequest: price == null, categoryId: category.id, locationId: location.id,
        neighborhood: loc, lat: L[3] + ((i % 5) - 2) * 0.006, lng: L[4] + ((i % 7) - 3) * 0.006, exactLocation: false,
        bedrooms: bd, suites: Math.max(0, bd - 2), bathrooms: wc, garage: residential ? 1 + (i % 2) : 0, parking: 1 + (i % 3),
        area, builtArea: cat === "terrenos" ? null : Math.round(area * 0.8), furnished: i % 5 === 1, condition: ["NEW","GOOD","GOOD","RENOVATE"][i % 4],
        inCondominium: cat === "condominios" || i % 6 === 0,
        depositMonths: tr === "RENT" ? 1 + (i % 2) : null, advanceMonths: tr === "RENT" ? 1 + (i % 3) : null, minContract: tr === "RENT" ? 12 : null,
        images: { create: imgs.map((url, order) => ({ url, order, alt: `${title} — imagem ilustrativa` })) },
        features: { connect: pick.map((f) => ({ id: f.id })) },
        priceHistory: { create: { price: price ?? undefined } },
      } });
    }
    console.log(`${DEMO.length} imóveis demonstrativos criados.`);
  }
}
main().then(() => db.$disconnect()).catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
