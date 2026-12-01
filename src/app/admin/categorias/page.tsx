import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Panel, ainput } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { saveTaxonomy, deleteTaxonomy } from "@/lib/admin-actions";
export default async function Page() {
  await requirePermission("categories.manage");
  const [cats, feats] = await Promise.all([db.propertyCategory.findMany({ orderBy: { order: "asc" }, include: { parent: true, _count: { select: { properties: true } } } }), db.propertyFeature.findMany({ include: { _count: { select: { properties: true } } } })]);
  const saveCat = saveTaxonomy.bind(null, "category"), saveFeat = saveTaxonomy.bind(null, "feature");
  return (
    <AdminPage title="Categorias e comodidades" crumbs={[["Categorias"]]}>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Categorias e subcategorias">
          <ul className="divide-y divide-line dark:divide-white/10">{cats.map((c) => (
            <li key={c.id} className="py-3"><form action={saveCat} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={c.id} /><input name="name" defaultValue={c.name} className={`${ainput} max-w-40`} /><input name="slug" defaultValue={c.slug} className={`${ainput} max-w-36`} />
              <input name="order" type="number" defaultValue={c.order} className={`${ainput} w-16`} aria-label="Ordem" />
              <select name="parentId" defaultValue={c.parentId ?? ""} className={`${ainput} max-w-36`}><option value="">Principal</option>{cats.filter((x) => x.id !== c.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
              <button className="text-xs text-brand">Guardar</button><span className="text-xs text-muted">{c._count.properties} imóveis</span>
              {c._count.properties === 0 && <ActionButton action={deleteTaxonomy.bind(null, "category", c.id)} confirm="Eliminar categoria?" className="text-xs text-muted">Eliminar</ActionButton>}
            </form></li>))}</ul>
          <form action={saveCat} className="mt-4 flex gap-2 border-t border-line pt-4 dark:border-white/10"><input name="name" placeholder="Nova categoria" required className={ainput} /><button className="btn-dark h-10">Adicionar</button></form>
        </Panel>
        <Panel title="Comodidades e características">
          <p className="mb-3 text-xs text-muted">Ícone: nome de um ícone Lucide (ex.: Waves, Trees, ShieldCheck).</p>
          <ul className="divide-y divide-line dark:divide-white/10">{feats.map((f) => (
            <li key={f.id} className="py-3"><form action={saveFeat} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={f.id} /><input name="name" defaultValue={f.name} className={`${ainput} max-w-44`} /><input name="key" defaultValue={f.key} className={`${ainput} max-w-28`} /><input name="icon" defaultValue={f.icon} className={`${ainput} max-w-32`} />
              <button className="text-xs text-brand">Guardar</button>
              {f._count.properties === 0 && <ActionButton action={deleteTaxonomy.bind(null, "feature", f.id)} confirm="Eliminar?" className="text-xs text-muted">Eliminar</ActionButton>}
            </form></li>))}</ul>
          <form action={saveFeat} className="mt-4 flex gap-2 border-t border-line pt-4 dark:border-white/10"><input name="name" placeholder="Nova comodidade" required className={ainput} /><input name="icon" placeholder="Ícone" className={`${ainput} max-w-32`} /><button className="btn-dark h-10">Adicionar</button></form>
        </Panel>
      </div>
    </AdminPage>
  );
}
