import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser, can } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminPage, Panel, ainput } from "@/components/admin/ui";
import { Kanban } from "@/components/admin/Kanban";
import { saveLead } from "@/lib/admin-actions";
import { agentOptions } from "@/lib/admin-data";
import { formatDateTime } from "@/lib/utils";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; agente?: string; objectivo?: string }> }) {
  const u = await requireUser();
  if (!can(u, "crm.manage") && !can(u, "crm.assigned")) redirect("/admin?erro=permissao");
  const sp = await searchParams;
  const where: Prisma.LeadWhereInput = { ...(can(u, "crm.manage") ? (sp.agente ? { agentId: sp.agente } : {}) : { agentId: u.agent?.id ?? "-" }),
    ...(sp.objectivo ? { goal: sp.objectivo } : {}), ...(sp.q ? { OR: [{ name: { contains: sp.q } }, { phone: { contains: sp.q } }, { email: { contains: sp.q } }] } : {}) };
  const [leads, agents] = await Promise.all([db.lead.findMany({ where, include: { agent: { include: { user: true } }, property: { select: { reference: true } } }, orderBy: { updatedAt: "desc" }, take: 400 }), agentOptions()]);
  return (
    <AdminPage title="CRM — Pipeline" crumbs={[["CRM"]]}>
      <form className="mb-5 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Nome, telefone, e-mail" className={`${ainput} max-w-xs`} />
        <select name="objectivo" defaultValue={sp.objectivo} className={`${ainput} max-w-40`}><option value="">Todos os objectivos</option><option value="BUY">Comprar</option><option value="RENT">Alugar</option><option value="SELL">Vender</option><option value="OTHER">Outro</option></select>
        {can(u, "crm.manage") && <select name="agente" defaultValue={sp.agente} className={`${ainput} max-w-44`}><option value="">Todos os consultores</option>{agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>}
        <button className="btn-dark h-10">Filtrar</button>
      </form>
      <Kanban leads={leads.map((l) => ({ id: l.id, name: l.name, stage: l.stage, goal: l.goal, source: l.source, agent: l.agent?.user.name ?? null, property: l.property?.reference ?? null, next: l.nextFollowUp ? formatDateTime(l.nextFollowUp) : null }))} />
      <Panel title="Novo potencial cliente" className="mt-6"><form action={saveLead} className="grid gap-3 md:grid-cols-5">
        <input name="name" placeholder="Nome *" required className={ainput} /><input name="phone" placeholder="Telefone" className={ainput} /><input name="email" placeholder="E-mail" className={ainput} />
        <select name="goal" className={ainput}><option value="BUY">Comprar</option><option value="RENT">Alugar</option><option value="SELL">Vender</option><option value="OTHER">Outro</option></select>
        <button className="btn-dark h-10">Criar</button></form></Panel>
    </AdminPage>
  );
}
