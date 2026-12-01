import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser, can } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminPage, Panel, ainput, Badge, toneFor } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { saveTask, toggleTask } from "@/lib/admin-actions";
import { VISIT_STATUS, TZ } from "@/lib/constants-tz";
import { daysFromNow } from "@/lib/utils";
export default async function Page() {
  const u = await requireUser();
  if (!can(u, "crm.assigned") && !can(u, "crm.manage")) redirect("/admin?erro=permissao");
  const mine = can(u, "crm.manage") ? {} : { agentId: u.agent?.id ?? "-" };
  const from = daysFromNow(-1), to = daysFromNow(14);
  const [visits, tasks] = await Promise.all([
    db.visit.findMany({ where: { ...mine, date: { gte: from, lte: to }, status: { not: "CANCELLED" } }, include: { property: { select: { reference: true, id: true } } }, orderBy: { date: "asc" } }),
    db.task.findMany({ where: { ...mine, done: false }, include: { lead: { select: { id: true, name: true } } }, orderBy: { due: "asc" }, take: 100 }),
  ]);
  const day = new Intl.DateTimeFormat("pt-PT", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
  const time = new Intl.DateTimeFormat("pt-PT", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
  const groups = new Map<string, typeof visits>();
  for (const v of visits) { const k = day.format(v.date); groups.set(k, [...(groups.get(k) ?? []), v]); }
  return (
    <AdminPage title="Agenda" crumbs={[["Agenda"]]}>
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Visitas — próximos 14 dias (Africa/Maputo)">
          {groups.size === 0 ? <p className="text-sm text-muted">Sem visitas agendadas.</p> : [...groups].map(([d, list]) => (
            <div key={d} className="mb-5"><h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{d}</h3>
              <ul className="space-y-2">{list.map((v) => <li key={v.id} className="flex items-center gap-3 border-l-2 border-brand bg-paper px-3 py-2 text-sm dark:bg-white/5"><span className="font-mono">{time.format(v.date)}</span><Link href={`/admin/imoveis/${v.property.id}`} className="hover:text-brand">{v.property.reference}</Link><span>{v.name}</span><span className="ml-auto"><Badge tone={toneFor(v.status)}>{VISIT_STATUS[v.status]}</Badge></span></li>)}</ul></div>
          ))}
        </Panel>
        <Panel title="Tarefas internas pendentes">
          <ul className="mb-4 space-y-2 text-sm">{tasks.map((t) => <li key={t.id} className="flex items-center gap-2"><ActionButton action={toggleTask.bind(null, t.id)} className="size-4 border border-line">{""}</ActionButton><span>{t.title}</span>{t.lead && <Link href={`/admin/crm/${t.lead.id}`} className="text-xs text-brand">{t.lead.name}</Link>}{t.due && <span className="ml-auto text-xs text-muted">{day.format(t.due)} {time.format(t.due)}</span>}</li>)}{!tasks.length && <li className="text-muted">Sem tarefas pendentes.</li>}</ul>
          <form action={saveTask} className="grid gap-2"><input name="title" placeholder="Nova tarefa" required className={ainput} /><input name="due" type="datetime-local" className={ainput} /><button className="btn-dark h-10 justify-self-start">Adicionar tarefa</button></form>
        </Panel>
      </div>
    </AdminPage>
  );
}
