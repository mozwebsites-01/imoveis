import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cardInclude, toCard } from "@/lib/search";
/** Devolve cartões públicos para uma lista de ids (favoritos, comparador, vistos recentemente). */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") || "").split(",").filter(Boolean).slice(0, 50);
  const items = await db.property.findMany({ where: { id: { in: ids }, published: true, status: { not: "DRAFT" } }, include: { ...cardInclude, features: true } });
  return NextResponse.json({ items: items.map((p) => ({ ...toCard(p), features: p.features.map((f) => f.name), status: p.status })) });
}
