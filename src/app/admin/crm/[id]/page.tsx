import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, can } from "@/lib/auth";
import { AdminPage, Panel, AField, ainput, atextarea } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { saveLead, addLeadNote, saveTask, toggleTask, moveLead } from "@/lib/admin-actions";
import { agentOptions } from "@/lib/admin-data";
import { LEAD_STAGES } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
const local = (d: Date | null) => (d ? new Date(d.getTime() + 2 * 3600_000).toISOString().slice(0, 16) : "");
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser();
  const l = await db.lead.findUnique({ where: { id: (await params).id }, include: { activities: { orderBy: { createdAt: "desc" } }, notes: { orderBy: { createdAt: "desc" } }, tasks: { orderBy: { due: "asc" } }, property: true } });
  if (!l) notFound();
  if (!can(u, "crm.manage") && l.agentId !== u.agent?.id) redirect("/admin?erro=permissao");
  const [agents, props] = await Promise.all([agentOptions(), db.property.findMany({ where: { status: { not: "ARCHIVED" } }, select: { id: true, reference: true, title: true }, orderBy: { reference: "asc" } })]);
  return (
    <AdminPage title={l.name} crumbs={[["CRM", "/admin/crm"], [l.name]]}
      actions={<div className="flex flex-wrap gap-1">{LEAD_STAGES.map((s) => <ActionButton key={s.key} action={moveLead.bind(null, l.id, s.key)} className={`border px-2.5 py-1.5 text-xs ${l.stage === s.key ? "border-brand bg-brand text-white" : "border-line"}`}>{s.label}</ActionButton>)}</div>}>
      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <Panel title="Ficha do cliente"><form action={saveLead} className="grid gap-3 md:grid-cols-2"><input type="hidden" name="id" value={l.id} />
          <AField label="Nome"><input name="name" defaultValue={l.name} className={ainput} /></AField><AField label="Origem"><input name="source" defaultValue={l.source ?? ""} className={ainput} /></AField>
          <AField label="Telefone"><input name="phone" defaultValue={l.phone ?? ""} className={ainput} /></AField><AField label="E-mail"><input name="email" defaultValue={l.email ?? ""} className={ainput} /></AField>
          <AField label="Objectivo"><select name="goal" defaultValue={l.goal ?? ""} className={ainput}><option value="">—</option><option value="BUY">Comprar</option><option value="RENT">Alugar</option><option value="SELL">Vender</option><option value="OTHER">Outro</option></select></AField>
          <AField label="Orçamento (MT)"><input name="budget" type="number" defaultValue={l.budget ? Number(l.budget) : ""} className={ainput} /></AField>
          <AField label="Localizações pretendidas"><input name="locations" defaultValue={l.locations ?? ""} className={ainput} /></AField><AField label="Tipo de imóvel pretendido"><input name="propertyType" defaultValue={l.propertyType ?? ""} className={ainput} /></AField>
          <AField label="Imóvel de interesse"><select name="propertyId" defaultValue={l.propertyId ?? ""} className={ainput}><option value="">—</option>{props.map((p) => <option key={p.id} value={p.id}>{p.reference} — {p.title}</option>)}</select></AField>
          <AField label="Consultor responsável"><select name="agentId" defaultValue={l.agentId ?? ""} disabled={!can(u, "crm.manage")} className={ainput}><option value="">—</option>{agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></AField>
          <AField label="Próximo acompanhamento (hora de Maputo)"><input name="nextFollowUp" type="datetime-local" defaultValue={local(l.nextFollowUp)} className={ainput} /></AField>
          <div className="flex items-end"><button className="btn-primary h-10">Guardar</button></div>
        </form>
          {l.property && <p className="mt-4 text-sm">Imóvel: <Link href={`/admin/imoveis/${l.property.id}`} className="text-brand">{l.property.reference} — {l.property.title}</Link></p>}</Panel>
        <div className="space-y-6">
          <Panel title="Registar contacto ou nota"><form action={addLeadNote.bind(null, l.id)} className="grid gap-2">
            <select name="type" className={ainput}><option value="NOTE">Nota interna</option><option value="CALL">Chamada</option><option value="WHATSAPP">WhatsApp</option><option value="EMAIL">E-mail</option><option value="MEETING">Reunião</option></select>
            <textarea name="body" rows={3} required className={atextarea} /><button className="btn-dark h-10 justify-self-start">Registar</button></form></Panel>
          <Panel title="Tarefas"><ul className="mb-3 space-y-2 text-sm">{l.tasks.map((t) => <li key={t.id} className="flex items-center gap-2"><ActionButton action={toggleTask.bind(null, t.id)} className={`size-4 border ${t.done ? "border-ok bg-ok" : "border-line"}`}>{""}</ActionButton><span className={t.done ? "text-muted line-through" : ""}>{t.title}</span>{t.due && <span className="ml-auto text-xs text-muted">{formatDateTime(t.due)}</span>}</li>)}</ul>
            <form action={saveTask} className="flex flex-wrap gap-2"><input type="hidden" name="leadId" value={l.id} /><input name="title" placeholder="Nova tarefa" required className={`${ainput} flex-1`} /><input name="due" type="datetime-local" className={`${ainput} w-52`} /><button className="btn-dark h-10">Adicionar</button></form></Panel>
          <Panel title="Notas"><ul className="space-y-3 text-sm">{l.notes.map((n) => <li key={n.id}><p className="whitespace-pre-line">{n.body}</p><p className="text-xs text-muted">{formatDateTime(n.createdAt)}</p></li>)}{!l.notes.length && <li className="text-muted">Sem notas.</li>}</ul></Panel>
          <Panel title="Histórico de actividades"><ul className="space-y-2 text-sm">{l.activities.map((a) => <li key={a.id} className="flex justify-between gap-4"><span>{a.summary}</span><span className="shrink-0 text-xs text-muted">{formatDateTime(a.createdAt)}</span></li>)}</ul></Panel>
        </div>
      </div>
    </AdminPage>
  );
}
