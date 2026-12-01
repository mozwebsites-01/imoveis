// Remove apenas os imóveis demonstrativos (isDemo = true) e registos dependentes.
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
(async () => {
  const ids = (await db.property.findMany({ where: { isDemo: true }, select: { id: true } })).map((p) => p.id);
  await db.$transaction([
    db.visit.deleteMany({ where: { propertyId: { in: ids } } }),
    db.propertyOffer.deleteMany({ where: { propertyId: { in: ids } } }),
    db.propertyInquiry.updateMany({ where: { propertyId: { in: ids } }, data: { propertyId: null } }),
    db.lead.updateMany({ where: { propertyId: { in: ids } }, data: { propertyId: null } }),
    db.transaction.deleteMany({ where: { propertyId: { in: ids } } }),
    db.property.deleteMany({ where: { id: { in: ids } } }),
  ]);
  console.log(`${ids.length} imóveis demonstrativos removidos.`);
  await db.$disconnect();
})();
