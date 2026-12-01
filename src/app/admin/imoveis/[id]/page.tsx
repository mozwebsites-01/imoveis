import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, can } from "@/lib/auth";
import { AdminPage, Panel } from "@/components/admin/ui";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { ActionButton, SavedToast } from "@/components/admin/client";
import { propertyAction } from "@/lib/admin-actions";
import { propertyFormOptions } from "@/lib/admin-data";
import { formatDateTime, formatPrice } from "@/lib/utils";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ guardado?: string }> }) {
  const u = await requireUser();
  const { id } = await params;
  const p = await db.property.findUnique({ where: { id }, include: { images: { orderBy: { order: "asc" } }, features: true, priceHistory: { orderBy: { changedAt: "desc" }, take: 10 } } });
  if (!p) notFound();
  if (!can(u, "properties.manage") && p.agentId !== u.agent?.id) redirect("/admin?erro=permissao");
  const logs = await db.auditLog.findMany({ where: { entity: "Property", entityId: id }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 10 });
  const { guardado } = await searchParams;
  const data = { ...p, price: p.price == null ? null : Number(p.price), features: p.features.map((f) => f.id), images: p.images.map((i) => i.url) };
  return (
    <AdminPage title={`${p.reference} — ${p.title}`} crumbs={[["Imóveis", "/admin/imoveis"], [p.reference]]}
      actions={<>
        {p.published && <Link href={`/imoveis/${p.slug}`} target="_blank" className="btn-outline h-10">Ver no site</Link>}
        <ActionButton action={propertyAction.bind(null, id, "duplicate")} className="btn-outline h-10">Duplicar</ActionButton>
        <ActionButton action={propertyAction.bind(null, id, "archive")} confirm="Arquivar este imóvel? Deixará de estar publicado." className="btn-outline h-10" success="Arquivado">Arquivar</ActionButton>
        {can(u, "properties.manage") && <ActionButton action={propertyAction.bind(null, id, "delete")} confirm="Eliminar definitivamente este imóvel e os registos associados? Esta acção não pode ser anulada." className="btn h-10 bg-brand/10 text-brand">Eliminar</ActionButton>}
      </>}>
      <SavedToast show={!!guardado} text="Imóvel guardado." />
      <PropertyForm p={data} {...await propertyFormOptions()} canAssign={can(u, "properties.manage")} />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Histórico de preços"><ul className="space-y-2 text-sm">{p.priceHistory.map((h) => <li key={h.id} className="flex justify-between"><span>{formatPrice(h.price, p.transaction, h.price == null)}</span><span className="text-muted">{formatDateTime(h.changedAt)}</span></li>)}</ul></Panel>
        <Panel title="Histórico de alterações"><ul className="space-y-2 text-sm">{logs.map((l) => <li key={l.id} className="flex justify-between gap-4"><span>{l.action} — {l.user?.name ?? "sistema"}</span><span className="text-muted">{formatDateTime(l.createdAt)}</span></li>)}{!logs.length && <li className="text-muted">Sem alterações registadas.</li>}</ul></Panel>
      </div>
    </AdminPage>
  );
}
