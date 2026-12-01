import { db } from "./db";
export async function propertyFormOptions() {
  const [categories, locations, features, owners, agents] = await Promise.all([
    db.propertyCategory.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    db.propertyLocation.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    db.propertyFeature.findMany({ select: { id: true, name: true } }),
    db.propertyOwner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.agent.findMany({ include: { user: { select: { name: true } } } }),
  ]);
  return { categories, locations, features, owners, agents: agents.map((a) => ({ id: a.id, name: a.user.name })) };
}
export async function agentOptions() {
  return (await db.agent.findMany({ include: { user: { select: { name: true } } } })).map((a) => ({ id: a.id, name: a.user.name }));
}
