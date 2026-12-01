import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Panel, AField, ainput, atextarea, Badge, toneFor } from "@/components/admin/ui";
import { saveOwner } from "@/lib/admin-actions";
import { PROPERTY_STATUS, SUBMISSION_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("owners.manage");
  const o = await db.propertyOwner.findUnique({ where: { id: (await params).id }, include: { properties: true, submissions: { orderBy: { createdAt: "desc" } } } });
  if (!o) notFound();
  const leads = await db.lead.findMany({ where: { OR: [o.phone ? { phone: o.phone } : {}, o.email ? { email: o.email } : {}].filter((x) => Object.keys(x).length) }, include: { activities: { orderBy: { createdAt: "desc" }, take: 5 } } });
  return (
    <AdminPage title={o.name} crumbs={[["Proprietários", "/admin/proprietarios"], [o.name]]}>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Dados e notas internas"><form action={saveOwner} className="grid gap-3"><input type="hidden" name="id" value={o.id} />
          <AField label="Nome"><input name="name" defaultValue={o.name} className={ainput} /></AField>
          <div className="grid gap-3 md:grid-cols-2"><AField label="Telefone"><input name="phone" defaultValue={o.phone ?? ""} className={ainput} /></AField><AField label="E-mail"><input name="email" defaultValue={o.email ?? ""} className={ainput} /></AField></div>
          <AField label="Notas internas"><textarea name="notes" rows={5} defaultValue={o.notes ?? ""} className={atextarea} /></AField>
          <p className="text-xs text-muted">Documentação privada: guardada fora de /public (pasta storage/), apenas com autorização do proprietário.</p>
          <button className="btn-primary justify-self-start">Guardar</button></form></Panel>
        <div className="space-y-6">
          <Panel title="Imóveis associados"><ul className="space-y-2 text-sm">{o.properties.map((p) => <li key={p.id} className="flex justify-between"><Link href={`/admin/imoveis/${p.id}`} className="hover:text-brand">{p.reference} — {p.title}</Link><Badge tone={toneFor(p.status)}>{PROPERTY_STATUS[p.status]}</Badge></li>)}{!o.properties.length && <li className="text-muted">Nenhum.</li>}</ul></Panel>
          <Panel title="Submissões"><ul className="space-y-2 text-sm">{o.submissions.map((s) => <li key={s.id} className="flex justify-between"><Link href={`/admin/submissoes?id=${s.id}`}>{s.type} — {s.city} · {formatDate(s.createdAt)}</Link><Badge tone={toneFor(s.status)}>{SUBMISSION_STATUS[s.status]}</Badge></li>)}{!o.submissions.length && <li className="text-muted">Nenhuma.</li>}</ul></Panel>
          <Panel title="Histórico de interacções (CRM)"><ul className="space-y-2 text-sm">{leads.flatMap((l) => l.activities.map((a) => <li key={a.id}><Link href={`/admin/crm/${l.id}`} className="hover:text-brand">{a.summary}</Link> <span className="text-xs text-muted">{formatDate(a.createdAt)}</span></li>))}{!leads.length && <li className="text-muted">Sem interacções.</li>}</ul></Panel>
        </div>
      </div>
    </AdminPage>
  );
}
