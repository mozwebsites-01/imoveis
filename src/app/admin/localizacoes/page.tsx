import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Panel, ainput } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { saveTaxonomy, deleteTaxonomy } from "@/lib/admin-actions";
import { PROVINCES } from "@/lib/constants";
export default async function Page() {
  await requirePermission("categories.manage");
  const locs = await db.propertyLocation.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { properties: true } } } });
  const save = saveTaxonomy.bind(null, "location");
  const row = (l?: (typeof locs)[number]) => (
    <form action={save} className="grid items-center gap-2 md:grid-cols-[1.2fr_1fr_1fr_1fr_60px_auto_auto]">
      {l && <input type="hidden" name="id" value={l.id} />}
      <input name="name" defaultValue={l?.name} placeholder="Nome" required className={ainput} /><input name="city" defaultValue={l?.city} placeholder="Cidade/distrito" className={ainput} />
      <select name="province" defaultValue={l?.province ?? "Maputo Província"} className={ainput}>{PROVINCES.map((p) => <option key={p}>{p}</option>)}</select>
      <input name="image" defaultValue={l?.image ?? ""} placeholder="Imagem (URL)" className={ainput} /><input name="order" type="number" defaultValue={l?.order ?? 0} className={ainput} aria-label="Ordem" />
      <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="featured" defaultChecked={l?.featured ?? true} />Homepage</label>
      <div className="flex gap-3 text-xs"><button className="text-brand">{l ? "Guardar" : "Adicionar"}</button>{l && <span className="text-muted">{l._count.properties}</span>}
        {l && l._count.properties === 0 && <ActionButton action={deleteTaxonomy.bind(null, "location", l.id)} confirm="Eliminar localização?" className="text-muted">Eliminar</ActionButton>}</div>
    </form>
  );
  return (
    <AdminPage title="Localizações" crumbs={[["Localizações"]]}>
      <Panel><div className="space-y-3">{locs.map((l) => <div key={l.id}>{row(l)}</div>)}<div className="border-t border-line pt-4 dark:border-white/10">{row()}</div></div></Panel>
    </AdminPage>
  );
}
