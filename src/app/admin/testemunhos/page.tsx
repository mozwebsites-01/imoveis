import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Panel, ainput, atextarea } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { saveTestimonial, deleteTestimonial } from "@/lib/admin-actions";
export default async function Page() {
  await requirePermission("content.manage");
  const tests = await db.testimonial.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <AdminPage title="Testemunhos" crumbs={[["Testemunhos"]]}>
      <Panel title="Apenas testemunhos reais e autorizados — a secção do site fica oculta até existir um aprovado">
        <ul className="space-y-4">{tests.map((t) => (
          <li key={t.id}><form action={saveTestimonial} className="grid gap-2 md:grid-cols-[200px_1fr_auto_auto]"><input type="hidden" name="id" value={t.id} />
            <input name="name" defaultValue={t.name} className={ainput} /><textarea name="body" defaultValue={t.body} rows={2} className={atextarea} />
            <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="approved" defaultChecked={t.approved} />Aprovado</label>
            <div className="flex gap-2 text-xs"><button className="text-brand">Guardar</button><ActionButton action={deleteTestimonial.bind(null, t.id)} confirm="Eliminar testemunho?" className="text-muted">Eliminar</ActionButton></div></form></li>))}
          {!tests.length && <li className="text-sm text-muted">Sem testemunhos.</li>}</ul>
        <form action={saveTestimonial} className="mt-4 grid gap-2 border-t border-line pt-4 md:grid-cols-[200px_1fr_auto_auto] dark:border-white/10">
          <input name="name" placeholder="Nome do cliente" required className={ainput} /><textarea name="body" placeholder="Testemunho" required rows={2} className={atextarea} />
          <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="approved" />Aprovado</label><button className="btn-dark h-10">Adicionar</button></form>
      </Panel>
    </AdminPage>
  );
}
